// File: server/src/utils/AppError.js
// A custom error we throw ON PURPOSE when something is wrong with the request
// (e.g. "wrong password"). It carries the HTTP status code to send back.

export default class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode; // e.g. 401, 403, 404, 409
  }
}