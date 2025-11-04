const passwordValidator = require("password-validator");
const { validationResult } = require('express-validator');

function validatePassword(password) {
  const schema = new passwordValidator();
  schema
    .is()
    .min(6)
    .is()
    .max(100);

  return schema.validate(password);
}

function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).send({
      code: 'VALIDATION_ERROR',
      ok: false,
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

module.exports = {
  validatePassword,
  handleValidationErrors
};
