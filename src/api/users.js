import api from './index'

export const usersAPI = {
    // ✅ Admin dashboard stats
    getStats: () => api.get('/users/stats'),

    // ✅ Get all users (with filters)
    getAll: (params = {}) => {
        const qs = new URLSearchParams(params).toString()
        return api.get(`/users${qs ? `?${qs}` : ''}`)
    },

    // ✅ Get single user
    getOne: (id) => api.get(`/users/${id}`),

    // ✅ Update user status (active/suspended)
    updateStatus: (id, status) =>
        api.put(`/users/${id}/status`, { status }),

    // ✅ Delete user
    delete: (id) => api.delete(`/users/${id}`),
}