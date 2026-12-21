import { http2 } from '@/lib/axios'

// Exams on the website (/exam/<code>). Backend: route/student_exam_route.js
export const PREVIEW = (code) => http2({ method: 'GET', params: { code }, url: '/student_exam/preview' })
const post = (action) => (data) => http2({ method: 'POST', data, url: `/student_exam/${action}` })
export const LIST = post('list')
export const GET = post('get')
export const START = post('start')
export const SAVE = post('save')
export const ANSWER = post('answer')
export const SUBMIT = post('submit')
export const RESULT = post('result')
export const HISTORY = post('history')
// "Explain with AI" for one answered question.
export const EXPLAIN = post('explain')
