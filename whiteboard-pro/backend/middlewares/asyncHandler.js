/**
 * Wraps an async Express route handler so any thrown error / rejected promise
 * is automatically forwarded to next(), instead of needing try/catch everywhere.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
