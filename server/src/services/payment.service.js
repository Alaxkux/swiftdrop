// File: server/src/services/payment.service.js
// Everything about paying for a delivery. The golden rules:
//   1. The SERVER sets the price.  2. After paying, we ASK PAYSTACK. We never trust the browser.

import { randomBytes } from "node:crypto";
import prisma from "../config/db.js";
import AppError from "../utils/AppError.js";
import { priceForSize } from "../utils/pricing.js";
import { getDeliveryById } from "./delivery.service.js";
import { initializeTransaction, verifyTransaction } from "./paystack.js";

// Statuses where it no longer makes sense to pay
const NOT_PAYABLE = ["CANCELLED", "RETURNED"];

// Starts a payment for a delivery the user owns
export async function initializePayment(user, deliveryId) {
  // Proves the delivery belongs to this user (a 404 if not)
  await getDeliveryById(user, deliveryId);

  const delivery = await prisma.delivery.findUnique({
    where: { id: deliveryId },
    select: {
      status: true,
      packageSize: true,
      payments: { where: { status: "SUCCESS" }, select: { id: true }, take: 1 }
    }
  });

  if (delivery.payments.length > 0) throw new AppError("This delivery is already paid for", 409);
  if (NOT_PAYABLE.includes(delivery.status)) throw new AppError("This delivery can no longer be paid for", 409);

  // THE SERVER SETS THE PRICE. Nothing in the request can change it.
  const amountKobo = priceForSize(delivery.packageSize);
  const reference = `SDP-${randomBytes(9).toString("hex")}`;

  await prisma.payment.create({ data: { deliveryId, reference, amountKobo } });

  // Where Paystack sends the customer afterwards. Built by US from our own settings, never from the request.
  const origin = (process.env.CLIENT_URL ?? "").split(",")[0].trim();

  const session = await initializeTransaction({
    email: user.email,
    amountKobo,
    reference,
    callbackUrl: `${origin}/pay/return`
  });

  return { reference, amountKobo, authorizationUrl: session.authorization_url };
}

// The ONE place that decides whether a payment counts as paid.
// Used by both the customer returning AND the webhook.
export async function settlePayment(reference) {
  const payment = await prisma.payment.findUnique({
    where: { reference },
    select: { id: true, status: true, amountKobo: true, currency: true }
  });
  if (!payment) throw new AppError("Payment not found", 404);

  // Already settled: nothing to do (so repeated messages are harmless)
  if (payment.status !== "INITIATED") return payment.status;

  // Ask Paystack directly. NEVER trust the browser, or the contents of a webhook.
  const result = await verifyTransaction(reference);

  let next = null;

  if (result.status === "success") {
    // The money that arrived must be exactly what we asked for
    if (result.amount === payment.amountKobo && result.currency === payment.currency) {
      next = "SUCCESS";
    } else {
      next = "FAILED";
      console.error(`Payment ${reference}: amount mismatch (asked ${payment.amountKobo}, got ${result.amount}). Review by hand.`);
    }
  } else if (result.status === "failed") {
    next = "FAILED";
  }
  // Any other status (pending, abandoned...) stays INITIATED: the customer may still finish

  if (!next) return payment.status;

  // Compare-and-set: only change it if it's STILL initiated (the webhook and the customer may arrive together)
  await prisma.payment.updateMany({
    where: { id: payment.id, status: "INITIATED" },
    data: { status: next, paidAt: next === "SUCCESS" ? new Date() : null }
  });

  return next;
}

// The customer came back: check, then report. Only the delivery's owner may do this.
export async function verifyForOwner(user, reference) {
  const payment = await prisma.payment.findUnique({
    where: { reference },
    select: { deliveryId: true }
  });
  if (!payment) throw new AppError("Payment not found", 404);

  // 404 if the delivery isn't theirs
  await getDeliveryById(user, payment.deliveryId);

  const status = await settlePayment(reference);

  return { reference, deliveryId: payment.deliveryId, status };
}

// What the Payment card on the delivery page needs: the price, and whether it's paid
export async function getDeliveryPayment(user, deliveryId) {
  await getDeliveryById(user, deliveryId);

  const delivery = await prisma.delivery.findUnique({
    where: { id: deliveryId },
    select: {
      packageSize: true,
      payments: { where: { status: "SUCCESS" }, select: { paidAt: true }, take: 1 }
    }
  });

  return {
    amountKobo: priceForSize(delivery.packageSize),
    currency: "NGN",
    paid: delivery.payments.length > 0,
    paidAt: delivery.payments[0]?.paidAt ?? null
  };
}