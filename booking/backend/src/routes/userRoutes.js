import express from 'express';
import UserController from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { idParamValidation, paginationValidation } from '../utils/validationSchemas.js';
import { validate } from '../middleware/validationMiddleware.js';
import { body } from 'express-validator';

const router = express.Router();

// All routes require admin authentication
router.use(authenticate, authorize('admin'));

// Get all users
router.get('/', paginationValidation, validate, UserController.getAllUsers);

// Get user by ID
router.get('/:id', idParamValidation, validate, UserController.getUserById);

// Update user status
router.patch(
  '/:id/status',
  [
    ...idParamValidation,
    body('status').isIn(['active', 'suspended']).withMessage('Invalid status')
  ],
  validate,
  UserController.updateUserStatus
);

// Delete user
router.delete('/:id', idParamValidation, validate, UserController.deleteUser);

export default router;
