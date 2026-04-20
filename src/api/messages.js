import api from './index'

export const messagesAPI = {
  send:          (data)    => api.post('/messages', data),
  getInbox:      ()        => api.get('/messages/inbox'),
  getThread:     (userId)  => api.get(`/messages/thread/${userId}`),
  getUnreadCount:()        => api.get('/messages/unread-count'),
}
