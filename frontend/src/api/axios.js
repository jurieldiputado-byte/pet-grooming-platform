
import axios from 'axios'

const api = axios.create({
    baseURL: '/api',
    headers: {
        Accept: 'application/json',
    },
})

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token')

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    // Allow Axios and the browser to set the correct multipart
    // Content-Type and boundary when uploading FormData.
    if (config.data instanceof FormData) {
        delete config.headers['Content-Type']
    } else if (config.data && typeof config.data === 'object') {
        config.headers['Content-Type'] = 'application/json'
    }

    return config
})

export default api
