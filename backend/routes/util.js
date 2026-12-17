// Small helpers shared by the route files.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

// Copy only allowed keys from the request body.
const pick = (obj, keys) =>
  keys.reduce((out, k) => (obj[k] !== undefined ? { ...out, [k]: obj[k] } : out), {});

module.exports = { wrap, httpError, pick };
