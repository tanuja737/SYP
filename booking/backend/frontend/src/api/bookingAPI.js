import api from './config';

export const bookingAPI = {
  // Get all bookings (filtered by role on backend)
  getBookings: async (page = 1, limit = 20) => {
    return await api.get(`/bookings?page=${page}&limit=${limit}`);
  },

  // Create booking
  createBooking: async (bookingData) => {
    return await api.post('/bookings', bookingData);
  },

  // Update booking status (Owner/Admin)
  updateBookingStatus: async (id, status) => {
    return await api.patch(`/bookings/${id}/status`, { status });
  },

  // Delete booking
  deleteBooking: async (id) => {
    return await api.delete(`/bookings/${id}`);
  },
};
