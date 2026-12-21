import { http } from '@/lib/axios'

// Checkout add-on items (admin). Backend: route/addon_route.js
export const GET_ADDONS = () => http({ method: 'GET', url: '/addon/get' })

export const CREATE_ADDON = (data) => http({ method: 'POST', data, url: '/addon/create' })

export const UPDATE_ADDON = (data) => http({ method: 'PUT', data, url: '/addon/edit' })

export const DELETE_ADDON = (id) => http({ method: 'DELETE', params: { id }, url: '/addon/delete' })
