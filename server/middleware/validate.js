const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

const validate = (chains = []) => [
  ...chains,
  (req, res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();

    const errors = result.array({ onlyFirstError: true }).map((error) => ({
      field: error.path,
      message: error.msg,
    }));

    return next(AppError.unprocessable(errors[0]?.message || 'Validation failed', errors));
  },
];

module.exports = validate;
