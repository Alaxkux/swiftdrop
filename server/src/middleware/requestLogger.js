// File: server/src/middleware/requestLogger.js
// One log line per request: when, method, address, status and how long it took.
// It NEVER logs request bodies, headers (login tokens live there) or the part of the address after "?".

export function requestLogger(req, res, next) {
  // Taken now, and cut at "?" so search text and tokens in the address never reach the log
  const address = req.originalUrl.split("?")[0];
  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${new Date().toISOString()} ${req.method} ${address} ${res.statusCode} ${ms.toFixed(0)}ms`);
  });

  next();
}