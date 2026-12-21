import CourseBundle from '@/components/Courses/CourseBundle'
import styles from '@/components/Home/Home.module.css'
import { BATCHES, getBatch, getBatchTargets, matchesGroup, matchesTarget } from '@/utils/courseFilters'
import Link from 'next/link'
import { useState } from 'react'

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

const HomeCourses = ({ courses = [] }) => {
  const batches = BATCHES.filter((b) => b.id !== 'other' && courses.some((c) => getBatch(c) === b.id))
  const [selectedBatch, setSelectedBatch] = useState(DEFAULT_BATCH)
  const [selectedGoal, setSelectedGoal] = useState('all')

  const batch = batches.some((b) => b.id === selectedBatch) ? selectedBatch : batches[0]?.id
  const batchCourses = courses.filter((c) => getBatch(c) === batch)
  const batchGoals = [GOALS[0], ...getBatchTargets(batch, batchCourses.filter((c) => matchesGroup(c, 'science'))).map((item) => ({ id: item.id, label: item.label, group: 'science', target: item.id })), ...GOALS.slice(1)]
  const availableGoals = batchGoals.filter((g) => batchCourses.some((c) => matchesGoal(c, g)))
  const goal = availableGoals.find((g) => g.id === selectedGoal) || GOALS[0]
  const goalCourses = batchCourses.filter((c) => matchesGoal(c, goal))

  return (
    <section className={`${styles.section} ${styles.sectionTint}`} id='courses'>
      <div className={styles.container}>
        <div className={styles.sectionHeader}><div><span className={styles.sectionKicker}>FIND YOUR PATH</span><h2 className={styles.heading}>তোমার লক্ষ্য। তোমার কোর্স।</h2><p>ব্যাচ আর লক্ষ্য বেছে নাও, প্রস্তুতি শুরু হোক এখান থেকেই।</p></div><Link href='/courses'><a className={styles.outlineLink}>সব কোর্স দেখো ↗</a></Link></div>

        {batches.length > 0 && (
          <>
            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>ব্যাচ</span>
              <div className={styles.filterOptions}>
                {batches.map((b) => (
                  <button
                    key={b.id}
                    type='button'
                    aria-pressed={batch === b.id}
                    className={`${styles.filterOption} ${batch === b.id ? styles.filterOptionActive : ''}`}
                    onClick={() => setSelectedBatch(b.id)}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>লক্ষ্য</span>
              <div className={styles.filterOptions}>
                {availableGoals.map((g) => (
                  <button
                    key={g.id}
                    type='button'
                    aria-pressed={goal.id === g.id}
                    className={`${styles.filterOption} ${goal.id === g.id ? styles.filterOptionActive : ''}`}
                    onClick={() => setSelectedGoal(g.id)}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.courseGrid}>
              <CourseBundle courses={goalCourses.slice(0, COURSE_LIMIT)} hideMentors />
            </div>
          </>
        )}

        <div className={styles.center}>
          <Link href={getCoursesLink(batch, goal)}>
            <a className={styles.primaryLink}>
              {goalCourses.length > 0 ? `সব ${goalCourses.length.toLocaleString('bn-BD')}টি কোর্স দেখো` : 'সব কোর্স দেখো'}
            </a>
          </Link>
        </div>
      </div>
    </section>
  )
}

export default HomeCourses
