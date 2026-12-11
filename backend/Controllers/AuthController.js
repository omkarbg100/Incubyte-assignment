const asyncHandler = require('../middleware/asyncHandler');
const AuthService = require('../services/AuthService');

const register = asyncHandler(async (req, res) => {
  const result = await AuthService.register(req.body || {});
  res.status(201).json(result);
});

const login = asyncHandler(async (req, res) => {
  const result = await AuthService.login(req.body || {});
  res.status(200).json(result);
});

module.exports = { register, login };
