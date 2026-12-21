// Every request of the site ends here instead of on a server.
import axios from 'axios'
import { handle } from './api'

export const demoAdapter = async (config) => {
  const url = new URL((config.baseURL && !/^\/demo-api/.test(config.url) ? `${config.baseURL}/${config.url}` : config.url).replace(/([^:])\/{2,}/g, '$1/'), 'http://demo.local')
  const params = { ...Object.fromEntries(url.searchParams), ...Object.fromEntries(Object.entries(config.params || {}).filter(([, v]) => v !== undefined && v !== null)) }
  let body = config.data
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch (e) {
      body = {}
    }
  }
  if (typeof window !== 'undefined') await new Promise((done) => setTimeout(done, 120)) // so loading states can be seen
  const { status = 200, data } = await handle({
    method: (config.method || 'get').toUpperCase(),
    path: url.pathname.replace(/^\/demo-api/, ''),
    params,
    body: body || {},
    token: config.headers?.['precise-mentorship'],
  })
  const response = { status, statusText: '', headers: {}, config, data: data === undefined ? null : JSON.parse(JSON.stringify(data)) }
  if (status < 400) return response
  const error = new Error(response.data?.msg || `Request failed with status code ${status}`)
  Object.assign(error, { config, response, isAxiosError: true })
  throw error
}

axios.defaults.adapter = demoAdapter
