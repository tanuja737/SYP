import { body, param, query } from 'express-validator';

// Auth validation schemas
export const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 255 }).withMessage('Name must be between 2 and 255 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
  body('password')
    .trim()
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone is required')
    .matches(/^\+?[\d\s-()]+$/).withMessage('Invalid phone format'),
  body('role')
    .optional()
    .isIn(['seeker', 'owner', 'admin']).withMessage('Role must be either seeker, owner, or admin')
];

export const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
  body('password')
    .trim()
    .notEmpty().withMessage('Password is required')
];

// Room validation schemas
export const createRoomValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 5, max: 500 }).withMessage('Title must be between 5 and 500 characters'),
  body('description')
    .optional()
    .trim(),
  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('location')
    .trim()
    .notEmpty().withMessage('Location is required')
    .isLength({ max: 255 }).withMessage('Location must not exceed 255 characters'),
  body('image')
    .optional()
    .trim()
    .isURL().withMessage('Invalid image URL'),
  body('type')
    .notEmpty().withMessage('Room type is required')
    .isIn(['Single Room', 'Double Room', 'Apartment', 'Studio', 'Shared Room'])
    .withMessage('Invalid room type'),
  body('facilities')
    .optional()
    .isArray().withMessage('Facilities must be an array'),
  body('images')
    .optional()
    .isArray().withMessage('Images must be an array')
];

export const updateRoomValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid room ID'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 }).withMessage('Title must be between 5 and 500 characters'),
  body('price')
    .optional()
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 255 }).withMessage('Location must not exceed 255 characters'),
  body('type')
    .optional()
    .isIn(['Single Room', 'Double Room', 'Apartment', 'Studio', 'Shared Room'])
    .withMessage('Invalid room type'),
  body('available')
    .optional()
    .isBoolean().withMessage('Available must be a boolean'),
  body('facilities')
    .optional()
    .isArray().withMessage('Facilities must be an array'),
  body('images')
    .optional()
    .isArray().withMessage('Images must be an array')
];

// Booking validation schemas
export const createBookingValidation = [
  body('roomId')
    .notEmpty().withMessage('Room ID is required')
    .isInt({ min: 1 }).withMessage('Invalid room ID'),
  body('tenantName')
    .trim()
    .notEmpty().withMessage('Tenant name is required')
    .isLength({ min: 2, max: 255 }).withMessage('Tenant name must be between 2 and 255 characters'),
  body('tenantEmail')
    .trim()
    .notEmpty().withMessage('Tenant email is required')
    .isEmail().withMessage('Invalid email format'),
  body('tenantPhone')
    .trim()
    .notEmpty().withMessage('Tenant phone is required')
    .matches(/^\+?[\d\s-()]+$/).withMessage('Invalid phone format'),
  body('checkInDate')
    .notEmpty().withMessage('Check-in date is required')
    .isISO8601().withMessage('Invalid date format'),
  body('message')
    .optional()
    .trim()
];

export const updateBookingStatusValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid booking ID'),
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(['pending', 'approved', 'rejected']).withMessage('Invalid status')
];

// Common validations
export const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid ID')
];

export const paginationValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
];

export const bookingFilterValidation = [
  ...paginationValidation,
  query('status').optional().isIn(['pending', 'approved', 'rejected']).withMessage('Invalid status')
];
