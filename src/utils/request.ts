import axios from 'axios'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// Request interceptor - attach token
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Response interceptor - handle common errors
request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code !== 200) {
      console.error('API error:', res.message)
      return Promise.reject(new Error(res.message))
    }
    return res
  },
  (error) => {
    console.error('Request error:', error.message)
    return Promise.reject(error)
  },
)

export default request
