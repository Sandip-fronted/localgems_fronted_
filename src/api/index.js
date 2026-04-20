let BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const setApiBase = (url) => {
  BASE_URL = String(url) || BASE_URL
}

const getToken = () => localStorage.getItem('lg_token')

const request = async (method, path, body = null) => {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const config = { method, headers }
  if (body) config.body = JSON.stringify(body)

  const url = String(path).match(/^https?:\/\//i)
    ? path
    : `${BASE_URL}${path}`

  console.log("🔥 API CALL:", method, url) // ✅ DEBUG

  const res = await fetch(url, config)

  const text = await res.text()
  let data
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }

  if (!res.ok) {
    const message = (data && data.message) || res.statusText
    const error = new Error(message)
    error.status = res.status
    error.data = data
    throw error
  }

  return data
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
}

export default api