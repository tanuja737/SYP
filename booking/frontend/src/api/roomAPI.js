import api from './config';

export const roomAPI = {
  // Get all rooms with filters
  getRooms: async (filters = {}) => {
    const params = new URLSearchParams();

    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.location) params.append('location', filters.location);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.type) params.append('type', filters.type);
    if (filters.facilities?.length) params.append('facilities', filters.facilities.join(','));
    if (filters.available !== undefined) params.append('available', filters.available);

    return await api.get(`/rooms?${params.toString()}`);
  },

  // Get room by ID
  getRoomById: async (id) => {
    return await api.get(`/rooms/${id}`);
  },

  // Create new room (Owner/Admin only)
  createRoom: async (roomData) => {
    return await api.post('/rooms', roomData);
  },

  // Update room (Owner/Admin only)
  updateRoom: async (id, roomData) => {
    return await api.put(`/rooms/${id}`, roomData);
  },

  // Delete room (Owner/Admin only)
  deleteRoom: async (id) => {
    return await api.delete(`/rooms/${id}`);
  },

  // Get my rooms (Owner only)
  getMyRooms: async (page = 1, limit = 20) => {
    return await api.get(`/rooms/my/rooms?page=${page}&limit=${limit}`);
  },

  // Toggle room availability
  toggleAvailability: async (id) => {
    return await api.patch(`/rooms/${id}/toggle-availability`);
  },
};
