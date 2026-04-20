import api from './index'

export const bookingsAPI = {
  create: (data) => api.post('/bookings', data),
  getMy: (status = '') => api.get(`/bookings/my${status ? `?status=${status}` : ''}`),
  getOne: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  // Admin
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return api.get(`/bookings${qs ? `?${qs}` : ''}`)
  },
  updateStatus: (id, status) => api.put(`/bookings/${id}/status`, { status }),
}
