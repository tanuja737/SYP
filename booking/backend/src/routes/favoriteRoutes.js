import express from 'express';
import FavoriteController from '../controllers/favoriteController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { paginationValidation, idParamValidation } from '../utils/validationSchemas.js';
import { validate } from '../middleware/validationMiddleware.js';
import { body, param } from 'express-validator';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get user's favorites
router.get('/', paginationValidation, validate, FavoriteController.getFavorites);

// Get user's favorite IDs
router.get('/ids', FavoriteController.getFavoriteIds);

// Add to favorites
router.post(
  '/',
  [body('roomId').isInt({ min: 1 }).withMessage('Invalid room ID')],
  validate,
  FavoriteController.addFavorite
);

// Check if room is favorite
router.get(
  '/check/:roomId',
  [param('roomId').isInt({ min: 1 }).withMessage('Invalid room ID')],
  validate,
  FavoriteController.checkFavorite
);

// Remove from favorites
router.delete(
  '/:roomId',
  [param('roomId').isInt({ min: 1 }).withMessage('Invalid room ID')],
  validate,
  FavoriteController.removeFavorite
);

export default router;
