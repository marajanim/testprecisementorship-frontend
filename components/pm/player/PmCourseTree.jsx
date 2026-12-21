import { useCourseDetails } from '@/providers/CourseDetails'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { C, CheckCircle, Chevron, countContents, FONT, LockIcon, PlayFill, QuizIcon, Ring, typeIcon } from './ui'

// Course content list in the class player (redesign "Lesson" board, right card).
// Same behaviour as the old accordion: modules open/close (remembered per course),
// a content opens through ?contentId=, locked contents can't be opened, and the
// student's exams are listed inside the module they are assigned to.

const sortBySerial = (contents = [], subs = []) => [...contents, ...subs].sort((a, b) => (a.serial || 0) - (b.serial || 0))

const examState = (exam) => {
  const a = exam.attempt
  if (a?.status === 'submitted') {
    return exam.type === 'mock' && a.total_marks != null
      ? { label: `${a.score}/${a.total_marks}`, bg: C.greenSoft, fg: C.green }
      : { label: 'Done', bg: C.greenSoft, fg: C.green }
  }
  if (a?.status === 'in_progress') return { label: 'Continue', bg: C.red, fg: '#FFFFFF' }
  if (exam.window === 'upcoming') return { label: 'Upcoming', bg: C.soft, fg: C.muted }
  if (exam.window === 'closed') return { label: 'Closed', bg: C.soft, fg: C.muted }
  return { label: 'Take exam', bg: C.red, fg: '#FFFFFF' }
}

// Opened contents inside a module, sub-modules included.
const countOpened = (m, opened) => (m.contents || []).filter((c) => opened?.has(c._id)).length + (m.subs || []).reduce((n, x) => n + countOpened(x, opened), 0)

const rowBase = { display: 'flex', alignItems: 'center', gap: '12px', width: '100%', textAlign: 'left', padding: '10px 12px', margin: 0, borderRadius: '14px', border: 'none', background: 'transparent', color: C.ink, fontSize: '15px', lineHeight: 1.4, fontFamily: FONT }

function ContentRow({ content, onOpen, opened }) {
  const { setActiveContent, activeContent, access } = useCourseDetails()
  const router = useRouter()
  const activeContentId = router.query.contentId

  // Opening a link with ?contentId= selects that content (as before).
  useEffect(() => {
    if (activeContentId && activeContentId === content._id) {
      if (access || content.public_to_access) setActiveContent(content)
    }
  }, [activeContentId])

  const locked = access === false && !content.link
  const active = activeContent?._id === content._id
  const isQuiz = content.content_type === 'quiz' || content.content_type === 'quiz_attempt'
  const done = !active && !!opened?.has(content._id)
  // Open: red play. Opened before: green tick. Not yet: a grey ring for
  // classes, the sheet / quiz icon for the others.
  const Icon = active ? (content.content_type === 'lecture' ? PlayFill : typeIcon(content.content_type)) : done ? CheckCircle : content.content_type === 'lecture' ? Ring : typeIcon(content.content_type)
  const iconColor = active ? C.red : done ? C.green : isQuiz ? '#E0675F' : content.content_type === 'resource' ? '#8C6BD8' : '#C4BECD'

  return (
    <button
      type='button'
      aria-current={active ? 'true' : undefined}
      aria-disabled={locked || undefined}
      onClick={locked ? undefined : () => onOpen(content)}
      style={{ ...rowBase, cursor: locked ? 'not-allowed' : 'pointer', background: active ? C.soft : 'transparent', fontWeight: active ? 700 : 400, color: locked ? C.faint : C.ink }}
      onMouseEnter={(e) => { if (!active && !locked) e.currentTarget.style.background = '#FAF8FC' }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent' }}
    >
      <span style={{ display: 'inline-flex', flexShrink: 0, color: iconColor }}><Icon size={20} /></span>
      <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{content.title}</span>
      {locked && <span style={{ display: 'inline-flex', flexShrink: 0, color: C.faint }}><LockIcon /></span>}
    </button>
  )
}

function ExamRow({ exam }) {
  const router = useRouter()
  const state = examState(exam)
  const open = () => {
    // web=1: play here; back: the exam page's "Back to course" link.
    router.push({ pathname: '/exam/[code]', query: { code: exam.code, web: '1', back: router.asPath } }).then(() => window.scrollTo(0, 0))
  }
  return (
    <button type='button' onClick={open} style={{ ...rowBase, cursor: 'pointer', alignItems: 'flex-start' }}
      onMouseEnter={(e) => (e.currentTarget.style.background = '#FAF8FC')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <span style={{ display: 'inline-flex', flexShrink: 0, color: '#E0675F', marginTop: '1px' }}><QuizIcon size={20} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', overflowWrap: 'anywhere' }}>{exam.title}</span>
        <span style={{ display: 'block', fontSize: '13px', color: C.faint, marginTop: '2px' }}>
          {exam.type === 'stopwatch' ? 'Stopwatch Challenge' : 'Mock exam'} · {exam.question_count} questions
          {exam.duration_minutes > 0 ? ` · ${exam.duration_minutes} min` : ''}
        </span>
      </span>
      <span style={{ flexShrink: 0, alignSelf: 'center', background: state.bg, color: state.fg, borderRadius: '999px', padding: '4px 10px', fontSize: '12px', fontWeight: 700, whiteSpace: 'nowrap' }}>{state.label}</span>
    </button>
  )
}

function ModuleBlock({ module, depth, onOpen, examsByModule, forceOpen, opened }) {
  const { activeKeys, addActiveKey, removeActiveKey, activeContent } = useCourseDetails()
  const saved = !!activeKeys?.includes(module._id)
  const [open, setOpen] = useState(saved)
  useEffect(() => setOpen(saved), [saved])

  // Keep the module of the open content expanded.
  const holdsActive = (m) => (m.contents || []).some((c) => c._id === activeContent?._id) || (m.subs || []).some(holdsActive)
  const containsActive = !!activeContent?._id && holdsActive(module)
  useEffect(() => {
    if (containsActive && !open) {
      setOpen(true)
      addActiveKey(module._id)
    }
  }, [containsActive])

  const isOpen = open || forceOpen
  const toggle = () => {
    const nextOpen = !open
    setOpen(nextOpen)
    if (nextOpen) addActiveKey(module._id)
    else removeActiveKey(module._id)
  }
  const exams = examsByModule?.[module._id] || []
  const total = countContents(module)
  const doneCount = countOpened(module, opened)
  const top = depth === 0

  return (
    <div style={top ? { borderTop: `1px solid ${C.line}` } : { marginLeft: '6px', paddingLeft: '8px', borderLeft: `2px solid ${C.line}`, margin: '2px 0 2px 18px' }}>
      <button
        type='button'
        aria-expanded={isOpen}
        onClick={toggle}
        style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', textAlign: 'left', margin: 0, border: 'none', background: 'transparent', cursor: 'pointer', color: C.ink, fontFamily: FONT, padding: top ? '16px 12px' : '10px 12px', fontSize: top ? '16px' : '15px', fontWeight: top ? 700 : 600, borderRadius: '14px' }}
      >
        <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{module.title}</span>
        {total > 0 && <span style={{ fontSize: '13px', fontWeight: 600, color: C.faint, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{doneCount} / {total}</span>}
        <span style={{ display: 'inline-flex', color: C.faint }}><Chevron open={isOpen} /></span>
      </button>
      {/* Kept mounted when closed: a row selects its content from ?contentId= */}
      <div hidden={!isOpen} style={{ paddingBottom: top ? '10px' : '4px', display: isOpen ? 'block' : 'none' }}>
          {sortBySerial(module.contents, module.subs).map((cm) =>
            cm.module_id !== undefined ? (
              <ContentRow key={cm._id} content={cm} onOpen={onOpen} opened={opened} />
            ) : cm._id ? (
              <ModuleBlock key={cm._id} module={cm} depth={depth + 1} onOpen={onOpen} examsByModule={examsByModule} forceOpen={forceOpen} opened={opened} />
            ) : null
          )}
          {exams.map((exam) => <ExamRow key={exam.id} exam={exam} />)}
      </div>
    </div>
  )
}

export default function PmCourseTree({ modules, onOpen, examsByModule, forceOpen = false, opened }) {
  return (
    <div>
      {modules.map((m) => (m._id ? <ModuleBlock key={m._id} module={m} depth={0} onOpen={onOpen} examsByModule={examsByModule} forceOpen={forceOpen} opened={opened} /> : null))}
    </div>
  )
}
