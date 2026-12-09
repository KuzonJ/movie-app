const { body, validationResult } = require('express-validator');

const thisYear = new Date().getFullYear();

exports.movieRules = [
  body('name').trim().isLength({ min: 1, max: 200 }).withMessage('Name is required (1-200 characters)'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('year').isInt({ min: 1888, max: thisYear }).withMessage('Year must be between 1888 and ' + thisYear),
  body('genres').customSanitizer(v => (v ? [].concat(v) : []))
    .isArray({ min: 1 }).withMessage('Select at least one genre'),
  body('rating').optional({ checkFalsy: true }).isFloat({ min: 0, max: 10 }).withMessage('Rating must be between 0 and 10')
];

exports.registerRules = [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
  body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email address'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

// turns the validation result into { fieldName: 'message' }
exports.getErrors = (req) => {
  const errors = {};
  validationResult(req).array().forEach(e => {
    if (!errors[e.path]) errors[e.path] = e.msg;
  });
  return errors;
};
