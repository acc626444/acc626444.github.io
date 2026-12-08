import { AppError } from "./app-error.js";

// Every API error uses the same shape: { "error": { "code": "...", "message": "..." } }
export function sendError(res, status, code, message) {
  res.status(status).json({ error: { code, message } });
}

// Any /api path that no route handled
export function apiNotFound(req, res) {
  sendError(res, 404, "NOT_FOUND", "API route not found.");
}

// For a path that exists but was called with the wrong method
export function methodNotAllowed(allowedMethods) {
  return (req, res) => {
    res.set("Allow", allowedMethods.join(", "));
    sendError(res, 405, "METHOD_NOT_ALLOWED", `This path only supports ${allowedMethods.join(", ")}.`);
  };
}

// Known AppErrors keep their status and safe message. Anything else becomes a
// generic 500. Only the message is logged, and nothing internal reaches the browser.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  if (err instanceof AppError) {
    if (err.status >= 500) {
      console.error(`[${err.code}] ${req.method} ${req.path}: ${err.message}`);
    }
    return sendError(res, err.status, err.code, err.message);
  }
  console.error(`[INTERNAL_ERROR] ${req.method} ${req.path}: ${err.message}`);
  sendError(res, 500, "INTERNAL_ERROR", "Something went wrong on the server.");
}