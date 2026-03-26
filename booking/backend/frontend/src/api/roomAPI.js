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
    if (filters.available !== undefined) params.append('available', filters.available);
    
    // Handle facilities array
    if (filters.facilities && filters.facilities.length > 0) {
      filters.facilities.forEach(facility => {
        params.append('facilities[]', facility);
      });
    }

    return await api.get(`/rooms?${params.toString()}`);
  },

  // Get room by ID
  getRoomById: async (id) => {
    return await api.get(`/rooms/${id}`);
  },

  // Create room (Owner/Admin)
  createRoom: async (roomData) => {
    return await api.post('/rooms', roomData);
  },

  // Update room (Owner/Admin)
  updateRoom: async (id, roomData) => {
    return await api.put(`/rooms/${id}`, roomData);
  },

  // Delete room (Owner/Admin)
  deleteRoom: async (id) => {
    return await api.delete(`/rooms/${id}`);
  },

  // Get my rooms (Owner)
  getMyRooms: async () => {
    return await api.get('/rooms/my/rooms');
  },
};
