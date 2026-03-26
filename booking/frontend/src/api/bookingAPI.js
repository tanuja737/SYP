import api from './config';

export const bookingAPI = {
  // Create new booking
  createBooking: async (bookingData) => {
    return await api.post('/bookings', bookingData);
  },

  // Get all bookings (filtered by role automatically)
  getBookings: async (page = 1, limit = 20, status = '') => {
    let url = `/bookings?page=${page}&limit=${limit}`;
    if (status) url += `&status=${status}`;
    return await api.get(url);
  },

  // Get my bookings
  getMyBookings: async (page = 1, limit = 20, status = '') => {
    let url = `/bookings/my/bookings?page=${page}&limit=${limit}`;
    if (status) url += `&status=${status}`;
    return await api.get(url);
  },

  // Get booking by ID
  getBookingById: async (id) => {
    return await api.get(`/bookings/${id}`);
  },

  // Update booking status (Owner/Admin only)
  updateBookingStatus: async (id, status) => {
    return await api.patch(`/bookings/${id}/status`, { status });
  },

  // Delete booking
  deleteBooking: async (id) => {
    return await api.delete(`/bookings/${id}`);
  },

  // Get booking history
  getBookingHistory: async (id) => {
    return await api.get(`/bookings/${id}/history`);
  }
};
