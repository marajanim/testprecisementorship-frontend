import { http } from '@/lib/axios'

// Exam management (admin). Backend: route/exam_route.js
export const GET_EXAMS = ({ queryKey }) => {
  const [_, params] = queryKey
  return http({ method: 'GET', params, url: '/exam/get' })
}

export const GET_EXAM = ({ queryKey }) => {
  const [_, id] = queryKey
  return http({ method: 'GET', params: { id }, url: '/exam/get' })
}

export const CREATE_EXAM = (data) => http({ method: 'POST', data, url: '/exam/create' })

export const UPDATE_EXAM = (data) => http({ method: 'PUT', data, url: '/exam/edit' })

export const SET_EXAM_STATUS = (data) => http({ method: 'PUT', data, url: '/exam/status' })

export const DUPLICATE_EXAM = (id) => http({ method: 'POST', data: { id }, url: '/exam/duplicate' })

export const DELETE_EXAM = (id) => http({ method: 'DELETE', params: { id }, url: '/exam/delete' })

export const IMPORT_QUESTIONS = (data) => http({ method: 'POST', data, url: '/exam/import_questions' })

export const GET_RESULTS = ({ queryKey }) => {
  const [_, id] = queryKey
  return http({ method: 'GET', params: { id }, url: '/exam/results' })
}

export const GET_ATTEMPT = ({ queryKey }) => {
  const [_, id] = queryKey
  return http({ method: 'GET', params: { id }, url: '/exam/attempt' })
}

export const RESET_ATTEMPT = (attempt_id) => http({ method: 'PUT', data: { attempt_id }, url: '/exam/reset_attempt' })

export const REGRADE = (id) => http({ method: 'POST', data: { id }, url: '/exam/regrade' })

// ExamBatch question bank (shared with exambatch.app).
export const GET_BANK_CATALOG = () => http({ method: 'GET', url: '/exam/bank/catalog' })

export const GET_BANK_SYLLABUS = ({ queryKey }) => {
  const [_, paper_id] = queryKey
  return http({ method: 'GET', params: { paper_id }, url: '/exam/bank/syllabus' })
}

export const GET_BANK_QUESTIONS = ({ queryKey }) => {
  const [_, params] = queryKey
  return http({ method: 'GET', params, url: '/exam/bank/questions' })
}

export const ADD_BANK_QUESTIONS = (data) => http({ method: 'POST', data, url: '/exam/bank/add' })

// "Add questions from library" (ExamBatch's exam-builder filters).
export const GET_BANK_TAGS = ({ queryKey }) => {
  const [_, child_type, parent_ids] = queryKey
  return http({ method: 'GET', params: { child_type, parent_ids: (parent_ids || []).join(',') }, url: '/exam/bank/tags' })
}

export const GENERATE_BANK_QUESTIONS = (data) => http({ method: 'POST', data, url: '/exam/bank/generate' })

export const GET_AUDIT = ({ queryKey }) => {
  const [_, id] = queryKey
  return http({ method: 'GET', params: { id }, url: '/exam/audit' })
}

// Exams made in the ExamBatch organization (exam.pmacademy.app), with their links.
export const GET_ORG_EXAMS = ({ queryKey }) => {
  const [_, params] = queryKey
  return http({ method: 'GET', params, url: '/exam/bank/org_exams' })
}

// Runs an exam.pmacademy.app exam natively on PM Academy (website + app).
export const LINK_ORG_EXAM = (exambatch_exam_id) => http({ method: 'POST', data: { exambatch_exam_id }, url: '/exam/bank/link_org_exam' })

// Publishing a PM Academy exam to exam.pmacademy.app: the organization's batches, then publish.
export const GET_ORG_BATCHES = () => http({ method: 'GET', url: '/exam/bank/org_batches' })
export const PUBLISH_TO_EXAMBATCH = (data) => http({ method: 'POST', data, url: '/exam/bank/publish' })
