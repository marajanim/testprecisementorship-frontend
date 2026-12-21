import axios from 'axios'
import { demoAdapter } from '@/demo/adapter'

export const http = axios.create({
  baseURL: '/demo-api',
  adapter: demoAdapter,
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
  baseURL: '/demo-api',
  adapter: demoAdapter,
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
