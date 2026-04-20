import api from './index'

export const reviewsAPI = {
  create:  (data)            => api.post('/reviews', data),
  // Admin
  getAll:  ()                => api.get('/reviews'),
  approve: (id, isApproved)  => api.put(`/reviews/${id}/approve`, { isApproved }),
  delete:  (id)              => api.delete(`/reviews/${id}`),
}
