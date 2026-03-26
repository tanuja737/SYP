import express from 'express';
import RoomController from '../controllers/roomController.js';
import { authenticate, authorize, optionalAuth } from '../middleware/authMiddleware.js';
import { uploadRoomImages } from '../middleware/uploadMiddleware.js';
import { normalizeFormData } from '../middleware/formDataNormalizer.js';
import {
  createRoomValidation,
  updateRoomValidation,
  idParamValidation,
  paginationValidation
} from '../utils/validationSchemas.js';
import { validate } from '../middleware/validationMiddleware.js';

const router = express.Router();

// Protected routes - get my rooms BEFORE /:id
router.get(
  '/my/rooms',
  authenticate,
  authorize('owner', 'admin'),
  paginationValidation,
  validate,
  RoomController.getMyRooms
);

// Public routes
router.get('/', optionalAuth, paginationValidation, validate, RoomController.getAllRooms);
router.get('/:id', optionalAuth, idParamValidation, validate, RoomController.getRoomById);

// Protected routes - Owner/Admin only
router.post(
  '/',
  authenticate,
  authorize('owner', 'admin'),
  uploadRoomImages,
  normalizeFormData,
  createRoomValidation,
  validate,
  RoomController.createRoom
);

router.put(
  '/:id',
  authenticate,
  authorize('owner', 'admin'),
  uploadRoomImages,
  normalizeFormData,
  updateRoomValidation,
  validate,
  RoomController.updateRoom
);

router.delete(
  '/:id',
  authenticate,
  authorize('owner', 'admin'),
  idParamValidation,
  validate,
  RoomController.deleteRoom
);

router.patch(
  '/:id/toggle-availability',
  authenticate,
  authorize('owner', 'admin'),
  idParamValidation,
  validate,
  RoomController.toggleAvailability
);

export default router;
