import { useEffect, useState } from 'react'

// Which contents of a course the student has opened, kept in this browser
// (there is no progress table on the server). Drives the progress bar, the
// "done / total" per module and the ticks in the course content list.
const key = (courseId) => 'pm_opened_' + courseId
const read = (courseId) => {
  try {
    return new Set(JSON.parse(localStorage.getItem(key(courseId)) || '[]'))
  } catch (e) {
    return new Set()
  }
}

export function markOpened(courseId, contentId) {
  if (!courseId || !contentId || typeof window === 'undefined') return
  const s = read(courseId)
  if (s.has(contentId)) return
  s.add(contentId)
  try {
    localStorage.setItem(key(courseId), JSON.stringify([...s]))
  } catch (e) {
    return
  }
  window.dispatchEvent(new CustomEvent('pm-opened', { detail: courseId }))
}

export function useOpened(courseId) {
  const [opened, setOpened] = useState(() => new Set())
  useEffect(() => {
    if (!courseId) return undefined
    setOpened(read(courseId))
    const on = (e) => {
      if (e.detail === courseId) setOpened(read(courseId))
    }
    window.addEventListener('pm-opened', on)
    return () => window.removeEventListener('pm-opened', on)
  }, [courseId])
  return opened
}
