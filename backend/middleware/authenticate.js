const jwt = require('jsonwebtoken');

const User = require('../models/User');
const AppError = require('../utils/AppError');
const getJwtSecret = require('../utils/jwtSecret');
const asyncHandler = require('./asyncHandler');

module.exports = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization || '';
  const [scheme, token, ...extra] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token || extra.length > 0) {
    throw new AppError(401, 'Authentication token is required.', 'UNAUTHENTICATED');
  }

  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret());
  } catch (_error) {
    throw new AppError(401, 'Invalid or expired authentication token.', 'INVALID_TOKEN');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new AppError(401, 'Authentication user no longer exists.', 'INVALID_TOKEN');
  }

  req.user = user;
  req.auth = payload;
  next();
});
