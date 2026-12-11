const AppError = require('../utils/AppError');

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    next(new AppError(403, 'Administrator access is required.', 'ADMIN_REQUIRED'));
    return;
  }
  next();
}

module.exports = requireAdmin;
