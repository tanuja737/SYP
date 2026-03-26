import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import BookingHistory from '../models/BookingHistory.js';
import NotificationService from './notificationService.js';

class BookingService {
  /**
   * Create a new booking
   */
  static async createBooking(userId, userRole, bookingData) {
    if (userRole === 'owner') {
      throw new Error('Owners cannot book rooms');
    }

    const { roomId, tenantName, tenantEmail, tenantPhone, checkInDate, message } = bookingData;

    // Check if room exists and is available
    const room = await Room.findById(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    if (!room.available) {
      throw new Error('Room is not available for booking');
    }

    const bookingId = await Booking.create({
      roomId,
      userId,
      tenantName,
      tenantEmail,
      tenantPhone,
      checkInDate,
      message
    });

    await BookingHistory.create({
      bookingId,
      actorId: userId,
      oldStatus: 'pending',
      newStatus: 'pending',
      note: 'Booking request created'
    });

    if (room.owner_id) {
      await NotificationService.createNotification(
        room.owner_id,
        'New booking request',
        `A new booking request was submitted for ${room.title}.`,
        'booking'
      );
    }

    const booking = await Booking.findById(bookingId);
    return booking;
  }

  /**
   * Get all bookings with filters
   */
  static async getAllBookings(filters = {}) {
    const { bookings, total } = await Booking.getAll(filters);
    return {
      bookings,
      total,
      page: parseInt(filters.page) || 1,
      limit: parseInt(filters.limit) || 20
    };
  }

  /**
   * Get booking by ID
   */
  static async getBookingById(bookingId, userId, userRole) {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    // Check if user has permission to view this booking
    if (userRole !== 'admin') {
      const isUserBooking = await Booking.isUserBooking(bookingId, userId);
      const isRoomOwner = await Booking.getRoomOwnerId(bookingId) === userId;

      if (!isUserBooking && !isRoomOwner) {
        throw new Error('Unauthorized to view this booking');
      }
    }

    return booking;
  }

  /**
   * Get user's bookings
   */
  static async getUserBookings(userId, page = 1, limit = 20, status) {
    const { bookings, total } = await Booking.getAll({ userId, page, limit, status });
    return { bookings, total, page, limit };
  }

  /**
   * Get bookings for owner's rooms
   */
  static async getOwnerBookings(ownerId, page = 1, limit = 20) {
    const { bookings, total } = await Booking.getAll({ ownerId, page, limit });
    return { bookings, total, page, limit };
  }

  /**
   * Update booking status
   */
  static async updateBookingStatus(bookingId, status, userId, userRole) {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    const oldStatus = booking.status;

    // Only room owner or admin can update booking status
    if (userRole !== 'admin') {
      const roomOwnerId = await Booking.getRoomOwnerId(bookingId);
      if (roomOwnerId !== userId) {
        throw new Error('Unauthorized to update this booking');
      }
    }

    await Booking.updateStatus(bookingId, status);

    if (oldStatus !== status) {
      await BookingHistory.create({
        bookingId,
        actorId: userId,
        oldStatus: oldStatus || 'pending',
        newStatus: status,
        note: `Status changed to ${status}`
      });

      await NotificationService.createNotification(
        booking.user_id,
        `Booking ${status}`,
        `Your booking request for ${booking.room_title} was ${status}.`,
        'booking'
      );
    }
    const updatedBooking = await Booking.findById(bookingId);
    return updatedBooking;
  }

  /**
   * Delete booking
   */
  static async deleteBooking(bookingId, userId, userRole) {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    // Check permission
    if (userRole !== 'admin') {
      const isUserBooking = await Booking.isUserBooking(bookingId, userId);
      if (!isUserBooking) {
        throw new Error('Unauthorized to delete this booking');
      }
      if (booking.status !== 'pending') {
        throw new Error('Only pending bookings can be cancelled');
      }
    }

    await Booking.delete(bookingId);
    return { message: 'Booking deleted successfully' };
  }

  /**
   * Get booking status history
   */
  static async getBookingHistory(bookingId, userId, userRole) {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (userRole !== 'admin') {
      const isUserBooking = await Booking.isUserBooking(bookingId, userId);
      const isRoomOwner = await Booking.getRoomOwnerId(bookingId) === userId;

      if (!isUserBooking && !isRoomOwner) {
        throw new Error('Unauthorized to view this booking history');
      }
    }

    return BookingHistory.getByBookingId(bookingId);
  }
}

export default BookingService;
