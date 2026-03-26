import api from './config';

export const notificationAPI = {
  // Get notifications
  getNotifications: async (page = 1, limit = 20, unreadOnly = false) => {
    let url = `/notifications?page=${page}&limit=${limit}`;
    if (unreadOnly) url += '&unread=true';
    return await api.get(url);
  },

  // Mark single notification as read
  markRead: async (id) => {
    return await api.patch(`/notifications/${id}/read`);
  },

  // Mark all notifications as read
  markAllRead: async () => {
    return await api.patch('/notifications/read-all');
  }
};
