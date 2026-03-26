import FavoriteService from '../services/favoriteService.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/responseHelper.js';

class FavoriteController {
  /**
   * Add room to favorites
   */
  static async addFavorite(req, res) {
    try {
      const { roomId } = req.body;
      const result = await FavoriteService.addFavorite(req.user.id, parseInt(roomId));
      return sendSuccess(res, result, 'Room added to favorites successfully', 201);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Remove room from favorites
   */
  static async removeFavorite(req, res) {
    try {
      const result = await FavoriteService.removeFavorite(
        req.user.id,
        parseInt(req.params.roomId)
      );

      return sendSuccess(res, result, 'Room removed from favorites successfully');
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }

  /**
   * Get user's favorite rooms
   */
  static async getFavorites(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const { favorites, total } = await FavoriteService.getUserFavorites(
        req.user.id,
        parseInt(page),
        parseInt(limit)
      );

      return sendPaginated(res, favorites, page, limit, total, 'Favorites retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Get user's favorite room IDs
   */
  static async getFavoriteIds(req, res) {
    try {
      const favoriteIds = await FavoriteService.getUserFavoriteIds(req.user.id);
      return sendSuccess(res, { favoriteIds }, 'Favorite IDs retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Check if room is in favorites
   */
  static async checkFavorite(req, res) {
    try {
      const result = await FavoriteService.isFavorite(
        req.user.id,
        parseInt(req.params.roomId)
      );

      return sendSuccess(res, result, 'Favorite status retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }
}

export default FavoriteController;
