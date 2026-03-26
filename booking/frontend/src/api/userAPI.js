import api from './config';

export const userAPI = {
  // Get all users (Admin only)
  getUsers: async (page = 1, limit = 20, role = '') => {
    let url = `/users?page=${page}&limit=${limit}`;
    if (role) url += `&role=${role}`;
    return await api.get(url);
  },

  // Get user by ID (Admin only)
  getUserById: async (id) => {
    return await api.get(`/users/${id}`);
  },

  // Update user status (Admin only)
  updateUserStatus: async (id, status) => {
    return await api.patch(`/users/${id}/status`, { status });
  },

  // Delete user (Admin only)
  deleteUser: async (id) => {
    return await api.delete(`/users/${id}`);
  },
};
