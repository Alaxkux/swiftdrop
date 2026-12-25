// File: server/src/controllers/payment.controller.js
// Handles requests and responses for payments.

import AppError from "../utils/AppError.js";
import { signatureIsValid } from "../services/paystack.js";
import {
  initializePayment,
  settlePayment,
  verifyForOwner,
  getDeliveryPayment
} from "../services/payment.service.js";

// POST /api/v1/payments/initialize   { "deliveryId": "..." }
export async function initialize(req, res) {
  const payment = await initializePayment(req.user, req.body.deliveryId);

  res.status(201).json({ success: true, data: payment });
}

// GET /api/v1/payments/verify/:reference
export async function verify(req, res) {
  const payment = await verifyForOwner(req.user, req.params.reference);

  res.status(200).json({ success: true, data: { payment } });
}

// GET /api/v1/payments/delivery/:deliveryId
export async function forDelivery(req, res) {
  const payment = await getDeliveryPayment(req.user, req.params.deliveryId);

  res.status(200).json({ success: true, data: { payment } });
}

// POST /api/v1/payments/webhook   (PUBLIC, but the signature proves it's Paystack)
// req.body is the RAW bytes here, because the signature covers the exact bytes.
export async function webhook(req, res) {
  const raw = req.body;

  // Check the signature BEFORE reading anything
  if (!Buffer.isBuffer(raw) || !signatureIsValid(raw, req.get("x-paystack-signature"))) {
    return res.status(401).json({ success: false, message: "Invalid signature" });
  }

  let event;
  try {
    event = JSON.parse(raw.toString("utf8"));
  } catch {
    return res.status(400).json({ success: false, message: "Invalid body" });
  }

  if (event.event === "charge.success" && typeof event.data?.reference === "string") {
    try {
      // We only use the reference. The amount and status are asked of Paystack again.
      await settlePayment(event.data.reference);
    } catch (error) {
      // An unknown reference will never work, so don't make Paystack retry it.
      // Anything else (for example Paystack unreachable) answers 500, so Paystack tries again later.
      if (!(error instanceof AppError && error.statusCode === 404)) {
        console.error("Webhook could not settle a payment:", error.message);
        return res.status(500).json({ success: false, message: "Please retry" });
      }
    }
  }

  res.status(200).json({ success: true });
}