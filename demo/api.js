// The demo "server": plain functions over the sample data in demo/data.
// Changes you make are kept in this browser (localStorage), nowhere else.
// Start again with the original sample data: localStorage.removeItem('pm-demo-data')
import { courseTree, makeSeed, oid } from './data/seed'

const KEY = 'pm-demo-data'
const PER_PAGE = 10
const DAY = 86400000
let memory = null

const load = () => {
  if (typeof window === 'undefined') return makeSeed()
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved?.v === 1) return (memory = saved)
  } catch (e) {}
  return memory || (memory = makeSeed())
}
const save = (db) => {
  if (typeof window === 'undefined') return
  memory = db
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch (e) {
    // Browser storage is full: drop the old copy, changes last until the page is reloaded.
    localStorage.removeItem(KEY)
  }
}

class DemoError extends Error {
  constructor(status, msg) {
    super(msg)
    this.status = status
  }
}
const fail = (msg, status = 400) => {
  throw new DemoError(status, msg)
}
const ok = (data) => ({ success: 'yes', data })
const newId = () => oid(`${Date.now()}-${Math.random()}`)
const nowIso = () => new Date().toISOString()
const byId = (list, id) => list.find((x) => x._id === String(id))
const need = (list, id, what) => byId(list, id) || fail(`${what} not found`, 404)
const has = (text, part) => String(text || '').toLowerCase().includes(String(part).toLowerCase())
const newest = (a, b) => String(b.createdAt).localeCompare(String(a.createdAt))
const num = (v) => (v === '' || v === null || v === undefined ? v : Number(v))
const paged = (list, page = 1, size = PER_PAGE) => ({ data: list.slice((page - 1) * size, page * size), total_page: Math.max(1, Math.ceil(list.length / size)), total_documents: list.length })
const inRange = (iso, p) => (!p.from || iso.slice(0, 10) >= p.from) && (!p.till || iso.slice(0, 10) <= p.till)
const without = (o, ...keys) => Object.fromEntries(Object.entries(o).filter(([k, v]) => v !== undefined && !keys.includes(k)))
const remove = (db, list, id) => {
  db[list] = db[list].filter((x) => x._id !== String(id))
}

/* ---------- courses ---------- */

const brief = (c) => c && { _id: c._id, title: c.title, short_id: c.short_id }
const fullCourse = (db, c, deep = true) => {
  const refs = (list) => (list || []).map((id) => byId(db.courses, id)).filter(Boolean)
  const nested = (list) => (deep ? refs(list).map((x) => fullCourse(db, x, false)) : [])
  return {
    ...c,
    course_ids: deep ? nested(c.course_ids) : c.course_ids || [],
    package_course_ids: nested(c.package_course_ids),
    addon_course_ids: nested(c.addon_course_ids),
    addon_ids: (c.addon_ids || db.itemLinks[c._id] || []).map((id) => byId(db.addons, id)).filter(Boolean),
    fb_group_links: c.fb_group_links || [],
    exam_batch_links: c.exam_batch_links || [],
    preview: c.preview || [],
    filter: c.filter || [],
  }
}
const courseBody = (body) => {
  const c = without(body, 'id', '_id')
  const idOf = (x) => (typeof x === 'object' && x ? x._id || x.value : x)
  for (const k of ['course_ids', 'package_course_ids', 'addon_course_ids', 'addon_ids']) if (Array.isArray(c[k])) c[k] = c[k].map(idOf)
  for (const k of ['price', 'old_price', 'referral_bonus', 'package_order']) if (k in c) c[k] = num(c[k])
  return c
}
const owns = (db, student, course_id) =>
  !!student &&
  (student.enrolled_courses.includes(String(course_id)) || student.enrolled_courses.some((id) => (byId(db.courses, id)?.course_ids || []).includes(String(course_id))))
const enrol = (student, course_id) => {
  if (!student.enrolled_courses.includes(course_id)) student.enrolled_courses.push(course_id)
}
const drop = (student, course_id) => {
  student.enrolled_courses = student.enrolled_courses.filter((id) => id !== course_id)
}

const ensureTree = (db, course_id) => {
  if (db.trees.includes(course_id)) return
  const t = courseTree(course_id)
  db.trees.push(course_id)
  db.modules.push(...t.modules)
  db.contents.push(...t.contents)
}
const treeOf = (db, course_id, access, fullQuestions) => {
  ensureTree(db, course_id)
  const mods = db.modules.filter((m) => m.course_id === course_id).sort((a, b) => a.serial - b.serial)
  const build = (m, demo) => ({
    ...m,
    contents: db.contents
      .filter((c) => c.module_id === m._id)
      .sort((a, b) => a.serial - b.serial)
      .map((c) => {
        const out = access || demo || c.public_to_access ? { ...c } : without(c, 'link', 'pdf_links', 'questions', 'duration')
        if (fullQuestions && out.questions) out.questions = out.questions.map((id) => byId(db.questions, id)).filter(Boolean)
        return out
      }),
    subs: mods.filter((s) => s.parent_module_id === m._id).map((s) => build(s, demo)),
  })
  return mods.filter((m) => !m.parent_module_id).map((m) => build(m, m.is_demo))
}

/* ---------- checkout ---------- */

const price = (db, body, student) => {
  const course = need(db.courses, body.course_id, 'Course')
  const addons = (body.addon_course_ids || []).map((id) => need(db.courses, id, 'Add-on'))
  const items = (body.addon_ids || []).map((id) => need(db.addons, id, 'Add-on'))
  let discount = 0
  let promo_error
  if (body.promo_code) {
    const now = Date.now()
    const promo = db.promotions.find((p) => `${p.promo_code_prefix || ''}${p.promo_code}${p.promo_code_suffix || ''}`.toLowerCase() === String(body.promo_code).trim().toLowerCase())
    if (!promo) promo_error = 'This promo code is not valid'
    else if (new Date(promo.ended_at) < now || new Date(promo.started_at) > now) promo_error = 'This promo code is not running'
    else if (!promo.courses.includes(course._id)) promo_error = 'This promo code is not for this course'
    else discount = /%/.test(promo.discount) ? Math.round((course.price * parseFloat(promo.discount)) / 100) : Math.min(course.price, parseFloat(promo.discount) || 0)
  }
  const extras = [...addons, ...items].reduce((s, a) => s + a.price, 0)
  return {
    course,
    addons,
    items,
    preview: {
      original_amount: course.old_price > course.price ? course.old_price : course.price,
      main_amount: course.price - discount,
      discount_amount: discount,
      addon_amount: extras,
      total: course.price - discount + extras,
      ...(promo_error ? { promo_error } : {}),
      owned_addon_ids: student ? (course.addon_course_ids || []).filter((id) => owns(db, student, id)) : [],
      owned_item_ids: [],
    },
  }
}
const addOrder = (db, student, bill, body, status) => {
  const parent = body.parent_course_id && byId(db.courses, body.parent_course_id)
  const order = {
    _id: newId(),
    short_id: String(100000 + Math.floor(Math.random() * 900000)),
    student_id: student._id,
    course_id: bill.course._id,
    status,
    total_amount: bill.preview.total,
    payable_amount: bill.preview.total,
    payment_provider: body.payment_provider || 'bkash',
    provider_number: body.provider_number || '',
    phone: body.phone || student.phone,
    bkash_transaction_id: body.bkash_transaction_id || 'DEMO-PAYMENT',
    transaction_id: body.bkash_transaction_id || 'DEMO-PAYMENT',
    promo_code: body.promo_code || '',
    details: {
      course: { _id: bill.course._id, title: bill.course.title, price: bill.course.price },
      ...(parent ? { parent_course_title: parent.title } : {}),
      addons: bill.addons.map((a) => ({ course_id: a._id, title: a.title, price: a.price })),
      items: bill.items.map((a) => ({ addon_id: a._id, title: a.title, price: a.price, course_id: a.course_id || undefined, delivered: false })),
    },
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }
  db.orders.unshift(order)
  if (status === 'confirmed') [bill.course, ...bill.addons].forEach((c) => enrol(student, c._id))
  return order
}
const orderOut = (db, o) => ({ ...o, student_id: without(byId(db.students, o.student_id) || {}, 'enrolled_courses'), course_id: brief(byId(db.courses, o.course_id)) })

/* ---------- people ---------- */

const studentOut = (db, s) => ({ ...s, enrolled_courses: s.enrolled_courses.map((id) => byId(db.courses, id)).filter(Boolean).map((c) => ({ ...brief(c), type: c.type })) })
const newStudent = (db, body) => {
  const email = String(body.email || '').trim().toLowerCase()
  if (!email) fail('Email is required')
  if (db.students.some((s) => s.email === email)) fail('This email is already in use')
  const s = { _id: newId(), name: body.name || email.split('@')[0], email, phone: body.phone || '', verified: true, enrolled_courses: [], rolls: [], affiliation_code: null, show_earnings: false, facebook_link: '', createdAt: nowIso(), updatedAt: nowIso() }
  db.students.push(s)
  return s
}
const totals = (db, id) => {
  const income = db.earnings.filter((e) => e.student_id === id).reduce((s, e) => s + e.amount, 0)
  const paid = db.withdrawals.filter((w) => w.student_id === id && w.paid).reduce((s, w) => s + w.amount, 0)
  return { income, paid, left: Math.max(0, income - paid) }
}
// Sample ranking: real demo earnings plus a steady made-up number per student.
const ranking = (db) =>
  db.students
    .filter((s) => s.affiliation_code)
    .map((s, i) => ({ _id: s._id, name: s.name, email: s.email, phone: s.phone, totalEarnings: totals(db, s._id).income || Math.max(0, 3000 - i * 320) }))
    .sort((a, b) => b.totalEarnings - a.totalEarnings)
    .map((s, i) => ({ ...s, rank: i + 1 }))

/* ---------- exams ---------- */

const origin = () => (typeof window === 'undefined' ? 'http://localhost:3000' : window.location.origin)
const share = (e) => `${origin()}/exam/${e.code}`
const isRight = (picked, right) => picked.length > 0 && picked.length === right.length && right.every((r) => picked.includes(r))
const windowOf = (e) => (e.start_at && new Date(e.start_at) > Date.now() ? 'upcoming' : e.deadline && new Date(e.deadline) < Date.now() ? 'closed' : 'open')
const questionsOf = (db, e) => e.questions.map((id) => byId(db.questions, id)).filter(Boolean)
const marksOf = (list) => list.reduce((s, q) => s + Number(q.mark ?? 1), 0)
const outcome = (picked, right) => (!picked?.length ? 'skipped' : isRight(picked, right) ? 'correct' : 'wrong')
const grade = (db, a) => {
  const list = questionsOf(db, byId(db.exams, a.exam_id))
  const r = { score: 0, correct: 0, wrong: 0, skipped: 0, total_marks: marksOf(list) }
  for (const q of list) {
    const o = outcome(a.answers[q._id], q.right_ans)
    r[o]++
    r.score += o === 'correct' ? Number(q.mark ?? 1) : o === 'wrong' ? -Number(q.negative_mark || 0) : 0
  }
  return { ...r, score: Math.round(r.score * 100) / 100 }
}
const attemptOut = (db, a) => a && { ...without(a, 'answers'), id: a._id, ...(a.status === 'submitted' ? grade(db, a) : {}) }
const standings = (db, e) =>
  db.attempts
    .filter((a) => a.exam_id === e._id && a.status === 'submitted')
    .map((a) => ({ ...a, ...grade(db, a) }))
    .sort((a, b) => b.score - a.score || a.elapsed_ms - b.elapsed_ms)
    .map((a, i) => ({ ...a, rank: i + 1 }))
const examCard = (db, e, student) => ({
  id: e._id,
  code: e.code,
  title: e.title,
  type: e.type,
  description: e.description || '',
  duration_minutes: e.duration_minutes || 0,
  start_at: e.start_at,
  deadline: e.deadline,
  question_count: e.questions.length,
  course_ids: e.course_ids,
  module_id: e.module_id,
  audience: e.audience,
  share_url: share(e),
  window: windowOf(e),
  attempt: attemptOut(db, student && db.attempts.find((a) => a.exam_id === e._id && a.student_id === student._id)) || null,
})
const examOut = (db, e) => {
  e.course_ids.forEach((id) => ensureTree(db, id))
  return {
    ...e,
    share_url: share(e),
    course_ids: e.course_ids.map((id) => brief(byId(db.courses, id))).filter(Boolean),
    module_id: (e.module_id && byId(db.modules, e.module_id)) || null,
    student_ids: (e.student_ids || []).map((id) => byId(db.students, id)).filter(Boolean),
    questions: questionsOf(db, e),
  }
}
const plainQuestion = (q) => ({ id: q._id, format: q.format || '', title: q.title, description: q.description || '', a: q.a, b: q.b, c: q.c, d: q.d, mark: Number(q.mark ?? 1), negative_mark: Number(q.negative_mark || 0), multiple: q.right_ans.length > 1 })
const answered = (q, picked) => ({ picked, correct: isRight(picked, q.right_ans), right_ans: q.right_ans, explanation: q.explanation || '', ai_explanation: q.ai_explanation || '', can_explain: !!q.ai_explanation })
const canTake = (db, e, student) => e.audience === 'everyone' || (e.student_ids?.length ? e.student_ids.includes(student._id) : e.course_ids.some((id) => owns(db, student, id)))
const examFor = (db, body, student) => {
  const e = body.exam_id ? byId(db.exams, body.exam_id) : db.exams.find((x) => x.code === String(body.code || '').toUpperCase())
  if (!e || e.status !== 'published') fail('Exam not found', 404)
  if (!canTake(db, e, student)) fail("This exam isn't assigned to you", 403)
  return e
}
const attemptFor = (db, body, student) => db.attempts.find((x) => x._id === body.attempt_id && x.student_id === student._id) || fail('Attempt not found', 404)
const result = (db, e, student) => {
  const a = db.attempts.find((x) => x.exam_id === e._id && x.student_id === student._id)
  const base = { exam: { ...examCard(db, e, student), review_after: e.review_after }, attempt: attemptOut(db, a) || null, review: null, leaderboard: null }
  if (a?.status !== 'submitted') return base
  const open = e.type === 'stopwatch' || e.review_after !== 'deadline' || windowOf(e) === 'closed'
  const table = standings(db, e)
  return {
    ...base,
    review: open ? questionsOf(db, e).map((q) => ({ ...plainQuestion(q), ...answered(q, a.answers[q._id] || []), result: outcome(a.answers[q._id], q.right_ans) })) : null,
    review_opens_at: open ? null : e.deadline,
    leaderboard: e.show_leaderboard
      ? {
          my_rank: table.findIndex((t) => t.student_id === student._id) + 1,
          total: table.length,
          top: table.slice(0, 10).map((t) => ({ rank: t.rank, name: byId(db.students, t.student_id)?.name || 'Student', score: t.score, elapsed_ms: t.elapsed_ms, me: t.student_id === student._id })),
        }
      : null,
  }
}
const log = (db, exam_id, action, details = {}) => db.audit.unshift({ _id: newId(), exam_id, action, admin_email: db.admins[0].email, details, createdAt: nowIso() })

// The question bank: the sample questions, numbered and grouped by subject and chapter.
const bank = (db) => db.questions.filter((q) => !q.own).map((q, i) => ({ ...q, bank_id: i + 1 }))
const bankOut = (q, e) => ({ id: q.bank_id, html: q.title, format: 'html', explanation: q.explanation, in_exam: !!e?.questions.includes(q._id), options: ['a', 'b', 'c', 'd'].filter((l) => q[l]).map((l) => ({ html: q[l], answer: q.right_ans.includes(l) })) })
const groups = (list, key) => [...new Set(list.map((q) => q[key]))]
const examBody = (db, body) => {
  const e = without(body, 'id', 'student_emails')
  if (body.student_emails) e.student_ids = body.student_emails.map((m) => db.students.find((s) => s.email === m.toLowerCase())?._id).filter(Boolean)
  return e
}

/* ---------- requests ---------- */

const ROUTES = {
  // Public
  'GET /course/get': ({ db, params: p }) =>
    db.courses
      .filter((c) => (!p.short_id || c.short_id === p.short_id) && (!p._id || c._id === p._id) && (!p.type || c.type === p.type) && (!p.filter || has(c.title, p.filter)))
      .map((c) => fullCourse(db, c)),
  'GET /course/get_all_filter': ({ db }) => {
    const shown = db.courses.filter((c) => !c.hide)
    return ok(JSON.stringify([...new Set(shown.flatMap((c) => c.filter || []))].map((f) => ({ _id: f, count: shown.filter((c) => c.filter?.includes(f)).length }))))
  },
  'GET /static/get': ({ db }) => db.site,
  'GET /static/admin_get': ({ db }) => ok(db.site),
  'GET /report/get': ({ db }) => ok({ students: db.students.length, courses: db.courses.length }),
  'GET /full_course/get_full_course_tree': ({ db, params: p, student, admin }) => {
    const course = p.course_id ? need(db.courses, p.course_id, 'Course') : db.courses.find((c) => c.short_id === p.short_id) || fail('No course found', 404)
    const demo = String(p.demo) === 'true'
    const all = !!p.all_modules && !!admin
    const have_full_access = demo || !!admin || owns(db, student, course._id)
    const tree = treeOf(db, course._id, have_full_access, all)
    if (all) return { have_full_access, module: tree }
    return demo ? { module: tree.filter((m) => m.is_demo) } : { have_full_access, module: tree.filter((m) => !m.is_demo) }
  },
  'GET /lecture/get': ({ db, params: p }) => db.contents.filter((c) => c.content_type === 'lecture' && (!p._id || c._id === p._id)),

  // Student account: any email and password work.
  'POST /student/signin': ({ db, body }) => {
    const email = String(body.email || '').trim().toLowerCase()
    return { 'precise-mentorship': `demo-student:${(db.students.find((x) => x.email === email) || db.students[0])._id}` }
  },
  'POST /student/signup': ({ db, body }) => ({ 'precise-mentorship': `demo-student:${newStudent(db, body)._id}` }),
  'POST /student/google': ({ db }) => ({ 'precise-mentorship': `demo-student:${db.students[0]._id}` }),
  'POST /student/facebook': ({ db }) => ({ 'precise-mentorship': `demo-student:${db.students[0]._id}` }),
  'POST /student/tokenize_signin': ({ db }) => ({ 'precise-mentorship': `demo-student:${db.students[0]._id}` }),
  'GET /student/profile': ({ me }) => ok(me()),
  'PUT /student/edit_profile': ({ db, body, student, admin }) => {
    const s = (body.id && admin && byId(db.students, body.id)) || student || fail('Please log in', 401)
    return ok(Object.assign(s, without(body, 'id', '_id', 'password', 'old_password', 'new_password', 'enrolled_courses'), { updatedAt: nowIso() }))
  },
  'GET /student/get-new-otp': () => ok({}),
  'PUT /student/verify-account': ({ me }) => {
    me().verified = true
    return ok({})
  },
  'PUT /student/forgot-pass-get-otp': () => ok({}),
  'PUT /student/set-pass-forget-pass': () => ok({}),
  'PUT /admin/forgot-pass-get-otp': () => ok({}),
  'PUT /admin/set-pass-forget-pass': () => ok({}),
  'GET /student/get_my_courses': ({ db, me }) => ok({ ...me(), enrolled_courses: me().enrolled_courses.map((id) => byId(db.courses, id)).filter(Boolean).map((c) => fullCourse(db, c)) }),
  'GET /student/purchased_the_course': ({ db, params: p, student }) => ok({ purchased_course: owns(db, student, p.course_id || p._id || p.id) }),

  // Orders and payment (nothing is really paid)
  'POST /payment/preview': ({ db, body, student }) => price(db, body, student).preview,
  'POST /payment/create': ({ db, body, student }) => {
    const bill = price(db, body, student)
    const email = String(body.email || '').trim().toLowerCase()
    const buyer = student || db.students.find((s) => s.email === email) || newStudent(db, body)
    addOrder(db, buyer, bill, body, 'confirmed')
    return { ...(student ? {} : { login_token: `demo-student:${buyer._id}` }), bkashURL: `/payment/successful?course_id=${bill.course._id}` }
  },
  'GET /payment/locked': ({ db }) => db.discounts,
  'POST /payment/generate_discount_locking_link': () => ({ short_id: 'demo-discount' }),
  'POST /order/create': ({ db, body, me }) => {
    addOrder(db, me(), price(db, body, me()), body, 'pending')
    return ok({})
  },
  'GET /order/get_by_student': ({ db, me }) => ok(paged(db.orders.filter((o) => o.student_id === me()._id).sort(newest).map((o) => orderOut(db, o)), 1, 100)),
  'PUT /order/edit_by_student': ({ db, body, me }) => ok(Object.assign(db.orders.find((x) => x._id === body.id && x.student_id === me()._id) || fail('Order not found', 404), without(body, 'id'))),

  // Quizzes inside a course
  'GET /quiz_attempt/get': ({ db, params: p, me }) => ok(db.quizAttempts.filter((a) => a.quiz_id === p.quiz_id && a.student_id === me()._id && a.submitted).pop() || null),
  'POST /quiz_attempt/create': ({ db, body, me }) => {
    const quiz = need(db.contents, body.quiz_id, 'Quiz')
    const questions = quiz.questions.map((id) => byId(db.questions, id)).filter(Boolean)
    const a = { _id: newId(), quiz_id: quiz._id, student_id: me()._id, submitted: false, submitted_ans: {}, total_score: 0, duration: quiz.duration, questions }
    db.quizAttempts.push(a)
    return ok({ ...a, questions: questions.map((q) => without(q, 'right_ans', 'explanation', 'ai_explanation')) })
  },
  'PUT /quiz_attempt/edit': ({ db, body }) => {
    const a = need(db.quizAttempts, body.quiz_attempt_id, 'Attempt')
    a.submitted_ans = body.selected_ans || {}
    a.submitted = !!body.submitted
    const points = { correct: (q) => Number(q.mark), wrong: (q) => -Number(q.negative_mark), skipped: () => 0 }
    a.total_score = a.questions.reduce((s, q) => s + points[outcome(a.submitted_ans[q._id], q.right_ans)](q), 0)
    return ok(a)
  },

  // Student exams
  'GET /student_exam/preview': ({ db, params: p }) => ok({ exam: without(examCard(db, db.exams.find((x) => x.code === String(p.code).toUpperCase() && x.status === 'published') || fail('Exam not found', 404)), 'attempt') }),
  'POST /student_exam/list': ({ db, me }) => ok({ server_now: nowIso(), exams: db.exams.filter((e) => e.status === 'published' && canTake(db, e, me())).map((e) => examCard(db, e, me())) }),
  'POST /student_exam/get': ({ db, body, me }) => {
    const e = examFor(db, body, me())
    return ok({ server_now: nowIso(), exam: { ...examCard(db, e, me()), instructions: e.instructions || '', total_marks: marksOf(questionsOf(db, e)), review_after: e.review_after, show_leaderboard: e.show_leaderboard } })
  },
  'POST /student_exam/start': ({ db, body, me }) => {
    const e = examFor(db, body, me())
    let a = db.attempts.find((x) => x.exam_id === e._id && x.student_id === me()._id)
    if (a?.status === 'submitted') return ok({ finished: true, attempt: attemptOut(db, a) })
    if (!a) {
      if (windowOf(e) !== 'open') fail(windowOf(e) === 'closed' ? 'This exam is closed' : "This exam hasn't started yet")
      if (!e.questions.length) fail('This exam has no questions yet')
      a = { _id: newId(), exam_id: e._id, student_id: me()._id, status: 'in_progress', answers: {}, started_at: nowIso(), ends_at: e.type === 'mock' ? new Date(Date.now() + e.duration_minutes * 60000).toISOString() : null, submitted_at: null, elapsed_ms: 0, auto_submitted: false }
      db.attempts.push(a)
    }
    const list = questionsOf(db, e)
    const done = {}
    if (e.type === 'stopwatch') list.forEach((q) => a.answers[q._id] && (done[q._id] = answered(q, a.answers[q._id])))
    return ok({ finished: false, server_now: nowIso(), exam: { id: e._id, title: e.title, type: e.type, duration_minutes: e.duration_minutes }, attempt: { ...attemptOut(db, a), answers: a.answers }, questions: list.map(plainQuestion), answered: done })
  },
  'POST /student_exam/save': ({ db, body, me }) => {
    const a = attemptFor(db, body, me())
    if (a.status !== 'in_progress') return ok({ saved: false, finished: true, attempt: attemptOut(db, a) })
    a.answers = body.answers || {}
    return ok({ saved: true, finished: false })
  },
  'POST /student_exam/answer': ({ db, body, me }) => {
    const a = attemptFor(db, body, me())
    const q = need(db.questions, body.question_id, 'Question')
    if (!a.answers[q._id]) a.answers[q._id] = body.picked || []
    a.elapsed_ms = body.elapsed_ms || 0
    return ok(answered(q, a.answers[q._id]))
  },
  'POST /student_exam/submit': ({ db, body, me }) => {
    const a = attemptFor(db, body, me())
    const e = byId(db.exams, a.exam_id)
    if (a.status === 'in_progress') {
      if (e.type === 'mock' && body.answers) a.answers = body.answers
      Object.assign(a, { status: 'submitted', submitted_at: nowIso(), elapsed_ms: e.type === 'stopwatch' ? body.elapsed_ms || a.elapsed_ms : Date.now() - new Date(a.started_at) })
    }
    return ok(result(db, e, me()))
  },
  'POST /student_exam/result': ({ db, body, me }) => ok(result(db, need(db.exams, body.exam_id, 'Exam'), me())),
  'POST /student_exam/history': ({ db, me }) =>
    ok({
      attempts: db.attempts
        .filter((a) => a.student_id === me()._id && a.status === 'submitted' && byId(db.exams, a.exam_id))
        .map((a) => ({ ...attemptOut(db, a), exam: { id: a.exam_id, title: byId(db.exams, a.exam_id).title, type: byId(db.exams, a.exam_id).type } })),
    }),
  'POST /student_exam/explain': ({ db, body }) => ok({ ai_explanation: need(db.questions, body.question_id, 'Question').ai_explanation || 'Sample AI explanation.' }),

  // My Earnings
  'GET /earning/my_earnings': ({ db, params: p, me }) => {
    const list = db.earnings.filter((e) => e.student_id === me()._id && inRange(e.createdAt, p)).sort(newest)
    const t = totals(db, me()._id)
    return ok({ ...paged(list, p.page), life_time_income: t.income, total_paid_earnings: t.paid, total_unpaid_earnings: t.left, total_earning_within_time_range: list.reduce((s, e) => s + e.amount, 0) })
  },
  'GET /earning/my-ranking': ({ db }) => ok(ranking(db)),
  'GET /earning/my_withdrawals': ({ db, params: p, me }) => ok(paged(db.withdrawals.filter((w) => w.student_id === me()._id && inRange(w.createdAt, p)).sort(newest), p.page)),
  'POST /earning/request-payment': ({ db, body, me }) => {
    if (db.withdrawals.some((w) => w.student_id === me()._id && !w.paid)) fail('You already have a payment request waiting')
    db.withdrawals.push({ _id: newId(), student_id: me()._id, amount: Number(body.amount) || totals(db, me()._id).left, bkash_number: body.bkash_number || '', paid: false, createdAt: nowIso(), updatedAt: nowIso() })
    return ok({})
  },
  'GET /team/get': ({ db, params: p }) => {
    const who = (list, id) => {
      const x = byId(list, id)
      return x ? { _id: id, name: x.name, email: x.email } : null
    }
    return ok(
      db.teams
        .filter((t) => (!p.id || t._id === p.id) && (!p.filter || has(t.name, p.filter)))
        .map((t) => ({ ...t, members: t.members.map((m) => ({ ...m, user_id: who(db.students, m.user_id) })), teams: t.teams.map((m) => ({ ...m, team_id: who(db.teams, m.team_id) })) }))
    )
  },
  'GET /team/my_teams': ({ db, params: p }) => ok(paged(db.teams.filter((t) => !p.filter || has(t.name, p.filter)).map((t) => ({ ...t, created_by: { _id: t.created_by, name: byId(db.students, t.created_by)?.name } })), p.page)),
  'POST /team/create': ({ db, body, me }) => {
    db.teams.unshift({ teams: [], members: [], ...without(body, 'id'), _id: newId(), created_by: me()._id, createdAt: nowIso() })
    return ok(db.teams[0])
  },
  'PUT /team/edit': ({ db, body }) => ok(Object.assign(need(db.teams, body.id || body.team_id, 'Contest'), without(body, 'id', 'team_id'))),
  'GET /team/team_details': ({ db, params: p }) => {
    const team = need(db.teams, p.team_id, 'Contest')
    const day = Number(p.day) || 1
    const people = team.teams.length ? team.teams.map((t) => ({ name: byId(db.teams, t.team_id)?.name, target: Number(t.target) })) : team.members.map((m) => ({ name: byId(db.students, m.user_id)?.name, target: Number(m.target) }))
    const rows = people
      .map((r, i) => {
        const totalEarnings = Math.round((r.target * day * (18 - (i % 6) * 2)) / 100)
        return { ...r, _id: String(i), totalEarnings, success_ratio: Number(((totalEarnings / r.target) * 100).toFixed(2)) }
      })
      .sort((a, b) => b.success_ratio - a.success_ratio)
    const sum = (k) => rows.reduce((s, r) => s + r[k], 0)
    const required = Number(((100 / 7) * day).toFixed(2))
    return ok({ required_success_today: required, done_success_today: sum('target') ? Number(((sum('totalEarnings') / sum('target')) * 100).toFixed(2)) : 0, team_ranking: rows, success_matched_ranking: rows.filter((r) => r.success_ratio >= required) })
  },
  'GET /student/get_for_team': ({ db, params: p }) => ok(db.students.filter((s) => s.affiliation_code && (!p.filter || has(s.name + s.email, p.filter))).map((s) => ({ _id: s._id, name: s.name, email: s.email }))),
  'GET /course/get_promotional_link': () => ok({ promotional_content_link: '' }),

  // Admin: any email and password work.
  'POST /admin/login': ({ db }) => ({ 'precise-mentorship': { token: `demo-admin:${db.admins[0]._id}`, admin: db.admins[0] } }),
  'GET /admin/profile': ({ admin }) => ok(admin || fail('Please log in', 401)),
  'GET /admin/get': ({ db, params: p }) => ok(paged(db.admins, p.page)),
  'POST /admin/create': ({ db, body }) => {
    db.admins.push({ ...without(body, 'password'), _id: newId() })
    return ok({})
  },
  'PUT /admin/edit': ({ db, body, admin }) => ok(Object.assign(byId(db.admins, body.id) || admin || fail('Please log in', 401), without(body, 'id', 'password'))),
  'DELETE /admin/delete': ({ db, params: p }) => {
    if (db.admins.length > 1) remove(db, 'admins', p.id || p._id)
    return ok({})
  },
  'GET /admin_dashboard/stats': ({ db, params: p }) => {
    const days = Number(p.days) || 7
    const within = (iso, from, to) => Date.now() - new Date(iso) >= from * DAY && Date.now() - new Date(iso) < to * DAY
    const now = db.orders.filter((o) => within(o.createdAt, -1, days))
    const before = db.orders.filter((o) => within(o.createdAt, days, days * 2))
    const count = (list, s) => list.filter((o) => o.status === s).length
    const money = (list) => list.filter((o) => o.status === 'confirmed').reduce((s, o) => s + o.payable_amount, 0)
    const change = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null)
    const top = {}
    now
      .filter((o) => o.status === 'confirmed')
      .forEach((o) => {
        const t = (top[o.course_id] = top[o.course_id] || { _id: o.course_id, title: o.details.course.title, orders: 0, count: 0, amount: 0 })
        t.orders++
        t.count++
        t.amount += o.payable_amount
      })
    const waiting = db.withdrawals.filter((w) => !w.paid)
    return ok({
      revenue: { value: money(now), change: change(money(now), money(before)) },
      orders: { value: now.length, change: change(now.length, before.length), confirmed: count(now, 'confirmed'), pending: count(now, 'pending'), rejected: count(now, 'rejected') },
      students: { value: db.students.filter((s) => within(s.createdAt, -1, days)).length, change: null },
      exam_results: { value: db.attempts.filter((a) => a.status === 'submitted' && within(a.submitted_at, -1, days)).length, change: null, published_exams: db.exams.filter((e) => e.status === 'published').length },
      chart: Array.from({ length: 14 }, (_, i) => {
        const date = new Date(Date.now() - (13 - i) * DAY).toISOString().slice(0, 10)
        const list = db.orders.filter((o) => o.createdAt.slice(0, 10) === date)
        return { date, confirmed: count(list, 'confirmed'), pending: count(list, 'pending') }
      }),
      top_courses: Object.values(top).sort((a, b) => b.amount - a.amount).slice(0, 5),
      attention: { pending_orders: count(db.orders, 'pending'), payment_requests: waiting.length, payment_requests_amount: waiting.reduce((s, w) => s + w.amount, 0), unplaced_exams: db.exams.filter((e) => e.audience !== 'everyone' && !e.course_ids.length).length },
      glance: { courses: db.courses.length, exams: db.exams.filter((e) => e.status !== 'archived').length, promotions: db.promotions.length, addons: db.addons.filter((a) => a.status === 'active').length },
    })
  },
  'GET /order/get_by_admin': ({ db, params: p }) =>
    ok(
      paged(
        db.orders
          .map((o) => orderOut(db, o))
          .filter((o) => (!p.status || o.status === p.status) && (!p.course_id || o.course_id?._id === p.course_id) && (!p.filter || has([o.student_id.name, o.student_id.email, o.student_id.phone, o.bkash_transaction_id, o.short_id].join(' '), p.filter)))
          .sort(newest),
        p.page
      )
    ),
  'PUT /order/edit_by_admin': ({ db, body }) => {
    const o = Object.assign(need(db.orders, body.id, 'Order'), without(body, 'id'), { updatedAt: nowIso() })
    const s = byId(db.students, o.student_id)
    if (s) (o.status === 'confirmed' ? enrol : drop)(s, o.course_id)
    return ok(orderOut(db, o))
  },
  'PUT /order/item_delivered': ({ db, body }) => {
    const item = need(db.orders, body.id, 'Order').details.items.find((i) => i.addon_id === body.addon_id) || fail('Add-on not found', 404)
    item.delivered = body.delivered
    return ok({})
  },
  'POST /course/create': ({ db, body }) => {
    const c = { type: 'course', course_ids: [], ...courseBody(body), _id: newId() }
    if (!c.short_id) c.short_id = c._id.slice(0, 6)
    if (db.courses.some((x) => x.short_id === c.short_id)) fail('This short id is already in use')
    db.courses.unshift(c)
    return ok(c)
  },
  'PUT /course/edit': ({ db, body }) => ok(Object.assign(need(db.courses, body.id || body._id, 'Course'), courseBody(body))),
  'DELETE /course/delete': ({ db, params: p }) => {
    remove(db, 'courses', p._id)
    return ok({})
  },
  'GET /course/duplicate': ({ db, params: p }) => {
    const _id = newId()
    const c = need(db.courses, p._id || p.id || p.course_id, 'Course')
    db.courses.unshift({ ...c, _id, short_id: _id.slice(0, 6), title: `${c.title} (copy)`, hide: true })
    return ok(db.courses[0])
  },
  'GET /module/get': ({ db, params: p }) => {
    if (p.course_id) ensureTree(db, p.course_id)
    return ok(db.modules.filter((m) => !p.course_id || m.course_id === p.course_id))
  },
  'POST /module/create': ({ db, body }) => {
    const m = { parent_module_id: null, is_demo: false, ...without(body, 'id', '_id'), serial: Number(body.serial) || 0, _id: newId(), __v: 0 }
    db.modules.push(m)
    return ok(m)
  },
  'PUT /module/edit': ({ db, body }) => ok(Object.assign(need(db.modules, body.id, 'Module'), without(body, 'id', 'subs', 'contents', 'ancestors'), { serial: Number(body.serial) || 0 })),
  'DELETE /module/delete': ({ db, params: p }) => {
    const gone = [p._id]
    for (const id of gone) db.modules.filter((m) => m.parent_module_id === id).forEach((m) => gone.push(m._id))
    db.modules = db.modules.filter((m) => !gone.includes(m._id))
    db.contents = db.contents.filter((c) => !gone.includes(c.module_id))
    return ok({})
  },
  'GET /content/get': ({ db, params: p }) => ok(db.contents.filter((c) => !p.module_id || c.module_id === p.module_id)),
  'POST /content/create': ({ db, body }) => {
    const c = { public_to_access: false, ...without(body, 'id', '_id', 'type'), serial: Number(body.serial) || 0, content_type: body.type || 'lecture', _id: newId(), __v: 0 }
    db.contents.push(c)
    return ok(c)
  },
  'PUT /content/edit': ({ db, body }) => {
    const c = Object.assign(need(db.contents, body.id, 'Content'), without(body, 'id', 'type'), { serial: Number(body.serial) || 0 })
    return ok(c.questions ? { ...c, questions: c.questions.map((id) => byId(db.questions, id)).filter(Boolean) } : c)
  },
  'DELETE /content/delete': ({ db, params: p }) => {
    remove(db, 'contents', p._id || p.id)
    return ok({})
  },
  'GET /question/get': ({ db, params: p }) => ok(paged(db.questions.filter((q) => !p.filter || has(q.title, p.filter)), p.page, 50)),
  'POST /question/create': ({ db, body }) => {
    const q = { mark: 1, negative_mark: 0.25, ...without(body, 'id', '_id'), right_ans: [].concat(body.right_ans || []), own: true, _id: newId() }
    db.questions.push(q)
    return ok(q)
  },
  'PUT /question/edit': ({ db, body }) => ok(Object.assign(need(db.questions, body.id, 'Question'), without(body, 'id'), body.right_ans ? { right_ans: [].concat(body.right_ans) } : {})),
  'DELETE /question/delete': ({ db, params: p }) => {
    remove(db, 'questions', p._id)
    return ok({})
  },
  'POST /file/upload': async ({ body }) => {
    const files = typeof FormData !== 'undefined' && body instanceof FormData ? [...body.values()].filter((v) => v instanceof Blob) : []
    const read = (file) =>
      new Promise((done) => {
        const r = new FileReader()
        r.onload = () => done(r.result)
        r.readAsDataURL(file)
      })
    return { success: 'yes', photo: await Promise.all(files.map(async (f) => ({ path: await read(f) }))) }
  },
  'PUT /static/edit': ({ db, body }) => {
    Object.assign(db.site, body)
    for (const k of ['testimonial', 'announcement']) (db.site[k] || []).forEach((x) => (x._id = x._id || newId()))
    return ok(db.site)
  },
  'GET /addon/get': ({ db }) => db.addons.map((a) => ({ ...a, course_id: brief(byId(db.courses, a.course_id)) || null })),
  'POST /addon/create': ({ db, body }) => {
    const a = { status: 'active', sort_order: 0, course_id: null, ...without(body, 'id'), price: Number(body.price) || 0, _id: newId() }
    db.addons.push(a)
    return a
  },
  'PUT /addon/edit': ({ db, body }) => Object.assign(need(db.addons, body.id || body._id, 'Add-on'), without(body, 'id', '_id')),
  'DELETE /addon/delete': ({ db, params: p }) => {
    remove(db, 'addons', p.id)
    return {}
  },
  'GET /promotion/get': ({ db, params: p }) => {
    const want = [].concat(p.course_ids || []).flatMap((x) => String(x).split(',')).filter(Boolean)
    return { success: 'yes', ...paged(db.promotions.filter((x) => (!p.filter || has(x.name + x.promo_code, p.filter)) && (!want.length || want.some((id) => x.courses.includes(id)))), p.page) }
  },
  'POST /promotion/create': ({ db, body }) => {
    db.promotions.unshift({ ...without(body, 'id'), _id: newId() })
    return db.promotions[0]
  },
  'PUT /promotion/edit': ({ db, body }) => Object.assign(need(db.promotions, body.id, 'Promotion'), without(body, 'id')),
  'GET /student/get': ({ db, params: p }) => ok(paged(db.students.filter((s) => !p.filter || has(s.name + s.email + s.phone, p.filter)).map((s) => studentOut(db, s)), p.page)),
  'DELETE /student/delete': ({ db, params: p }) => {
    remove(db, 'students', p.id || p._id)
    return ok({})
  },
  'GET /student/bulk_remove_from_a_course': ({ db, params: p, save: keep }) => {
    db.students.forEach((s) => drop(s, p.course_id))
    keep()
    return ok({})
  },
  'PUT /student/assign_course_to_student': ({ db, body }) => {
    enrol(need(db.students, body.student_id, 'Student'), body.course_id)
    return ok({})
  },
  'PUT /student/revoke_course_from_student': ({ db, body }) => {
    drop(need(db.students, body.student_id, 'Student'), body.course_id)
    return ok({})
  },
  'POST /student/assign_course_by_email': ({ db, body }) => {
    db.students.filter((s) => body.emails.includes(s.email)).forEach((s) => enrol(s, body.course_id))
    return ok({})
  },
  'POST /student/revoke_course_by_email': ({ db, body }) => {
    db.students.filter((s) => body.emails.includes(s.email)).forEach((s) => drop(s, body.course_id))
    return ok({})
  },
  'PUT /student/remove_fingerprint_token': () => ok({}),
  'POST /student/save_free_student': () => ok({}),
  'PUT /student/approve_affiliate': ({ db, body }) => {
    const s = need(db.students, body.id || body.student_id || body._id, 'Student')
    s.affiliation_code = s.affiliation_code || `${db.site.affiliation_code_base}${db.site.affiliation_code_starts_from++}`
    s.show_earnings = true
    return ok(s)
  },
  'PUT /student/modify_student': ({ db, body }) => ok(Object.assign(need(db.students, body.id, 'Student'), without(body, 'id'))),
  'GET /earning/admin/get-payment-requests': ({ db, params: p }) => ok(paged(db.withdrawals.filter((w) => !w.paid).sort(newest).map((w) => ({ ...w, student_id: byId(db.students, w.student_id) || {}, payment_requested: 'yes', disbursement_request: 'no' })), p.page)),
  'PUT /earning/admin/pay': ({ db, body }) => {
    const w = byId(db.withdrawals, body.id || body._id || body.payment_id) || db.withdrawals.find((x) => !x.paid && x.student_id === body.student_id) || fail('Request not found', 404)
    Object.assign(w, { paid: true, updatedAt: nowIso() })
    return ok({})
  },
  'GET /earning/admin/get-affiliate-earning-list': ({ db, params: p }) => ok(paged(ranking(db).filter((r) => !p.filter || has(r.name + r.email, p.filter)), p.page)),
  'GET /earning/admin/get-affiliate-balance-list': ({ db, params: p }) => ok(paged(ranking(db).filter((r) => !p.filter || has(r.name + r.email, p.filter)), p.page)),
  'POST /earning/admin/add_affiliate_earning': ({ db, body }) => {
    db.earnings.unshift({ _id: newId(), student_id: body.student_id || body.id, code_user: { name: 'Added by admin', facebook_link: '' }, promo_code: '', course_id: { title: 'Manual earning' }, amount: Number(body.amount) || 0, createdAt: nowIso(), updatedAt: nowIso() })
    return ok({})
  },

  // Admin: exams
  'GET /exam/get': ({ db, params: p }) => {
    if (p.id) return ok(examOut(db, need(db.exams, p.id, 'Exam')))
    return ok(
      db.exams
        .filter((e) => (p.status ? e.status === p.status : e.status !== 'archived') && (!p.search || has(e.title, p.search)))
        .map((e) => {
          const list = db.attempts.filter((a) => a.exam_id === e._id)
          const done = list.filter((a) => a.status === 'submitted').length
          return { ...examOut(db, e), questions: undefined, student_ids: undefined, question_count: e.questions.length, student_count: (e.student_ids || []).length, attempts: { submitted: done, in_progress: list.length - done } }
        })
    )
  },
  'POST /exam/create': ({ db, body }) => {
    const e = { description: '', instructions: '', duration_minutes: 0, start_at: null, deadline: null, questions: [], course_ids: [], module_id: null, audience: 'assigned', student_ids: [], shuffle_questions: false, review_after: 'submit', show_leaderboard: true, exambatch: null, ...examBody(db, body), status: 'draft', _id: newId(), code: newId().slice(0, 6).toUpperCase(), createdAt: nowIso(), updatedAt: nowIso() }
    db.exams.unshift(e)
    log(db, e._id, 'create')
    return ok({ exam: examOut(db, e), not_found_emails: [] })
  },
  'PUT /exam/edit': ({ db, body }) => {
    const e = Object.assign(need(db.exams, body.id, 'Exam'), examBody(db, body), { updatedAt: nowIso() })
    log(db, e._id, 'update', { fields: Object.keys(without(body, 'id')) })
    return ok({ exam: examOut(db, e), not_found_emails: (body.student_emails || []).filter((m) => !db.students.some((s) => s.email === m.toLowerCase())) })
  },
  'PUT /exam/status': ({ db, body }) => {
    const e = need(db.exams, body.id, 'Exam')
    if (body.status === 'published' && !e.questions.length) fail('Add at least one question first')
    e.status = body.status
    if (e.status === 'published') e.published_at = nowIso()
    log(db, e._id, { published: 'publish', draft: 'unpublish', archived: 'archive' }[e.status] || 'update')
    return ok({ exam: examOut(db, e) })
  },
  'POST /exam/duplicate': ({ db, body }) => {
    const e = need(db.exams, body.id, 'Exam')
    db.exams.unshift({ ...e, _id: newId(), code: newId().slice(0, 6).toUpperCase(), title: `${e.title} (copy)`, status: 'draft', createdAt: nowIso(), updatedAt: nowIso() })
    return ok({ exam: examOut(db, db.exams[0]), _id: db.exams[0]._id })
  },
  'DELETE /exam/delete': ({ db, params: p }) => {
    db.attempts = db.attempts.filter((a) => a.exam_id !== p.id)
    remove(db, 'exams', p.id)
    return ok({})
  },
  'POST /exam/import_questions': ({ db, body }) => {
    const e = need(db.exams, body.id, 'Exam')
    const list = (body.rows || []).map((r) => ({
      ...{ subject: '', chapter: '', topic: '', description: '', explanation: '', format: '', c: '', d: '' },
      ...without(r, 'answer'),
      mark: Number(r.mark ?? 1),
      negative_mark: Number(r.negative_mark ?? 0.25),
      right_ans: [].concat(r.right_ans || String(r.answer || 'a').toLowerCase().split(/[,\s]+/)).filter(Boolean),
      ai_explanation: '',
      own: true,
      _id: newId(),
    }))
    db.questions.push(...list)
    e.questions.push(...list.map((q) => q._id))
    log(db, e._id, 'import_questions', { count: list.length })
    return ok({ imported: list.length })
  },
  'GET /exam/results': ({ db, params: p }) => {
    const e = need(db.exams, p.id, 'Exam')
    const done = standings(db, e)
    const going = db.attempts.filter((a) => a.exam_id === e._id && a.status !== 'submitted')
    const avg = done.length ? done.reduce((s, a) => s + a.score, 0) / done.length : 0
    return ok({
      summary: { submitted: done.length, in_progress: going.length, average_score: Math.round(avg * 100) / 100, highest_score: done[0]?.score || 0 },
      attempts: [...done, ...going].map((a) => ({ ...without(a, 'answers'), student_id: without(byId(db.students, a.student_id) || {}, 'enrolled_courses') })),
    })
  },
  'GET /exam/attempt': ({ db, params: p }) => {
    const a = need(db.attempts, p.id, 'Attempt')
    const list = questionsOf(db, byId(db.exams, a.exam_id))
    return ok({ ...a, ...grade(db, a), student_id: byId(db.students, a.student_id), questions: list.map((q) => ({ ...q, picked: a.answers[q._id] || [], result: outcome(a.answers[q._id], q.right_ans) })) })
  },
  'PUT /exam/reset_attempt': ({ db, body }) => {
    remove(db, 'attempts', body.attempt_id)
    return ok({})
  },
  'POST /exam/regrade': ({ db, body }) => ok({ attempts: db.attempts.filter((a) => a.exam_id === body.id && a.status === 'submitted').length, changed: 0 }),
  'GET /exam/audit': ({ db, params: p }) => ok(db.audit.filter((a) => a.exam_id === p.id)),
  'GET /exam/bank/catalog': ({ db }) => {
    const list = bank(db)
    const total = (s) => list.filter((q) => q.subject === s).length
    return ok({ subjects: groups(list, 'subject').map((s) => ({ key: s, title: s, total: total(s), papers: [{ id: `p:${s}`, title: `${s} 1st paper`, total: total(s) }] })) })
  },
  'GET /exam/bank/syllabus': ({ db, params: p }) => {
    const list = bank(db).filter((q) => `p:${q.subject}` === p.paper_id)
    return ok({ chapters: groups(list, 'chapter').map((c) => ({ id: `c:${c}`, title: c, type: 'chapter', total: list.filter((q) => q.chapter === c).length, children: [] })) })
  },
  'GET /exam/bank/questions': ({ db, params: p }) => {
    const list = bank(db).filter((q) => (!p.tag_id || [`p:${q.subject}`, `c:${q.chapter}`].includes(p.tag_id)) && (!p.search || has(q.title, p.search)))
    const from = Number(p.offset) || 0
    return ok({ total: list.length, questions: list.slice(from, from + (Number(p.limit) || 20)).map((q) => bankOut(q, byId(db.exams, p.exam_id))) })
  },
  'POST /exam/bank/add': ({ db, body }) => {
    const e = need(db.exams, body.id, 'Exam')
    const picked = bank(db).filter((q) => (body.bank_ids || []).map(Number).includes(q.bank_id))
    const fresh = picked.filter((q) => !e.questions.includes(q._id))
    e.questions.push(...fresh.map((q) => q._id))
    log(db, e._id, 'add_bank_questions', { count: fresh.length })
    return ok({ added: fresh.length, already: picked.length - fresh.length })
  },
  'GET /exam/bank/tags': ({ db, params: p }) => {
    const key = ['subject', 'chapter'].find((k) => has(p.child_type, k))
    return ok({ tags: key ? groups(bank(db), key).map((s) => ({ id: s, title: s })) : [] })
  },
  'POST /exam/bank/generate': ({ db, body }) => {
    const e = byId(db.exams, body.exam_id || body.id)
    const list = bank(db)
    let from = 0
    const rows = (body.rows?.length ? body.rows : [{}]).map((r) => {
      const requested = Number(r.count || r.requested) || 5
      const got = list.slice(from, (from += requested))
      return { requested, found: got.length, available: list.length, got }
    })
    return ok({ rows: rows.map((r) => without(r, 'got')), questions: rows.flatMap((r) => r.got).map((q) => bankOut(q, e)) })
  },
  'GET /exam/bank/org_exams': () => ok({ site: 'https://exam.pmacademy.app', total: 0, exams: [] }),
  'GET /exam/bank/org_batches': () => ok({ organization: { name: 'Demo organization' }, batches: [{ id: 1, name: 'Demo batch', status: 'active', examCount: 2, price: 0 }] }),
  'POST /exam/bank/link_org_exam': () => fail('Not part of the demo'),
  'POST /exam/bank/publish': () => fail('Publishing to exam.pmacademy.app is not part of the demo'),
}

export const handle = async ({ method, path, params, body, token }) => {
  const route = ROUTES[`${method} ${path}`]
  if (!route) return { status: 404, data: { msg: `Not part of the demo: ${method} ${path}` } }
  const db = load()
  const [kind, id] = String(token || '').split(':')
  const student = kind === 'demo-student' ? byId(db.students, id) : undefined
  const admin = kind === 'demo-admin' ? byId(db.admins, id) || db.admins[0] : undefined
  const me = () => student || fail('Please log in', 401)
  const keep = () => save(db)
  const trees = db.trees.length
  try {
    const data = await route({ db, params, body, student, admin, me, save: keep })
    if (method !== 'GET' || path === '/course/duplicate' || db.trees.length !== trees) keep()
    return { data }
  } catch (error) {
    if (!(error instanceof DemoError)) console.error(error)
    return { status: error.status || 500, data: { msg: error.message } }
  }
}
