import { useCourseDetails } from '@/providers/CourseDetails'
import { QuizAttemptCreateEnd, QuizAttemptEditEnd, QuizAttemptGetEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'
import axios from 'axios'
import { useEffect, useMemo, useRef, useState } from 'react'

// Course quiz inside the class player (redesign "Quiz" board): rules card ->
// one question at a time with a progress bar and timer -> result + review.
// Server calls are unchanged: create attempt, PUT the selected answers after
// every change, PUT submitted:true once at the end, GET the previous attempt.

const C = { ink: '#221638', muted: '#5C5668', line: '#ECE8F1', soft: '#F5F1F9', red: '#C9281E', redSoft: '#FDECEA', green: '#1E8E5A', greenSoft: '#E8F6EF' }
const LETTERS = { a: 'ক', b: 'খ', c: 'গ', d: 'ঘ' }
const KEYS = ['a', 'b', 'c', 'd']
const FONT = 'Inter, LiPurno, sans-serif'
const auth = () => ({ headers: { 'precise-mentorship': localStorage.getItem('precise-mentorship') } })
const html = (h) => ({ __html: h || '' })
const picked = (v) => (Array.isArray(v) ? v[0] : v)
const two = (n) => String(Math.max(0, n)).padStart(2, '0')
const btn = (primary) => ({
  border: primary ? 'none' : `1px solid ${C.line}`,
  background: primary ? C.red : '#FFFFFF',
  color: primary ? '#FFFFFF' : C.ink,
  height: '48px',
  padding: '0 22px',
  borderRadius: '999px',
  fontSize: '15px',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  fontFamily: FONT,
})
const card = { background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '24px', padding: '24px' }

const Chevron = ({ left }) => (
  <svg width='16' height='16' viewBox='0 0 24 24' aria-hidden='true' style={{ transform: left ? 'rotate(180deg)' : 'none' }}>
    <path fill='none' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='m9 6 6 6-6 6' />
  </svg>
)

function useCountdown(endAt, onEnd) {
  const [left, setLeft] = useState(null)
  const fired = useRef(false)
  useEffect(() => {
    fired.current = false
    if (!endAt) {
      setLeft(null)
      return undefined
    }
    const tick = () => {
      const s = Math.round((endAt - Date.now()) / 1000)
      setLeft(Math.max(0, s))
      if (s <= 0 && !fired.current) {
        fired.current = true
        onEnd()
      }
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [endAt])
  return left
}

function Option({ letter, text, state, onClick, disabled }) {
  // state: selected | correct | wrong | null
  const border = state === 'correct' ? C.green : state === 'wrong' || state === 'selected' ? C.red : C.line
  const bg = state === 'correct' ? C.greenSoft : state === 'wrong' ? C.redSoft : state === 'selected' ? C.soft : '#FFFFFF'
  const badgeBg = state === 'correct' ? C.green : state === 'wrong' || state === 'selected' ? C.red : C.soft
  return (
    <button
      type='button'
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      aria-pressed={disabled ? undefined : state === 'selected'}
      style={{ display: 'flex', alignItems: 'center', gap: '14px', width: '100%', textAlign: 'left', padding: '14px 16px', margin: 0, borderRadius: '16px', border: `1.5px solid ${border}`, background: bg, cursor: disabled ? 'default' : 'pointer', color: C.ink, fontSize: '16px', lineHeight: 1.5, fontFamily: FONT, opacity: 1 }}
    >
      <span style={{ flexShrink: 0, width: '34px', height: '34px', borderRadius: '10px', background: badgeBg, color: state ? '#FFFFFF' : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: 700 }}>{letter}</span>
      <span style={{ overflowWrap: 'anywhere' }}>{text}</span>
    </button>
  )
}

function QuestionBody({ q, index }) {
  return (
    <>
      <span style={{ display: 'inline-block', background: C.soft, color: C.red, fontSize: '13px', fontWeight: 700, borderRadius: '999px', padding: '4px 12px', marginBottom: '12px' }}>প্রশ্ন {index + 1}</span>
      <h3 style={{ margin: '0 0 8px', fontSize: '22px', lineHeight: 1.45, fontWeight: 700, color: C.ink, fontFamily: FONT, overflowWrap: 'anywhere' }}>{q.title}</h3>
      {q.description && <div dangerouslySetInnerHTML={html(q.description)} style={{ color: C.muted, marginBottom: '8px', overflowWrap: 'anywhere' }} />}
    </>
  )
}

export default function Quiz() {
  const [question, setQuestion] = useState([])
  const [loading, setLoading] = useState(false)
  const [attemptID, setAttemptID] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submittedAns, setSubmittedAns] = useState([])
  const [quesAnalysis, setQuesAnalysis] = useState([])
  const [score, setScore] = useState(0)
  const [showPrev, setShowPrev] = useState(false)
  const [current, setCurrent] = useState(0)
  const [endAt, setEndAt] = useState(null)
  const [timeUp, setTimeUp] = useState(false)
  const ctx = useCourseDetails()
  const content = ctx?.activeContent
  const quizId = content?.quiz_id || content?._id
  const total = content?.questions?.length
  const running = !!endAt && !submitted

  const left = useCountdown(running ? endAt : null, () => setTimeUp(true))

  useEffect(() => {
    setEndAt(null)
    setSubmitted(false)
    setTimeUp(false)
    setQuestion([])
    setAttemptID('')
    preAttemptFetch()
  }, [content?.quiz_id, content?._id])

  // Save the selected answers after every change (same payload as before).
  useEffect(() => {
    if (!(question?.length > 0 && attemptID) || submitted) return
    const temp = []
    question.forEach((q) => q?.checked !== undefined && temp.push({ [q._id]: [q.checked] }))
    axios
      .put(QuizAttemptEditEnd, { quiz_attempt_id: attemptID, submitted: false, selected_ans: Object.assign({}, ...temp) }, auth())
      .then((res) => {
        if (res.status === 200) setSubmittedAns(temp)
      })
      .catch((e) => Toast('err', e?.response?.data?.msg || 'Try again later!'))
  }, [question])

  // Submit once (the old code re-sent this on every render after submitting).
  useEffect(() => {
    if (!submitted || !attemptID) return
    const temp = []
    question.forEach((q) => q?.checked && temp.push({ [q._id]: [q.checked] }))
    axios
      .put(QuizAttemptEditEnd, { quiz_attempt_id: attemptID, submitted: true, selected_ans: Object.assign({}, ...temp) }, auth())
      .then((res) => {
        if (res.status !== 200) return
        const d = Object.values(res.data)[1]
        setSubmittedAns(temp)
        setQuesAnalysis(Object.values(d.questions))
        setScore(d.total_score)
      })
      .catch((e) => Toast('err', e?.response?.data?.msg || 'Could not submit. Try again.'))
  }, [submitted])

  const preAttemptFetch = async () => {
    if (!quizId) return
    try {
      const res = await axios.get(`${QuizAttemptGetEnd}?quiz_id=${quizId}`, auth())
      if (res.status === 200 && res?.data?.data) {
        setSubmittedAns([res.data.data.submitted_ans])
        setQuesAnalysis(Object.values(res.data.data.questions))
        setScore(res.data.data.total_score)
        setShowPrev(true)
      } else {
        setQuesAnalysis([])
        setScore(0)
        setShowPrev(false)
      }
    } catch (e) {
      setShowPrev(false)
    }
  }

  const start = async () => {
    setLoading(true)
    setShowPrev(false)
    setSubmitted(false)
    setTimeUp(false)
    setAttemptID('')
    setQuesAnalysis([])
    try {
      const res = await axios.post(QuizAttemptCreateEnd, { quiz_id: quizId }, auth())
      if (res.status !== 200) throw new Error(res?.data?.msg)
      const d = Object.values(res.data)[1]
      setQuestion(Object.values(d.questions))
      setAttemptID(d._id)
      setCurrent(0)
      setEndAt(Date.now() + Number(d.duration || 0) * 60000)
    } catch (e) {
      Toast('err', e?.response?.data?.msg || e?.message || 'Try again later!')
    }
    setLoading(false)
  }

  const choose = (qid, key) => setQuestion((qs) => qs.map((q) => (q._id === qid ? { ...q, checked: q.checked === key ? null : key } : q)))
  const answeredCount = question.filter((q) => q.checked).length
  const finish = () => {
    setTimeUp(false)
    setSubmitted(true)
  }

  const ansMap = useMemo(() => Object.assign({}, ...submittedAns), [submittedAns])
  const summary = useMemo(() => {
    let right = 0
    let wrong = 0
    quesAnalysis.forEach((q) => {
      const p = picked(ansMap[q._id])
      if (!p) return
      if (picked(q.right_ans) === p) right++
      else wrong++
    })
    return { right, wrong, skipped: quesAnalysis.length - right - wrong }
  }, [quesAnalysis, ansMap])

  const wrap = { color: C.ink, fontFamily: FONT, fontSize: '16px' }
  const header = (
    <div style={{ marginBottom: '20px' }}>
      <span style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: C.red, letterSpacing: '0.06em', marginBottom: '6px' }}>QUIZ</span>
      <h2 style={{ margin: 0, fontSize: '26px', lineHeight: 1.3, fontWeight: 700, color: C.ink, fontFamily: FONT }}>{content?.title}</h2>
    </div>
  )

  // --- Taking the quiz -------------------------------------------------------
  if (running && question.length > 0) {
    const q = question[current] || question[0]
    const last = current === question.length - 1
    const warn = left !== null && left <= 60
    return (
      <div style={wrap}>
        <div style={{ ...card, padding: '16px 20px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: '13px', color: C.muted, marginBottom: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{content?.title}</span>
            <div style={{ display: 'flex', gap: '4px' }} role='group' aria-label='Questions'>
              {question.map((x, i) => (
                <button
                  key={x._id}
                  type='button'
                  onClick={() => setCurrent(i)}
                  aria-label={`Question ${i + 1}${x.checked ? ', answered' : ''}`}
                  aria-current={i === current ? 'step' : undefined}
                  style={{ flex: 1, minWidth: '4px', height: '6px', padding: 0, margin: 0, border: 'none', borderRadius: '3px', cursor: 'pointer', background: i === current ? '#F4A29C' : x.checked ? C.red : C.line }}
                />
              ))}
            </div>
          </div>
          <span style={{ fontSize: '14px', fontWeight: 700, whiteSpace: 'nowrap' }}>
            {current + 1} / {question.length}
          </span>
          <span aria-label='Time left' style={{ background: warn ? C.red : C.redSoft, color: warn ? '#FFFFFF' : C.red, borderRadius: '999px', padding: '6px 12px', fontSize: '14px', fontWeight: 700, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
            ⏱ {two(Math.floor((left || 0) / 60))}:{two((left || 0) % 60)}
          </span>
        </div>

        <div style={card}>
          <QuestionBody q={q} index={current} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
            {KEYS.filter((k) => q[k]).map((k) => (
              <Option key={k} letter={LETTERS[k]} text={q[k]} state={q.checked === k ? 'selected' : null} onClick={() => choose(q._id, k)} />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: '16px', flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', gap: '8px' }}>
            {current > 0 && (
              <button type='button' style={btn(false)} onClick={() => setCurrent(current - 1)}>
                <Chevron left /> আগের প্রশ্ন
              </button>
            )}
            {!last && !q.checked && (
              <button type='button' style={{ ...btn(false), border: 'none', background: 'transparent', color: C.muted }} onClick={() => setCurrent(current + 1)}>
                এড়িয়ে যাও
              </button>
            )}
          </span>
          {last ? (
            <button type='button' style={btn(true)} onClick={finish}>
              জমা দাও ({answeredCount}/{question.length})
            </button>
          ) : (
            <button type='button' style={btn(true)} onClick={() => setCurrent(current + 1)}>
              পরের প্রশ্ন <Chevron />
            </button>
          )}
        </div>

        {timeUp && (
          <div role='dialog' aria-modal='true' aria-label='Time is up' style={{ position: 'fixed', inset: 0, background: 'rgba(34,22,56,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050, padding: '20px' }}>
            <div style={{ ...card, maxWidth: '380px', width: '100%', textAlign: 'center' }}>
              <div style={{ fontSize: '36px', marginBottom: '8px' }}>⏰</div>
              <h3 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 700, fontFamily: FONT }}>সময় শেষ!</h3>
              <p style={{ margin: '0 0 20px', color: C.muted }}>Your time is up. Your answers are saved, see your result.</p>
              <button type='button' style={{ ...btn(true), width: '100%', justifyContent: 'center' }} onClick={finish}>
                Go to result
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // --- Submitting ----------------------------------------------------------
  if (submitted && quesAnalysis.length === 0) {
    return (
      <div style={wrap}>
        {header}
        <div style={{ ...card, color: C.muted }}>Submitting your answers…</div>
      </div>
    )
  }

  // --- Result (just submitted, or a previous attempt) -----------------------
  if ((submitted || showPrev) && quesAnalysis.length > 0) {
    const stat = (label, value, color) => (
      <div style={{ flex: '1 1 120px', background: C.soft, borderRadius: '16px', padding: '14px 16px' }}>
        <span style={{ display: 'block', fontSize: '13px', color: C.muted }}>{label}</span>
        <span style={{ fontSize: '24px', fontWeight: 700, color }}>{value}</span>
      </div>
    )
    return (
      <div style={wrap}>
        {header}
        <div style={{ ...card, marginBottom: '16px' }}>
          <span style={{ display: 'block', fontSize: '14px', color: C.muted, marginBottom: '4px' }}>{submitted ? 'তোমার ফলাফল' : 'আগের চেষ্টার ফলাফল'}</span>
          <span style={{ display: 'block', fontSize: '36px', fontWeight: 700, color: C.red, marginBottom: '16px' }}>
            {score} <span style={{ fontSize: '18px', color: C.muted, fontWeight: 400 }}>/ {quesAnalysis.length}</span>
          </span>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
            {stat('সঠিক', summary.right, C.green)}
            {stat('ভুল', summary.wrong, C.red)}
            {stat('এড়িয়ে গেছ', summary.skipped, C.ink)}
          </div>
          <button type='button' style={btn(true)} onClick={start} disabled={loading}>
            {loading ? 'Starting…' : 'আবার দাও'}
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {quesAnalysis.map((q, i) => {
            const p = picked(ansMap[q._id])
            const right = picked(q.right_ans)
            return (
              <div key={q._id} style={card}>
                <QuestionBody q={q} index={i} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                  {KEYS.filter((k) => q[k]).map((k) => (
                    <Option key={k} letter={LETTERS[k]} text={q[k]} disabled state={k === right ? 'correct' : k === p ? 'wrong' : null} />
                  ))}
                </div>
                {!p && <span style={{ display: 'block', marginTop: '10px', fontSize: '14px', color: C.muted }}>এই প্রশ্নটি এড়িয়ে গেছ।</span>}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // --- Before starting ------------------------------------------------------
  const rule = (label, value) => (
    <div style={{ flex: '1 1 140px', background: C.soft, borderRadius: '16px', padding: '14px 16px' }}>
      <span style={{ display: 'block', fontSize: '13px', color: C.muted }}>{label}</span>
      <span style={{ fontSize: '20px', fontWeight: 700 }}>{value}</span>
    </div>
  )
  return (
    <div style={wrap}>
      {header}
      <div style={card}>
        {content?.description && <div dangerouslySetInnerHTML={html(content.description)} style={{ color: C.muted, marginBottom: '20px', overflowWrap: 'anywhere' }} />}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {rule('মোট প্রশ্ন', total ?? '—')}
          {rule('প্রতি প্রশ্নে', '১ নম্বর')}
          {rule('ভুলে কাটা', '০.২৫')}
          {rule('সময়', `${content?.duration ?? '—'} মিনিট`)}
        </div>
        <p style={{ margin: '0 0 16px', color: C.muted, fontSize: '14px' }}>শুরু করলেই টাইমার চালু হবে।</p>
        <button type='button' style={btn(true)} onClick={start} disabled={loading}>
          {loading ? 'Starting…' : 'কুইজ শুরু করো'} <Chevron />
        </button>
      </div>
    </div>
  )
}
