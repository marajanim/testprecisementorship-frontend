import styles from '@/pages/courses/Courses.module.css'
import { BATCHES, GROUPS, getBatchTargets, matchesTarget } from '@/utils/courseFilters'

const CourseFilterTabs = ({ batch, group, target, scienceCourses, emptyBatchIds = [], onBatch, onGroup, onTarget }) => (
  <>
    <div className={styles.band}>
      <h1 className={styles.bandTitle}>HSC</h1>
      <div className={styles.batchTabs} role='tablist' aria-label='Batch'>
        {BATCHES.map((b) => (
          <button
            key={b.id}
            type='button'
            role='tab'
            aria-selected={batch === b.id}
            disabled={emptyBatchIds.includes(b.id) && batch !== b.id}
            className={`${styles.batchTab} ${batch === b.id ? styles.batchTabActive : ''}`}
            onClick={() => onBatch(b.id)}
          >
            {b.label}
          </button>
        ))}
      </div>
    </div>

    {batch !== 'other' && (
      <div className={styles.filterBar}>
        <div className={styles.chipRow} role='tablist' aria-label='Group'>
          {GROUPS.map((g) => (
            <button
              key={g.id}
              type='button'
              role='tab'
              aria-selected={group === g.id}
              className={`${styles.chip} ${group === g.id ? styles.chipActive : ''}`}
              onClick={() => onGroup(g.id)}
            >
              {g.label}
            </button>
          ))}
        </div>

        {group === 'science' && (
          <div className={styles.targetRow}>
            <span className={styles.targetLabel}>Target</span>
            <div className={styles.chipRow}>
              {getBatchTargets(batch, scienceCourses).map((item) => {
                const isEmpty = !scienceCourses.some((c) => matchesTarget(c, item.id))
                return (
                  <button
                    key={item.id}
                    type='button'
                    aria-pressed={target === item.id}
                    disabled={isEmpty}
                    className={`${styles.chip} ${styles.chipSmall} ${target === item.id ? styles.chipActive : ''}`}
                    onClick={() => onTarget(target === item.id ? null : item.id)}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    )}
  </>
)

export default CourseFilterTabs
