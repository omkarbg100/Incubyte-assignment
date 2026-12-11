const AppError = require('./AppError');

function validationError(message) {
  return new AppError(400, message, 'VALIDATION_ERROR');
}

function requireNonEmptyString(value, fieldName) {
  if (value === undefined || value === null || typeof value !== 'string' || value.trim() === '') {
    throw validationError(`${fieldName} is required and must be a non-empty string.`);
  }
  return value.trim();
}

function requireInteger(value, fieldName, minimum = Number.MIN_SAFE_INTEGER) {
  if (typeof value !== 'number' || !Number.isFinite(value) || !Number.isInteger(value) || value < minimum) {
    const minimumText = minimum === Number.MIN_SAFE_INTEGER ? 'a whole number' : `a whole number of at least ${minimum}`;
    throw validationError(`${fieldName} must be ${minimumText}.`);
  }
  return value;
}

function requirePositiveInteger(value, fieldName) {
  return requireInteger(value, fieldName, 1);
}

function requireNonNegativeNumber(value, fieldName) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw validationError(`${fieldName} must be a non-negative number.`);
  }
  return value;
}

function requireDateTime(value, fieldName = 'dateTime') {
  if (value === undefined || value === null || value === '') {
    throw validationError(`${fieldName} is required.`);
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw validationError(`${fieldName} must be a valid date and time.`);
  }
  return date;
}

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== '';
}

module.exports = {
  requireNonEmptyString,
  requireInteger,
  requirePositiveInteger,
  requireNonNegativeNumber,
  requireDateTime,
  hasValue,
  validationError,
};
