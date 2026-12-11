const AppError = require('./AppError');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new AppError(500, 'JWT_SECRET must be configured.', 'SERVER_CONFIGURATION_ERROR');
  }
  return 'development-only-jwt-secret';
}

module.exports = getJwtSecret;
