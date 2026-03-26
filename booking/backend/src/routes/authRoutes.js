import express from 'express';
import AuthController from '../controllers/authController.js';
import { registerValidation, loginValidation } from '../utils/validationSchemas.js';
import { validate } from '../middleware/validationMiddleware.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Register
router.post('/register', registerValidation, validate, AuthController.register);

// Login
router.post('/login', loginValidation, validate, AuthController.login);

// Get current user profile
router.get('/me', authenticate, AuthController.getProfile);

export default router;
