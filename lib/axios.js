import axios from 'axios'

const { NEXT_PUBLIC_API_URI } = process.env
export const http = axios.create({
  baseURL: NEXT_PUBLIC_API_URI,
})

http.interceptors.request.use(
  function (config) {
    return {
      ...config,
      headers: {
        ...config.headers,
        'precise-mentorship': localStorage.getItem('precise-mentorship-admin'),
      },
    }
  },
  function (error) {
    return Promise.reject(error)
  }
)

export const http2 = axios.create({
  baseURL: NEXT_PUBLIC_API_URI,
})

http2.interceptors.request.use(
  function (config) {
    return {
      ...config,
      headers: {
        ...config.headers,
        'precise-mentorship': localStorage.getItem('precise-mentorship'),
      },
    }
  },
  function (error) {
    return Promise.reject(error)
  }
)
