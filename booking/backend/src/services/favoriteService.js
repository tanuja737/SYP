import Favorite from '../models/Favorite.js';
import Room from '../models/Room.js';

class FavoriteService {
  /**
   * Add room to favorites
   */
  static async addFavorite(userId, roomId) {
    // Check if room exists
    const room = await Room.findById(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    const favoriteId = await Favorite.add(userId, roomId);
    if (!favoriteId) {
      throw new Error('Room is already in favorites');
    }

    return { message: 'Room added to favorites successfully' };
  }

  /**
   * Remove room from favorites
   */
  static async removeFavorite(userId, roomId) {
    const removed = await Favorite.remove(userId, roomId);
    if (!removed) {
      throw new Error('Room not found in favorites');
    }

    return { message: 'Room removed from favorites successfully' };
  }

  /**
   * Get user's favorite rooms
   */
  static async getUserFavorites(userId, page = 1, limit = 20) {
    const { favorites, total } = await Favorite.getUserFavorites(userId, page, limit);
    return { favorites, total, page, limit };
  }

  /**
   * Get user's favorite room IDs
   */
  static async getUserFavoriteIds(userId) {
    const favoriteIds = await Favorite.getUserFavoriteIds(userId);
    return favoriteIds;
  }

  /**
   * Check if room is in favorites
   */
  static async isFavorite(userId, roomId) {
    const isFavorite = await Favorite.isFavorite(userId, roomId);
    return { isFavorite };
  }
}

export default FavoriteService;
