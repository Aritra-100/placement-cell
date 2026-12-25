import { api } from '../../lib/api';

export const listNotifications = (query) => api.get('/notifications', query); // { data, meta: { unreadCount, ... } }

export async function getUnreadCount() {
  const { data } = await api.get('/notifications/unread-count');
  return data.unreadCount;
}

export const markRead = (id) => api.patch(`/notifications/${id}/read`);
export const markAllRead = () => api.patch('/notifications/read-all');
export const removeNotification = (id) => api.delete(`/notifications/${id}`);