import { format } from 'date-fns'
import { toast } from 'react-toastify'

/** Copies a link; falls back to a prompt where the clipboard is blocked. */
export const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    toast.success('Link copied')
  } catch {
    window.prompt('Copy this link', text)
  }
}

export const formatExamDate = (value) => (value ? format(new Date(value), 'dd MMM yyyy, h:mm a') : '')

/** ISO date -> value for <input type="datetime-local"> (local time). */
export const toLocalInput = (value) => (value ? format(new Date(value), "yyyy-MM-dd'T'HH:mm") : '')

/** <input type="datetime-local"> value -> ISO string (or null when empty). */
export const fromLocalInput = (value) => (value ? new Date(value).toISOString() : null)

export const formatElapsed = (ms) => {
  const total = Math.round((Number(ms) || 0) / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return m ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`
}

/** Minimal CSV parser: quoted fields, "" escapes, commas/newlines inside quotes. */
export const parseCsv = (text) => {
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  const src = String(text || '').replace(/^﻿/, '')
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        field += '"'
        i++
      } else if (ch === '"') quoted = false
      else field += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += ch
  }
  if (field !== '' || row.length) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((r) => r.some((c) => String(c).trim() !== ''))
}

// Accepted column names (lower-case, spaces/underscores ignored) -> field.
const COLUMN_ALIASES = {
  question: 'title',
  title: 'title',
  questiontext: 'title',
  description: 'description',
  details: 'description',
  a: 'a',
  optiona: 'a',
  b: 'b',
  optionb: 'b',
  c: 'c',
  optionc: 'c',
  d: 'd',
  optiond: 'd',
  answer: 'answer',
  correct: 'answer',
  correctanswer: 'answer',
  rightanswer: 'answer',
  mark: 'mark',
  marks: 'mark',
  negative: 'negative_mark',
  negativemark: 'negative_mark',
  negativemarks: 'negative_mark',
  explanation: 'explanation',
  solution: 'explanation',
  subject: 'subject',
  chapter: 'chapter',
  topic: 'topic',
}

/** CSV text -> {rows: [{title, a, b, c, d, answer, ...}], unknown: [header names ignored]} */
export const csvToQuestionRows = (text) => {
  const [header, ...body] = parseCsv(text)
  if (!header) return { rows: [], unknown: [] }
  const keys = header.map((h) => COLUMN_ALIASES[String(h).toLowerCase().replace(/[\s_-]+/g, '')] || null)
  const unknown = header.filter((_, i) => !keys[i])
  const rows = body.map((cells) => {
    const row = {}
    keys.forEach((k, i) => {
      if (k) row[k] = (cells[i] ?? '').trim()
    })
    return row
  })
  return { rows, unknown }
}

export const QUESTION_CSV_TEMPLATE =
  'question,a,b,c,d,answer,mark,negative_mark,explanation,subject,chapter,topic\n' +
  '"What is the SI unit of force?",Newton,Joule,Watt,Pascal,A,1,0.25,"Force is measured in newtons (N).",Physics,Dynamics,Force\n' +
  '"Which of these are prime numbers?",2,4,3,9,"A,C",2,0.5,"2 and 3 have no divisors other than 1 and themselves.",Math,Numbers,Primes\n'

export const downloadText = (filename, text, type = 'text/csv') => {
  const blob = new Blob([text], { type: `${type};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const toCsv = (rows) =>
  rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
