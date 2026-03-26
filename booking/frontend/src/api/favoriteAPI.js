import api from './config';

export const favoriteAPI = {
  // Get user's favorites
  getFavorites: async (page = 1, limit = 20) => {
    return await api.get(`/favorites?page=${page}&limit=${limit}`);
  },

  // Get favorite room IDs
  getFavoriteIds: async () => {
    return await api.get('/favorites/ids');
  },

  // Add room to favorites
  addFavorite: async (roomId) => {
    return await api.post('/favorites', { roomId });
  },

  // Remove room from favorites
  removeFavorite: async (roomId) => {
    return await api.delete(`/favorites/${roomId}`);
  },

  // Check if room is favorite
  checkFavorite: async (roomId) => {
    return await api.get(`/favorites/check/${roomId}`);
  },
};
