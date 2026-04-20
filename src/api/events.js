import api from './index'

export const eventsAPI = {
  getAll:        (params = {})  => {
    const qs = new URLSearchParams(params).toString()
    return api.get(`/events${qs ? `?${qs}` : ''}`)
  },
  getOne:        (id)           => api.get(`/events/${id}`),
  create:        (data)         => api.post('/events', data),
  apply:         (id)           => api.post(`/events/${id}/apply`),
  updateStatus:  (id, status)   => api.put(`/events/${id}/status`, { status }),
  delete:        (id)           => api.delete(`/events/${id}`),
}
