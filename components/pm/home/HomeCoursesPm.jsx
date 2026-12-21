import React, { useState } from 'react'
import A from '@/components/pm/A'
import PmCourseCard from '@/components/pm/PmCourseCard'
import { BATCHES, getBatch, getBatchTargets, matchesGroup, matchesTarget } from '@/utils/courseFilters'

const COURSE_LIMIT = 6
const DEFAULT_BATCH = '26'

const GOALS = [
  { id: 'all', label: 'সব কোর্স', group: 'all' },
  { id: 'business', label: 'Business Studies', group: 'business' },
  { id: 'humanities', label: 'Humanities', group: 'humanities' },
]

const matchesGoal = (course, goal) => matchesGroup(course, goal.group) && matchesTarget(course, goal.target)

const getCoursesLink = (batch, goal) => {
  if (!batch) return '/courses'
  const params = new URLSearchParams({ batch })
  if (goal.group !== 'all') params.set('group', goal.group)
  if (goal.target) params.set('target', goal.target)
  return `/courses?${params}`
}

const chip = { display: 'flex', alignItems: 'center', height: '40px', padding: '0 16px', borderRadius: '999px', border: '1px solid #ECE8F1', background: '#FFFFFF', color: '#221638', fontSize: '15px', fontWeight: '600', textDecoration: 'none', whiteSpace: 'nowrap', cursor: 'pointer', fontFamily: 'inherit' }
const chipOn = { ...chip, background: '#221638', color: '#FFFFFF', borderColor: '#221638' }

export const Chip = ({ on, children, ...rest }) => (
  <button type='button' className={on ? '' : 'pm-chip'} aria-pressed={on} style={on ? chipOn : chip} {...rest}>
    {children}
  </button>
)

const rowLabel = { width: '64px', fontSize: '14px', fontWeight: '700', color: '#5C5668' }

// Home "Find your path": batch and goal chips over the live course list.
export default function HomeCoursesPm({ courses = [] }) {
  const batches = BATCHES.filter((b) => b.id !== 'other' && courses.some((c) => getBatch(c) === b.id))
  const [selectedBatch, setSelectedBatch] = useState(DEFAULT_BATCH)
  const [selectedGoal, setSelectedGoal] = useState('all')

  const batch = batches.some((b) => b.id === selectedBatch) ? selectedBatch : batches[0]?.id
  const batchCourses = courses.filter((c) => getBatch(c) === batch)
  const scienceGoals = getBatchTargets(batch, batchCourses.filter((c) => matchesGroup(c, 'science'))).map((item) => ({ id: item.id, label: item.label, group: 'science', target: item.id }))
  const availableGoals = [GOALS[0], ...scienceGoals, ...GOALS.slice(1)].filter((g) => batchCourses.some((c) => matchesGoal(c, g)))
  const goal = availableGoals.find((g) => g.id === selectedGoal) || GOALS[0]
  const goalCourses = batchCourses.filter((c) => matchesGoal(c, goal))

  return (
    <section className="pm-sec" style={{padding: "96px 0", backgroundColor: "#F5F1F9", backgroundImage: "radial-gradient(rgba(34,22,56,0.07) 1px, transparent 1px)", backgroundSize: "28px 28px"}}>
      {" "}
      <div className="pm-wrap" style={{maxWidth: "1200px", margin: "0 auto", padding: "0 24px"}}>
        {" "}
        <div className="pm-col" style={{display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "32px", marginBottom: "32px"}}>
          {" "}
          <div style={{display: "flex", flexDirection: "column", gap: "10px"}}>
            <span style={{fontSize: "14px", fontWeight: "700", letterSpacing: "0.08em", color: "#C9281E"}}>
              {"FIND YOUR PATH"}
            </span>
            <h2 className="pm-th2" style={{margin: "0", fontFamily: "Inter, LiShamim, sans-serif", fontSize: "48px", lineHeight: "1.25", fontWeight: "800"}}>
              {"তোমার লক্ষ্য। তোমার কোর্স।"}
            </h2>
            <p style={{margin: "0", fontSize: "18px", lineHeight: "1.8", color: "#5C5668"}}>
              {"ব্যাচ আর লক্ষ্য বেছে নাও, প্রস্তুতি শুরু হোক এখান থেকেই।"}
            </p>
          </div>
          {" "}
          <A className="pm-bp" href="/courses" style={{display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: "48px", padding: "0 26px", borderRadius: "999px", fontSize: "17px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box", background: "#C9281E", color: "#FFFFFF", border: "none", cursor: "pointer", fontFamily: "Inter, LiPurno, sans-serif"}}>
            {"সব কোর্স দেখো "}
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M18 15V6H9"></path>
            </svg>
          </A>
          {" "}
        </div>
        {" "}
        {batches.length > 0 && (
          <div style={{display: "flex", flexDirection: "column", gap: "14px", marginBottom: "32px"}}>
            <div style={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px"}}>
              <span style={rowLabel}>ব্যাচ</span>
              {batches.map((b) => (
                <Chip key={b.id} on={batch === b.id} onClick={() => setSelectedBatch(b.id)}>
                  {b.label}
                </Chip>
              ))}
            </div>
            <div style={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px"}}>
              <span style={rowLabel}>লক্ষ্য</span>
              {availableGoals.map((g) => (
                <Chip key={g.id} on={goal.id === g.id} onClick={() => setSelectedGoal(g.id)}>
                  {g.label}
                </Chip>
              ))}
            </div>
          </div>
        )}
        <div className="pm-g3 pm-c3" style={{display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "24px"}}>
          {goalCourses.slice(0, COURSE_LIMIT).map((c, idx) => (
            <PmCourseCard key={c._id} course={c} className={idx >= 3 ? 'pm-hide-m' : ''} />
          ))}
        </div>
        <div style={{display: "flex", justifyContent: "center", marginTop: "40px"}}>
          <A className="pm-chip" href={getCoursesLink(batch, goal)} style={{display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: "52px", padding: "0 26px", borderRadius: "999px", fontSize: "17px", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap", boxSizing: "border-box", background: "#FFFFFF", color: "#C9281E", border: "1.5px solid #E9E1F1"}}>
            {goalCourses.length > 0 ? `সব ${goalCourses.length.toLocaleString('bn-BD')}টি কোর্স দেখো ` : 'সব কোর্স দেখো '}
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 12H20M14 18L20 12L14 6"></path>
            </svg>
          </A>
        </div>
      </div>
    </section>
  )
}
