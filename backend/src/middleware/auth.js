function requireAuth(_req, _res, next) {
  // Auth temporarily disabled
  next();
}

module.exports = { requireAuth };

