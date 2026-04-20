import api from './index'

export const talentsAPI = {
    getAll: (params = {}) => {
        const qs = new URLSearchParams(params).toString()
        return api.get(`/talents${qs ? `?${qs}` : ''}`)
    },
    getOne: (id) => api.get(`/talents/${id}`),
    getReviews: (id) => api.get(`/talents/${id}/reviews`),
    create: (data) => api.post('/talents', data),
    update: (id, data) => api.put(`/talents/${id}`, data),
    delete: (id) => api.delete(`/talents/${id}`),
}
