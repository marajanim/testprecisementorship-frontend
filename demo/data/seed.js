// Made-up sample data. No real students, orders or phone numbers.
import courses from './courses.json'

const DAY = 86400000
const VIDEO = 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' // Big Buck Bunny (Blender Foundation, open movie)

// The same text always gives the same 24-character id.
export const oid = (text) => {
  let out = ''
  for (let round = 0; out.length < 24; round++) {
    let h = 2166136261 ^ round
    for (const ch of String(text) + round) h = Math.imul(h ^ ch.codePointAt(0), 16777619)
    out += (h >>> 0).toString(16).padStart(8, '0')
  }
  return out.slice(0, 24)
}

const NAMES = ['Demo Student', 'Student One', 'Student Two', 'Student Three', 'Student Four', 'Student Five', 'Student Six', 'Student Seven', 'Student Eight', 'Student Nine', 'Student Ten', 'Student Eleven', 'Student Twelve', 'Student Thirteen', 'Student Fourteen']

const Q = (subject, chapter, title, a, b, c, d, right, explanation) => ({ _id: oid('q' + title), subject, chapter, topic: '', identifier_title: chapter, title, description: '', a, b, c, d, right_ans: [right], mark: 1, negative_mark: 0.25, explanation, ai_explanation: explanation, format: '' })

export const QUESTIONS = [
  Q('Physics', 'Vector', 'Which of these is a vector quantity?', 'Mass', 'Time', 'Velocity', 'Temperature', 'c', 'Velocity has both size and direction. The others only have size.'),
  Q('Physics', 'Vector', 'Two forces of 3 N and 4 N act at 90°. What is the resultant?', '1 N', '5 N', '7 N', '12 N', 'b', 'At 90° the resultant is √(3² + 4²) = 5 N.'),
  Q('Physics', 'Dynamics', 'What is the SI unit of force?', 'Joule', 'Watt', 'Pascal', 'Newton', 'd', 'Force = mass × acceleration, so its unit is kg·m/s², called the newton.'),
  Q('Physics', 'Dynamics', 'A 2 kg body accelerates at 3 m/s². What force acts on it?', '1.5 N', '5 N', '6 N', '9 N', 'c', 'F = ma = 2 × 3 = 6 N.'),
  Q('Chemistry', 'Periodic Table', 'What is the atomic number of carbon?', '4', '6', '8', '12', 'b', 'A carbon atom has 6 protons. 12 is its usual mass number.'),
  Q('Chemistry', 'Periodic Table', 'Which element is a noble gas?', 'Neon', 'Nitrogen', 'Oxygen', 'Chlorine', 'a', 'Neon is in group 18 and has a full outer shell.'),
  Q('Chemistry', 'Acids and Bases', 'What is the pH of a neutral solution at 25 °C?', '0', '5', '7', '14', 'c', 'At 25 °C the H⁺ and OH⁻ amounts are equal when the pH is 7.'),
  Q('Math', 'Differentiation', 'What is the derivative of x²?', 'x', '2x', 'x³', '2', 'b', 'd/dx (xⁿ) = n·xⁿ⁻¹, so d/dx (x²) = 2x.'),
  Q('Math', 'Trigonometry', 'What is sin 30°?', '0', '1/2', '√3/2', '1', 'b', 'In a 30-60-90 triangle the side opposite 30° is half the hypotenuse.'),
  Q('Biology', 'Cell', 'Which part of the cell makes most of its energy?', 'Nucleus', 'Ribosome', 'Mitochondria', 'Vacuole', 'c', 'Mitochondria make ATP through respiration.'),
  Q('Biology', 'Cell', 'কোষের কোন অঙ্গাণু প্রোটিন তৈরি করে?', 'রাইবোসোম', 'লাইসোসোম', 'ভ্যাকুওল', 'সেন্ট্রিওল', 'a', 'রাইবোসোম অ্যামিনো অ্যাসিড জুড়ে প্রোটিন তৈরি করে।'),
  Q('English', 'Grammar', 'Choose the correct sentence.', 'He go to school.', 'He goes to school.', 'He going to school.', 'He gone to school.', 'b', 'With he, she or it, the present simple verb takes -s or -es.'),
]

// Modules and lessons of one course; made the first time a course is opened.
export const courseTree = (course_id) => {
  const modules = []
  const contents = []
  const id = (s) => oid(course_id + s)
  const mod = (key, title, serial, extra = {}) => modules.push({ _id: id(key), course_id, title, serial, parent_module_id: null, is_demo: false, __v: 0, ...extra })
  const lesson = (m, n, title) => contents.push({ _id: id(m + 'l' + n), module_id: id(m), serial: n, title, link: VIDEO, description: '<p>Sample class. The real class video is not part of this demo.</p>', content_type: 'lecture', public_to_access: false, time_stamp: [{ _id: id(m + 't' + n), title: 'Start', time: '0:05' }, { _id: id(m + 'u' + n), title: 'Main topic', time: '1:30' }], __v: 0 })
  const notes = (m, n, title) => contents.push({ _id: id(m + 'r' + n), module_id: id(m), serial: n, title, link: [{ _id: id(m + 'k' + n), name: 'Sample lecture sheet', link: '/demo/sample.pdf' }], pdf_links: ['/demo/sample.pdf'], description: '<p>Sample lecture sheet.</p>', content_type: 'resource', public_to_access: false, __v: 0 })
  const quiz = (m, n, title, from) => contents.push({ _id: id(m + 'q' + n), module_id: id(m), serial: n, title, description: 'Sample quiz', duration: 5, questions: QUESTIONS.slice(from, from + 4).map((q) => q._id), content_type: 'quiz', public_to_access: false, __v: 0 })
  mod('demo', 'Free demo class', 0, { is_demo: true })
  lesson('demo', 1, 'Demo class: how the course works')
  mod('a', 'Orientation', 1)
  lesson('a', 1, 'Welcome class')
  notes('a', 2, 'Course routine')
  mod('b', 'Chapter 1', 2)
  mod('b1', 'Basics', 1, { parent_module_id: id('b') })
  lesson('b1', 1, 'Class 1: Basics')
  lesson('b1', 2, 'Class 2: Practice problems')
  notes('b1', 3, 'Lecture sheet')
  mod('b2', 'Quiz', 2, { parent_module_id: id('b') })
  quiz('b2', 1, 'Chapter 1 quiz', 0)
  mod('c', 'Chapter 2', 3)
  lesson('c', 1, 'Class 1: New topic')
  lesson('c', 2, 'Class 2: Admission questions')
  quiz('c', 3, 'Chapter 2 quiz', 4)
  return { modules, contents }
}

export const makeSeed = () => {
  const now = Date.now()
  const at = (days) => new Date(now + days * DAY).toISOString()
  const find = (short) => courses.find((c) => c.short_id === short)
  const mainBundle = find('preadmissionvarsity26bundle')
  const wordpress = find('FreelancingWordPressMentorship')
  const freeCourse = find('varsityspecial')
  const secret = find('HSC_Secret_Suggestion')
  const visible = courses.filter((c) => !c.hide)
  const examCourse = wordpress._id
  const me = oid('student0')

  const students = NAMES.map((name, i) => ({
    _id: oid('student' + i),
    name,
    email: i ? `student${i}@example.com` : 'student@example.com',
    phone: `017000000${String(i).padStart(2, '0')}`,
    verified: i % 5 !== 4,
    enrolled_courses: i ? [visible[i % visible.length]._id] : [mainBundle._id, wordpress._id, freeCourse._id],
    rolls: [],
    affiliation_code: i < 6 ? `DEMO${101 + i}` : null,
    show_earnings: i < 6,
    facebook_link: '',
    createdAt: at(-i * 2),
    updatedAt: at(-i),
  }))

  const addons = [
    { _id: oid('addon1'), title: 'Printed lecture sheets', subtitle: 'Sent to your home', thumbnail: '', price: 350, old_price: 500, details_html: '<p>Sample add-on: a set of printed sheets.</p>', course_id: null, status: 'active', sort_order: 1 },
    { _id: oid('addon2'), title: '1:1 mentor call', subtitle: '30 minutes with a mentor', thumbnail: '', price: 200, old_price: 0, details_html: '<p>Sample add-on: one call with a mentor.</p>', course_id: null, status: 'active', sort_order: 2 },
  ]

  const statuses = ['confirmed', 'pending', 'confirmed', 'confirmed', 'rejected', 'pending', 'confirmed']
  const orders = Array.from({ length: 42 }, (_, i) => {
    const course = visible[(i * 5) % visible.length]
    const status = i < 2 ? 'confirmed' : statuses[i % statuses.length]
    const own = i < 2 ? [mainBundle, wordpress][i] : course
    const withItem = i % 6 === 0
    const total = own.price + (withItem ? addons[0].price : 0)
    return {
      _id: oid('order' + i),
      short_id: String(100200 + i),
      student_id: i < 2 ? me : students[1 + (i % (students.length - 1))]._id,
      course_id: own._id,
      status,
      total_amount: total,
      payable_amount: total,
      payment_provider: ['bkash', 'nagad', 'rocket'][i % 3],
      provider_number: '01700000000',
      phone: '01700000000',
      bkash_transaction_id: `DEMO${String(7000 + i)}`,
      transaction_id: `DEMO${String(7000 + i)}`,
      promo_code: i % 8 === 0 ? 'DEMO10' : '',
      details: { course: { _id: own._id, title: own.title, price: own.price }, addons: [], items: withItem ? [{ addon_id: addons[0]._id, title: addons[0].title, price: addons[0].price, delivered: i % 4 === 0 }] : [] },
      createdAt: at(-i * 0.7),
      updatedAt: at(-i * 0.7),
    }
  })

  const ids = (from, n) => QUESTIONS.slice(from, from + n).map((q) => q._id)
  const exam = (code, title, type, status, questions, extra = {}) => ({ _id: oid('exam' + code), code, title, type, status, description: 'A sample exam with made-up questions.', instructions: 'Each question has one right answer. A wrong answer costs 0.25 marks.', duration_minutes: type === 'mock' ? 10 : 0, start_at: at(-3), deadline: at(365), questions, course_ids: [examCourse], module_id: oid(examCourse + 'b'), audience: 'assigned', student_ids: [], shuffle_questions: false, review_after: 'submit', show_leaderboard: true, exambatch: null, published_at: at(-3), createdAt: at(-4), updatedAt: at(-3), ...extra })
  const exams = [
    exam('DEMO01', 'Physics and Chemistry mock test', 'mock', 'published', ids(0, 8)),
    exam('DEMO02', 'Quick stopwatch challenge', 'stopwatch', 'published', ids(6, 6), { audience: 'everyone', course_ids: [], module_id: null }),
    exam('DEMO03', 'Biology practice (draft)', 'mock', 'draft', ids(9, 2), { course_ids: [], module_id: null }),
  ]
  const attempts = []
  students.slice(1, 11).forEach((s, i) => {
    const e = exams[0]
    const answers = {}
    e.questions.forEach((qid, n) => {
      if ((i + n) % 7 === 6) return
      const right = QUESTIONS.find((q) => q._id === qid).right_ans[0]
      answers[qid] = [(i * 3 + n * 5) % 10 < 7 ? right : 'abcd'['abcd'.indexOf(right) === 3 ? 0 : 'abcd'.indexOf(right) + 1]]
    })
    attempts.push({ _id: oid('attempt' + i), exam_id: e._id, student_id: s._id, status: 'submitted', answers, started_at: at(-1 - i * 0.1), submitted_at: at(-1 - i * 0.1 + 0.005), ends_at: at(-1), elapsed_ms: 200000 + i * 27000, auto_submitted: false })
  })

  const earnings = Array.from({ length: 9 }, (_, i) => ({ _id: oid('earning' + i), student_id: me, code_user: { name: NAMES[i + 1], facebook_link: '' }, promo_code: 'DEMO101', course_id: { title: visible[i % visible.length].title }, amount: 200 + (i % 3) * 50, createdAt: at(-i * 1.5), updatedAt: at(-i * 1.5) }))

  return {
    v: 1,
    courses,
    modules: [],
    contents: [],
    trees: [],
    questions: QUESTIONS,
    students,
    admins: [{ _id: oid('admin'), name: 'Demo Admin', email: 'admin@example.com', phone: '01700000000', role: ['admin'], effective_role: 'admin' }],
    addons,
    itemLinks: { [mainBundle._id]: addons.map((a) => a._id), [wordpress._id]: [addons[1]._id] },
    orders,
    exams,
    attempts,
    audit: [{ _id: oid('audit1'), exam_id: exams[0]._id, action: 'publish', admin_email: 'admin@example.com', details: {}, createdAt: at(-3) }],
    quizAttempts: [],
    earnings,
    withdrawals: [
      { _id: oid('w1'), student_id: me, amount: 500, bkash_number: '01700000000', paid: true, createdAt: at(-0.1), updatedAt: at(-0.1) },
      { _id: oid('w2'), student_id: students[2]._id, amount: 800, bkash_number: '01700000002', paid: false, createdAt: at(-2), updatedAt: at(-2) },
      { _id: oid('w3'), student_id: students[4]._id, amount: 450, bkash_number: '01700000004', paid: false, createdAt: at(-1), updatedAt: at(-1) },
    ],
    teams: [
      { _id: oid('team1'), name: 'Demo contest A', created_by: me, active_from: at(-2), active_till: at(5), teams: [], members: students.slice(0, 6).map((s, i) => ({ user_id: s._id, target: 2000 + i * 200 })), createdAt: at(-2) },
      { _id: oid('team2'), name: 'Demo contest B', created_by: me, active_from: at(-9), active_till: at(-2), teams: [], members: students.slice(3, 8).map((s) => ({ user_id: s._id, target: 1500 })), createdAt: at(-9) },
    ],
    discounts: [{ _id: oid('disc1'), short_id: 'demo-discount', student_id: { name: 'Student Three', email: 'student3@example.com', facebook_link: '' }, advance_payment: 500, referral_earning: 200, payable_amount: secret.price, expires_on: at(6), details: { course_id: { _id: secret._id, type: 'course', short_id: secret.short_id, title: secret.title } } }],
    promotions: [{ _id: oid('promo1'), name: 'Demo discount', promo_code: 'DEMO10', promo_code_prefix: '', promo_code_suffix: '', discount: '10%', started_at: at(-5), ended_at: at(365), courses: visible.slice(0, 6).map((c) => c._id) }],
    site: {
      _id: oid('site'),
      bkash_number: '01700000000',
      nagad_number: '01700000000',
      rocket_number: '01700000000',
      banner: [],
      youtube_video: [],
      home_html: '',
      affiliation_code_base: 'DEMO',
      affiliation_code_starts_from: 120,
      announcement: [],
      testimonial: [
        ['Sample Student A', 'DU, sample quote', 'রুটিন মেনে পড়ার অভ্যাসটা এখান থেকেই শুরু। (নমুনা মন্তব্য)'],
        ['Sample Student B', 'BUET, sample quote', 'Weekly exams showed me exactly what to revise next. (Sample quote)'],
        ['Sample Student C', 'DMC, sample quote', 'মেন্টরের সাথে কথা বলে প্রতিদিনের পড়া গুছিয়ে নিতে পেরেছি। (নমুনা মন্তব্য)'],
        ['Sample Student D', 'JU, sample quote', 'The recorded classes helped me catch up at my own pace. (Sample quote)'],
      ].map(([name, designation, text], i) => ({ _id: oid('story' + i), name, designation, text, photo: '/images/pm/logo-mark.png', link: '' })),
    },
  }
}
