function errorHandler(error, req, res, _next) {
  let statusCode = Number(error.statusCode || error.status || 500);
  let message = error.message || 'Internal server error.';

  if (error.name === 'CastError') {
    statusCode = 400;
    message = `${error.path || 'Id'} has an invalid value.`;
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors || {})
      .map((fieldError) => fieldError.message)
      .join(' ') || 'Validation failed.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with the same unique value already exists.';
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request body must be valid JSON.';
  }

  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) statusCode = 500;
  if (statusCode === 500 && process.env.NODE_ENV !== 'test') console.error(error);

  res.status(statusCode).json({ error: message });
}

module.exports = errorHandler;
