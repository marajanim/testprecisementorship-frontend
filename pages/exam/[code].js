import { API } from '@/api'
import ExamHtml from '@/components/Exam/ExamHtml'
import styles from '@/components/Exam/ExamPlayer.module.css'
import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'
import { useAuth } from '@/providers/AuthProvider'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Spinner } from 'react-bootstrap'

// One exam link for everywhere: /exam/<code>. In the PM Academy app this
// link opens the exam natively (Android App Links); in a browser the exam
// is taken here. Same attempt and result on both sides.
const LETTERS = ['a', 'b', 'c', 'd']
const msg = (e) => e?.response?.data?.msg || e?.message || 'Something went wrong'
const fmtDate = (d) =>
  d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }) : ''
const fmtClock = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}
// Links opened inside Facebook / Messenger / Instagram load in their own
// browser, which doesn't hand https links to installed apps (App Links work
// only from Chrome-style browsers). There we offer - and try once - the
// app's own scheme instead. Without the app, the browser falls back to this
// page (?web=1) and the exam is taken here.
const APP_PACKAGE = 'com.pmacademy.app'
const IN_APP_BROWSER = /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram/i
const appIntentUrl = (code, fallback) => {
  let back = fallback
  if (!back) {
    const here = new URL(window.location.href)
    here.searchParams.set('web', '1')
    back = here.toString()
  }
  return `intent://exam/${encodeURIComponent(code)}#Intent;scheme=pmacademy;package=${APP_PACKAGE};S.browser_fallback_url=${encodeURIComponent(back)};end`
}
// How long to wait for the app to take over before going to exam.pmacademy.app.
const APP_WAIT_MS = 2500

const fmtTaken = (ms) => {
  const s = Math.round((ms || 0) / 1000)
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`
}

export default function ExamPage() {
  const router = useRouter()
  const code = String(router.query.code || '').toUpperCase()
  const auth = useAuth()
  const loggedIn = !auth.isUserLoading && Object.keys(auth.user || {}).length > 0
  // Opened from a course page: link back to it. Only paths on this site.
  const backTo = typeof router.query.back === 'string' && /^\/(?![\/\\])/.test(router.query.back) ? router.query.back : ''
  const [stage, setStage] = useState('loading') // loading | intro | play | result | error
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  const [exam, setExam] = useState(null)
  const [session, setSession] = useState(null)
  const [android, setAndroid] = useState(false)
  // Exams linked from exam.pmacademy.app: the link hands off to the app (if
  // installed) or to the exam on that site, instead of running here.
  const [handoff, setHandoff] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)

  const loadIntro = useCallback(async () => {
    setError('')
    try {
      const { data } = await API.STUDENT_EXAMS.GET({ code })
      setExam(data.data.exam)
      setStage('intro')
    } catch (e) {
      setError(msg(e))
      setStage('error')
    }
  }, [code])

  useEffect(() => {
    if (!code) return
    API.STUDENT_EXAMS.PREVIEW(code)
      .then(({ data }) => setPreview(data.data.exam))
      .catch((e) => {
        setError(msg(e))
        setStage('error')
      })
  }, [code])

  useEffect(() => {
    if (!code || auth.isUserLoading || !preview) return
    if (loggedIn) loadIntro()
    else setStage('intro')
  }, [code, auth.isUserLoading, loggedIn, preview, loadIntro])

  // Linked from exam.pmacademy.app - one link for both: on Android try the
  // app first; if it doesn't take over (not installed), and everywhere else,
  // go to the exam on exam.pmacademy.app. ?web=1 stays here.
  useEffect(() => {
    const target = preview?.exambatch_url
    if (!router.isReady || !target || router.query.web === '1') return
    setHandoff(target)
    if (!/Android/i.test(navigator.userAgent || '')) {
      window.location.replace(target)
      return
    }
    let left = false
    const onHide = () => {
      if (document.hidden) left = true
    }
    document.addEventListener('visibilitychange', onHide)
    window.location.href = appIntentUrl(code, target)
    const timer = setTimeout(() => {
      if (!left && !document.hidden) window.location.replace(target)
    }, APP_WAIT_MS)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [router.isReady, preview, code])

  // Android: show "Open in the app"; inside Facebook & co. also try it once.
  useEffect(() => {
    if (!router.isReady || !code) return
    const ua = navigator.userAgent || ''
    if (!/Android/i.test(ua)) return
    setAndroid(true)
    const key = `exam-app-tried-${code}`
    if (preview?.exambatch_url || !preview) return // handled above / not loaded yet
    if (IN_APP_BROWSER.test(ua) && router.query.web !== '1' && !sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1')
      window.location.href = appIntentUrl(code)
    }
  }, [router.isReady, code, preview])

  const login = () => {
    auth.setPreviousPath?.(router.asPath)
    router.push('/profile-authentication')
  }

  const start = async () => {
    setBusy(true)
    setError('')
    try {
      const { data } = await API.STUDENT_EXAMS.START({ exam_id: exam.id })
      if (data.data.finished) await showResult()
      else {
        setSession({ ...data.data, offset: new Date(data.data.server_now).getTime() - Date.now() })
        setStage('play')
        window.scrollTo(0, 0)
      }
    } catch (e) {
      setError(msg(e))
    }
    setBusy(false)
  }

  const showResult = async (ready) => {
    try {
      const data = ready || (await API.STUDENT_EXAMS.RESULT({ exam_id: exam.id })).data.data
      setResult(data)
      setStage('result')
      window.scrollTo(0, 0)
    } catch (e) {
      setError(msg(e))
    }
  }

  const title = preview?.title || exam?.title || 'Exam'

  return (
    <>
      <Head>
        <title>{`${title} | Precise Mentorship`}</title>
      </Head>
      <Navbar />
      <div className={styles.page}>
        <div className={styles.wrap}>
          {backTo && stage !== 'play' && (
            <a href={backTo} className='d-inline-block mb-3' style={{ color: '#fe4a55' }}>
              ← Back to course
            </a>
          )}
          {handoff && (
            <div className={styles.card}>
              <h2 className={styles.title}>{title}</h2>
              <p className={styles.muted}>Opening the exam…</p>
              <div className='d-flex flex-wrap gap-2'>
                {android && (
                  <a className={styles.primary} href={appIntentUrl(code, handoff)}>
                    Open in PM Academy app
                  </a>
                )}
                <a className={android ? styles.secondary : styles.primary} href={handoff}>
                  Open on exam.pmacademy.app
                </a>
              </div>
            </div>
          )}
          {!handoff && android && (stage === 'intro' || stage === 'error') && (
            <div className={styles.appBanner}>
              <span>Have the PM Academy app? Take this exam there.</span>
              <a className={styles.appBannerBtn} href={appIntentUrl(code)}>
                Open in app
              </a>
            </div>
          )}
          {!handoff && stage === 'loading' && (
            <div className={styles.center}>
              <Spinner animation='border' />
            </div>
          )}
          {!handoff && stage === 'error' && (
            <div className={styles.card}>
              <h2 className={styles.title}>{preview ? title : 'Exam not available'}</h2>
              <p className={styles.errorText}>{error}</p>
              {!loggedIn && preview && (
                <button className={styles.primary} onClick={login}>
                  Log in to continue
                </button>
              )}
            </div>
          )}
          {!handoff && stage === 'intro' && (
            <Intro preview={preview} exam={exam} android={android} loggedIn={loggedIn} onLogin={login} onStart={start} onResult={() => showResult()} busy={busy} error={error} />
          )}
          {stage === 'play' && session && exam && (
            <Player exam={exam} session={session} onFinished={(data) => showResult(data)} />
          )}
          {stage === 'result' && result && <Result data={result} />}
        </div>
      </div>
      <Footer />
    </>
  )
}

function Intro({ preview, exam, android, loggedIn, onLogin, onStart, onResult, busy, error }) {
  const e = exam || preview
  if (!e) return null
  const attempt = exam?.attempt
  const done = attempt?.status === 'submitted'
  const going = attempt?.status === 'in_progress'
  return (
    <div className={styles.card}>
      <div className={styles.badges}>
        <span className={styles.badge}>{e.type === 'stopwatch' ? 'Stopwatch Challenge' : 'Mock Exam'}</span>
        {e.window === 'upcoming' && <span className={styles.badgeWarn}>Not started yet</span>}
        {e.window === 'closed' && <span className={styles.badgeMuted}>Closed</span>}
      </div>
      <h1 className={styles.title}>{e.title}</h1>
      <div className={styles.facts}>
        <Fact label='Questions' value={e.question_count} />
        {e.type === 'mock' && <Fact label='Time' value={e.duration_minutes ? `${e.duration_minutes} min` : 'No limit'} />}
        {exam && <Fact label='Total marks' value={exam.total_marks} />}
        {e.start_at && <Fact label='Opens' value={fmtDate(e.start_at)} />}
        {e.deadline && <Fact label='Closes' value={fmtDate(e.deadline)} />}
      </div>
      {exam?.instructions && <ExamHtml className={styles.instructions} html={exam.instructions} format='html' />}
      {e.type === 'mock' ? (
        <p className={styles.note}>
          You get one attempt. Answers save as you go, and the exam is submitted by itself when the time is up. Wrong answers can
          take marks away.
        </p>
      ) : (
        <p className={styles.note}>One question at a time. Each answer is locked and checked at once; ranked by score, then speed.</p>
      )}
      {error && <p className={styles.errorText}>{error}</p>}
      {!loggedIn ? (
        <button className={styles.primary} onClick={onLogin}>
          Log in to start
        </button>
      ) : done ? (
        <button className={styles.primary} onClick={onResult}>
          See my result
        </button>
      ) : (
        <button className={styles.primary} disabled={busy || (!going && e.window !== 'open')} onClick={onStart}>
          {busy ? <Spinner animation='border' size='sm' /> : going ? 'Continue exam' : 'Start exam'}
        </button>
      )}
      {!android && (
        <p className={styles.appHint}>Have the PM Academy app? Open this same link on your phone to take it in the app.</p>
      )}
    </div>
  )
}

const Fact = ({ label, value }) => (
  <div className={styles.fact}>
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
)

function useNow(offset) {
  const [now, setNow] = useState(Date.now() + offset)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now() + offset), 500)
    return () => clearInterval(t)
  }, [offset])
  return now
}

function Player({ exam, session, onFinished }) {
  return exam.type === 'stopwatch' ? (
    <Stopwatch session={session} onFinished={onFinished} />
  ) : (
    <Mock session={session} onFinished={onFinished} />
  )
}

function Mock({ session, onFinished }) {
  const { questions, attempt } = session
  const [answers, setAnswers] = useState(attempt.answers || {})
  const [saving, setSaving] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const now = useNow(session.offset)
  const endsAt = attempt.ends_at ? new Date(attempt.ends_at).getTime() : null
  const left = endsAt ? endsAt - now : null
  const answersRef = useRef(answers)
  answersRef.current = answers
  const dirty = useRef(false)
  const sent = useRef(false)

  const save = useCallback(async () => {
    if (!dirty.current) return
    dirty.current = false
    setSaving('Saving…')
    try {
      const { data } = await API.STUDENT_EXAMS.SAVE({ attempt_id: attempt.id, answers: answersRef.current })
      if (data.data.finished) return finish(true)
      setSaving('Saved')
    } catch (e) {
      dirty.current = true
      setSaving('Not saved — check your connection')
    }
  }, [attempt.id])

  useEffect(() => {
    const t = setInterval(save, 4000)
    return () => clearInterval(t)
  }, [save])

  const finish = async (auto = false) => {
    if (sent.current) return
    sent.current = true
    setSubmitting(true)
    setError('')
    try {
      const { data } = await API.STUDENT_EXAMS.SUBMIT({ attempt_id: attempt.id, answers: answersRef.current })
      onFinished(data.data)
    } catch (e) {
      sent.current = false
      setSubmitting(false)
      setError(msg(e))
    }
  }

  useEffect(() => {
    if (left !== null && left <= 0) finish(true)
  }, [left !== null && left <= 0])

  useEffect(() => {
    const warn = (e) => {
      if (!sent.current) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const pick = (q, l) => {
    setAnswers((a) => {
      const cur = a[q.id] || []
      const next = q.multiple ? (cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l].sort()) : cur[0] === l ? [] : [l]
      const copy = { ...a }
      if (next.length) copy[q.id] = next
      else delete copy[q.id]
      return copy
    })
    dirty.current = true
  }
  const answered = Object.keys(answers).length

  return (
    <div className={styles.playLayout}>
      <div className={styles.topBar}>
        <div>
          <strong>{session.exam.title}</strong>
          <div className={styles.muted}>
            {answered} of {questions.length} answered · {saving}
          </div>
        </div>
        {left !== null && <div className={left < 60000 ? styles.timerLow : styles.timer}>{fmtClock(left)}</div>}
      </div>
      <div className={styles.palette}>
        {questions.map((q, i) => (
          <a key={q.id} href={`#q-${q.id}`} className={answers[q.id] ? styles.dotOn : styles.dot}>
            {i + 1}
          </a>
        ))}
      </div>
      {questions.map((q, i) => (
        <div key={q.id} id={`q-${q.id}`} className={styles.question}>
          <div className={styles.qHead}>
            <span className={styles.qNum}>{i + 1}</span>
            <span className={styles.muted}>
              +{q.mark}
              {q.negative_mark ? ` / −${q.negative_mark}` : ''}
              {q.multiple ? ' · more than one answer' : ''}
            </span>
          </div>
          <ExamHtml className={styles.qText} html={q.title} format={q.format} />
          {/* Descriptions are HTML on both sides (website questions come from
              the rich editor, with images), like the course quiz player. */}
          {q.description && <ExamHtml className={styles.qDesc} html={q.description} format='html' />}
          <div className={styles.options}>
            {LETTERS.filter((l) => q[l]).map((l) => {
              const on = (answers[q.id] || []).includes(l)
              return (
                <button type='button' key={l} className={on ? styles.optionOn : styles.option} onClick={() => pick(q, l)}>
                  <span className={styles.letter}>{l.toUpperCase()}</span>
                  <ExamHtml as='span' html={q[l]} format={q.format} />
                </button>
              )
            })}
          </div>
        </div>
      ))}
      {error && <p className={styles.errorText}>{error}</p>}
      <div className={styles.submitBar}>
        <span className={styles.muted}>
          {questions.length - answered} unanswered
        </span>
        <button
          className={styles.primary}
          disabled={submitting}
          onClick={() => window.confirm(`Submit now? ${questions.length - answered} question(s) unanswered.`) && finish()}
        >
          {submitting ? <Spinner animation='border' size='sm' /> : 'Submit exam'}
        </button>
      </div>
    </div>
  )
}

function Stopwatch({ session, onFinished }) {
  const { questions, attempt } = session
  const [answered, setAnswered] = useState(session.answered || {})
  const firstOpen = questions.findIndex((q) => !(session.answered || {})[q.id])
  const [index, setIndex] = useState(firstOpen === -1 ? questions.length - 1 : firstOpen)
  const [picked, setPicked] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const now = useNow(session.offset)
  const startedAt = new Date(attempt.started_at).getTime()
  const elapsed = now - startedAt
  const endsAt = attempt.ends_at ? new Date(attempt.ends_at).getTime() : null
  const sent = useRef(false)
  const q = questions[index]
  const res = q && answered[q.id]

  const finish = async () => {
    if (sent.current) return
    sent.current = true
    setBusy(true)
    try {
      const { data } = await API.STUDENT_EXAMS.SUBMIT({ attempt_id: attempt.id, elapsed_ms: Math.round(elapsed) })
      onFinished(data.data)
    } catch (e) {
      sent.current = false
      setBusy(false)
      setError(msg(e))
    }
  }
  useEffect(() => {
    if (endsAt && now >= endsAt) finish()
  }, [endsAt && now >= endsAt])

  const lock = async (choice) => {
    setBusy(true)
    setError('')
    try {
      const { data } = await API.STUDENT_EXAMS.ANSWER({ attempt_id: attempt.id, question_id: q.id, picked: choice, elapsed_ms: Math.round(elapsed) })
      setAnswered((a) => ({ ...a, [q.id]: data.data }))
      setPicked([])
    } catch (e) {
      setError(msg(e))
    }
    setBusy(false)
  }
  const tap = (l) => {
    if (res || busy) return
    if (q.multiple) setPicked((p) => (p.includes(l) ? p.filter((x) => x !== l) : [...p, l].sort()))
    else lock([l])
  }
  const last = index === questions.length - 1
  const score = Object.values(answered).filter((a) => a.correct).length

  return (
    <div className={styles.playLayout}>
      <div className={styles.topBar}>
        <div>
          <strong>{session.exam.title}</strong>
          <div className={styles.muted}>
            Question {index + 1} of {questions.length} · {score} right
          </div>
        </div>
        <div className={styles.timer}>{fmtClock(elapsed)}</div>
      </div>
      <div className={styles.progress}>
        <div style={{ width: `${(Object.keys(answered).length / questions.length) * 100}%` }} />
      </div>
      {q && (
        <div className={styles.question}>
          <ExamHtml className={styles.qText} html={q.title} format={q.format} />
          {q.description && <ExamHtml className={styles.qDesc} html={q.description} format='html' />}
          <div className={styles.options}>
            {LETTERS.filter((l) => q[l]).map((l) => {
              let cls = styles.option
              if (res) {
                if ((res.right_ans || []).includes(l)) cls = styles.optionRight
                else if ((res.picked || []).includes(l)) cls = styles.optionWrong
              } else if (picked.includes(l)) cls = styles.optionOn
              return (
                <button type='button' key={l} className={cls} onClick={() => tap(l)} disabled={!!res}>
                  <span className={styles.letter}>{l.toUpperCase()}</span>
                  <ExamHtml as='span' html={q[l]} format={q.format} />
                </button>
              )
            })}
          </div>
          {q.multiple && !res && (
            <button className={styles.primary} disabled={!picked.length || busy} onClick={() => lock(picked)}>
              Lock answer
            </button>
          )}
          {res && (
            <div className={res.correct ? styles.feedbackRight : styles.feedbackWrong}>
              <strong>{res.correct ? 'Correct!' : 'Not quite.'}</strong>
              {res.explanation && <ExamHtml className={styles.explanation} html={res.explanation} format='html' />}
              <ExplainWithAi key={q.id} examId={session.exam?.id} question={{ id: q.id, ...res }} />
            </div>
          )}
        </div>
      )}
      {error && <p className={styles.errorText}>{error}</p>}
      <div className={styles.submitBar}>
        <span className={styles.muted}>{Object.keys(answered).length} answered</span>
        {res && !last ? (
          <button className={styles.primary} onClick={() => setIndex(index + 1)}>
            Next question
          </button>
        ) : (
          <button className={styles.primary} disabled={busy} onClick={() => (res || window.confirm('Finish the challenge now?')) && finish()}>
            Finish
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * "Explain with AI" under an answered question (ExamBatch-linked ones): the
 * saved AI explanation, or ExamBatch writes one now (can take ~10-25 s).
 */
function ExplainWithAi({ examId, question }) {
  const [text, setText] = useState(question.ai_explanation || '')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (!question.can_explain || !examId) return null
  const explain = async () => {
    if (text) return setOpen(!open)
    setBusy(true)
    setError('')
    try {
      const { data } = await API.STUDENT_EXAMS.EXPLAIN({ exam_id: examId, question_id: question.id })
      const t = data.data?.ai_explanation || ''
      if (t) {
        setText(t)
        setOpen(true)
      } else setError('No AI explanation is available for this question.')
    } catch (e) {
      setError(e?.response?.data?.message || 'The AI explanation is taking longer than usual. Please try again in a moment.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={styles.aiBox}>
      <button type='button' className={styles.aiButton} onClick={explain} disabled={busy}>
        {busy ? (
          <>
            <Spinner animation='border' size='sm' /> Writing the explanation...
          </>
        ) : open ? (
          'Hide AI explanation'
        ) : (
          '✨ Explain with AI'
        )}
      </button>
      {error && <p className={styles.errorText}>{error}</p>}
      {open && text && <ExamHtml className={styles.aiText} html={text} format='html' />}
    </div>
  )
}

function Result({ data }) {
  const { attempt, review, leaderboard, exam } = data
  const [filter, setFilter] = useState('all')
  const shown = useMemo(() => (review || []).filter((r) => filter === 'all' || r.result === filter), [review, filter])
  if (!attempt) return null
  return (
    <div>
      <div className={styles.card}>
        <span className={styles.badge}>Your result</span>
        <h1 className={styles.title}>{exam?.title}</h1>
        <div className={styles.score}>
          {attempt.score}
          <span> / {attempt.total_marks}</span>
        </div>
        <div className={styles.facts}>
          <Fact label='Correct' value={attempt.correct} />
          <Fact label='Wrong' value={attempt.wrong} />
          <Fact label='Skipped' value={attempt.skipped} />
          <Fact label='Time' value={fmtTaken(attempt.elapsed_ms)} />
          {leaderboard && <Fact label='Rank' value={`${leaderboard.my_rank} of ${leaderboard.total}`} />}
        </div>
        {attempt.auto_submitted && <p className={styles.note}>Submitted automatically when the time ran out.</p>}
      </div>

      {leaderboard && (
        <div className={styles.card}>
          <h3 className={styles.subTitle}>Leaderboard</h3>
          <table className={styles.board}>
            <tbody>
              {leaderboard.top.map((t) => (
                <tr key={t.rank} className={t.me ? styles.me : ''}>
                  <td>#{t.rank}</td>
                  <td>{t.name}</td>
                  <td>{t.score}</td>
                  <td className={styles.muted}>{fmtTaken(t.elapsed_ms)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {review ? (
        <div className={styles.card}>
          <div className={styles.reviewHead}>
            <h3 className={styles.subTitle}>Answers</h3>
            <div className={styles.filters}>
              {['all', 'correct', 'wrong', 'skipped'].map((f) => (
                <button key={f} type='button' className={filter === f ? styles.filterOn : styles.filter} onClick={() => setFilter(f)}>
                  {f[0].toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {shown.map((q) => (
            <div key={q.id} className={styles.question}>
              <div className={styles.qHead}>
                <span className={styles.qNum}>{review.indexOf(q) + 1}</span>
                <span className={q.result === 'correct' ? styles.tagRight : q.result === 'wrong' ? styles.tagWrong : styles.tagMuted}>
                  {q.result}
                </span>
              </div>
              <ExamHtml className={styles.qText} html={q.title} format={q.format} />
              {q.description && <ExamHtml className={styles.qDesc} html={q.description} format='html' />}
              <div className={styles.options}>
                {LETTERS.filter((l) => q[l]).map((l) => {
                  const right = (q.right_ans || []).includes(l)
                  const mine = (q.picked || []).includes(l)
                  return (
                    <div key={l} className={right ? styles.optionRight : mine ? styles.optionWrong : styles.optionStatic}>
                      <span className={styles.letter}>{l.toUpperCase()}</span>
                      <ExamHtml as='span' html={q[l]} format={q.format} />
                      {mine && <span className={styles.mine}>your answer</span>}
                    </div>
                  )
                })}
              </div>
              {q.explanation && <ExamHtml className={styles.explanation} html={q.explanation} format='html' />}
              <ExplainWithAi examId={exam?.id} question={q} />
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.card}>
          <p className={styles.note}>
            Correct answers will be shown {data.review_opens_at ? `after ${fmtDate(data.review_opens_at)}` : 'later'}.
          </p>
        </div>
      )}
    </div>
  )
}
