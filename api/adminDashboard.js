import { http } from '@/lib/axios'

// Admin dashboard numbers. Backend: route/admin_dashboard_route.js
export const GET_DASHBOARD = ({ queryKey }) => http({ method: 'GET', params: { days: queryKey[1] }, url: '/admin_dashboard/stats' })
