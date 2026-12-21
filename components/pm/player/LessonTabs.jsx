import { useEffect, useRef, useState } from 'react'
import { C, card, FONT } from './ui'

// Card under the class title (redesign "Lesson" board): Overview / Notes / প্রশ্ন করো.
// - Overview: the class description and timestamps (passed in as children).
// - Notes: the student's own notes for this class, kept in this browser.
// - প্রশ্ন করো: the course's Facebook group links (where mentors answer),
//   only for students who have the course and only when the course has links.

const noteKey = (id) => 'pm_note_' + id

function Notes({ contentId }) {
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    setSaved(false)
    try {
      setText(localStorage.getItem(noteKey(contentId)) || '')
    } catch (e) {
      setText('')
    }
  }, [contentId])

  const change = (v) => {
    setText(v)
    setSaved(false)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      try {
        if (v.trim()) localStorage.setItem(noteKey(contentId), v)
        else localStorage.removeItem(noteKey(contentId))
        setSaved(true)
      } catch (e) {
        setSaved(false)
      }
    }, 400)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <div>
      <textarea
        aria-label='তোমার নোট'
        value={text}
        onChange={(e) => change(e.target.value)}
        placeholder='এই ক্লাসের জরুরি পয়েন্টগুলো লিখে রাখো…'
        rows={6}
        style={{ width: '100%', minHeight: '150px', resize: 'vertical', borderRadius: '16px', border: `1px solid ${C.line}`, background: C.page, padding: '14px 16px', fontSize: '15px', lineHeight: 1.6, color: C.ink, fontFamily: FONT, outline: 'none', boxSizing: 'border-box' }}
      />
      <div style={{ marginTop: '8px', fontSize: '13px', color: C.faint }}>
        {saved ? 'সেভ হয়েছে · ' : ''}নোট শুধু এই ডিভাইসের এই ব্রাউজারে সেভ থাকে।
      </div>
    </div>
  )
}

function Ask({ links }) {
  return (
    <div>
      <p style={{ margin: '0 0 14px', color: C.muted, fontSize: '15px', lineHeight: 1.6 }}>
        ক্লাস নিয়ে প্রশ্ন থাকলে কোর্সের ফেসবুক গ্রুপে পোস্ট করো, মেন্টররা সেখানে উত্তর দেন।
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {links.map((f, i) => {
          const href = /^https?:\/\//i.test(f.link) ? f.link : 'https://' + f.link
          return (
            <a
              key={i}
              href={href}
              target='_blank'
              rel='noopener noreferrer'
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px', padding: '0 18px', borderRadius: '999px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.ink, fontSize: '15px', fontWeight: 600, textDecoration: 'none' }}
            >
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: C.red, flexShrink: 0 }} />
              {f.label || 'ফেসবুক গ্রুপ'}
            </a>
          )
        })}
      </div>
    </div>
  )
}

export default function LessonTabs({ contentId, children, hasOverview, askLinks = [] }) {
  const tabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'notes', label: 'Notes' },
    askLinks.length > 0 && { value: 'ask', label: 'প্রশ্ন করো' },
  ].filter(Boolean)
  const [tab, setTab] = useState('overview')
  useEffect(() => {
    if (!tabs.some((t) => t.value === tab)) setTab('overview')
  }, [askLinks.length])

  return (
    <section style={{ ...card, fontFamily: FONT }}>
      <div role='tablist' aria-label='Class details' style={{ display: 'inline-flex', gap: '4px', padding: '4px', borderRadius: '999px', border: `1px solid ${C.line}`, marginBottom: '20px', flexWrap: 'wrap' }}>
        {tabs.map((t) => {
          const on = t.value === tab
          return (
            <button
              key={t.value}
              type='button'
              role='tab'
              aria-selected={on}
              onClick={() => setTab(t.value)}
              style={{ height: '40px', padding: '0 18px', margin: 0, borderRadius: '999px', border: 'none', cursor: 'pointer', background: on ? C.ink : 'transparent', color: on ? '#FFFFFF' : C.muted, fontSize: '14px', fontWeight: 700, fontFamily: FONT }}
            >
              {t.label}
            </button>
          )
        })}
      </div>
      <div role='tabpanel'>
        {tab === 'overview' &&
          (hasOverview ? children : <p style={{ margin: 0, color: C.muted, fontSize: '15px' }}>এই ক্লাসের বিবরণ এখনো যোগ করা হয়নি।</p>)}
        {tab === 'notes' && <Notes contentId={contentId} />}
        {tab === 'ask' && <Ask links={askLinks} />}
      </div>
    </section>
  )
}
