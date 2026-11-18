const AppError = require('../utils/AppError');

const notFound = (req, res, next) => {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl} does not exist`));
};

module.exports = notFound;
