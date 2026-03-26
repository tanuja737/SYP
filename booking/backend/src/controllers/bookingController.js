import BookingService from '../services/bookingService.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/responseHelper.js';

class BookingController {
  /**
   * Create a new booking
   */
  static async createBooking(req, res) {
    if (req.user.role === 'owner') {
      return sendError(res, 'Owners cannot book rooms', 403);
    }

    try {
      const booking = await BookingService.createBooking(req.user.id, req.user.role, req.body);
      return sendSuccess(res, booking, 'Booking created successfully', 201);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Get all bookings (filtered based on user role)
   */
  static async getAllBookings(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const filters = {
        page: parseInt(page),
        limit: parseInt(limit),
        status
      };

      // If user is seeker, show only their bookings
      if (req.user.role === 'seeker') {
        filters.userId = req.user.id;
      }
      // If user is owner, show bookings for their rooms
      else if (req.user.role === 'owner') {
        filters.ownerId = req.user.id;
      }
      // Admin sees all bookings

      const { bookings, total } = await BookingService.getAllBookings(filters);

      return sendPaginated(res, bookings, page, limit, total, 'Bookings retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Get booking by ID
   */
  static async getBookingById(req, res) {
    try {
      const booking = await BookingService.getBookingById(
        parseInt(req.params.id),
        req.user.id,
        req.user.role
      );

      return sendSuccess(res, booking, 'Booking retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, error.message.includes('Unauthorized') ? 403 : 404);
    }
  }

  /**
   * Get user's bookings
   */
  static async getMyBookings(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const { bookings, total } = await BookingService.getUserBookings(
        req.user.id,
        parseInt(page),
        parseInt(limit),
        status
      );

      return sendPaginated(res, bookings, page, limit, total, 'Your bookings retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Update booking status
   */
  static async updateBookingStatus(req, res) {
    try {
      const { status } = req.body;
      const booking = await BookingService.updateBookingStatus(
        parseInt(req.params.id),
        status,
        req.user.id,
        req.user.role
      );

      return sendSuccess(res, booking, 'Booking status updated successfully');
    } catch (error) {
      return sendError(res, error.message, error.message.includes('Unauthorized') ? 403 : 400);
    }
  }

  /**
   * Delete booking
   */
  static async deleteBooking(req, res) {
    try {
      const result = await BookingService.deleteBooking(
        parseInt(req.params.id),
        req.user.id,
        req.user.role
      );

      return sendSuccess(res, result, 'Booking deleted successfully');
    } catch (error) {
      return sendError(res, error.message, error.message.includes('Unauthorized') ? 403 : 404);
    }
  }

  /**
   * Get booking status history
   */
  static async getBookingHistory(req, res) {
    try {
      const history = await BookingService.getBookingHistory(
        parseInt(req.params.id),
        req.user.id,
        req.user.role
      );

      return sendSuccess(res, history, 'Booking history retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, error.message.includes('Unauthorized') ? 403 : 404);
    }
  }
}

export default BookingController;
