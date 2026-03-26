import express from 'express';
import BookingController from '../controllers/bookingController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import {
  createBookingValidation,
  updateBookingStatusValidation,
  idParamValidation,
  bookingFilterValidation
} from '../utils/validationSchemas.js';
import { validate } from '../middleware/validationMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Create booking
router.post('/', createBookingValidation, validate, BookingController.createBooking);

// Get all bookings (filtered by role)
router.get('/', bookingFilterValidation, validate, BookingController.getAllBookings);

// Get user's bookings BEFORE /:id
router.get('/my/bookings', bookingFilterValidation, validate, BookingController.getMyBookings);

// Get booking by ID
router.get('/:id', idParamValidation, validate, BookingController.getBookingById);

// Get booking history
router.get('/:id/history', idParamValidation, validate, BookingController.getBookingHistory);

// Update booking status (Owner/Admin only)
router.patch(
  '/:id/status',
  authorize('owner', 'admin'),
  updateBookingStatusValidation,
  validate,
  BookingController.updateBookingStatus
);

// Delete booking
router.delete('/:id', idParamValidation, validate, BookingController.deleteBooking);

export default router;
