import { API } from '@/api'
import A from '@/components/pm/A'
import PmCourseCard from '@/components/pm/PmCourseCard'
import PmCta from '@/components/pm/PmCta'
import PmFooter from '@/components/pm/PmFooter'
import PmHeader from '@/components/pm/PmHeader'
import { BATCHES, GROUPS, getBatch, getBatchTargets, matchesGroup, matchesTarget, normalizeTarget } from '@/utils/courseFilters'
import { GetAllTagsEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'
import axios from 'axios'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { useQuery } from 'react-query'
import { useDebounce } from 'use-debounce'

const DEFAULT_BATCH = '26'
const TAB_BATCH_TAG = /^(courses for )?(25|26|27|28) batch$/i

const normalizeTag = (tag = '') => tag.trim().toLowerCase()
const cleanTagLabel = (label = '') => label.replace(/^courses for /i, '')
const courseHasTag = (course, tagId) => (course.filter || []).some((tag) => normalizeTag(tag) === normalizeTag(tagId))

const tab = { height: '40px', padding: '0 16px', border: 'none', borderRadius: '999px', cursor: 'pointer', fontFamily: 'Inter, LiPurno, sans-serif', fontSize: '15px', fontWeight: '600', background: 'transparent', color: '#5C5668' }
const tabOn = { ...tab, background: '#221638', color: '#FFFFFF' }
const tabGroup = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', padding: '5px', borderRadius: '999px', background: '#FFFFFF', border: '1px solid #ECE8F1' }
const linkButton = { minHeight: '44px', border: 'none', background: 'none', color: '#C9281E', font: '600 14px Inter, sans-serif', cursor: 'pointer', padding: '0' }

const Tab = ({ on, disabled, children, ...rest }) => (
  <button type='button' aria-pressed={on} disabled={disabled} className={on ? '' : 'pm-tabv2'} style={{ ...(on ? tabOn : tab), ...(disabled ? { opacity: 0.45, cursor: 'default' } : {}) }} {...rest}>
    {children}
  </button>
)

const FilterIcon = () => (
  <svg width='18' height='18' viewBox='0 0 24 24' aria-hidden='true'>
    <path fill='none' stroke='currentColor' strokeLinecap='round' strokeWidth='1.5' d='M5 3H19C20.4142 3 21.1213 3 21.5607 3.4122C22 3.8244 22 4.48782 22 5.81466V6.50448C22 7.54232 22 8.06124 21.7404 8.49142C21.4808 8.9216 21.0065 9.18858 20.058 9.72255L17.145 11.3624C16.5085 11.7206 16.1903 11.8998 15.9625 12.0976C15.488 12.5095 15.1959 12.9935 15.0636 13.5872C15 13.8722 15 14.2058 15 14.8729V17.5424C15 19.4519 15 20.4066 14.3321 20.8244C13.6641 21.2422 12.7248 20.875 10.8462 20.1406C9.95128 19.7907 9.50385 19.6158 9.25192 19.2613C9 18.9067 9 18.452 9 17.5424L9 14.8729C9 14.2058 9 13.8722 8.93644 13.5872C8.80408 12.9935 8.51199 12.5095 8.03751 12.0976C7.80967 11.8998 7.49146 11.7206 6.85504 11.3624L3.94202 9.72255C2.99347 9.18858 2.5192 8.9216 2.2596 8.49142C2 8.06124 2 7.54232 2 6.50448V5.81466C2 4.48782 2 3.8244 2.43934 3.4122C2.87868 3 3.58579 3 5 3Z'></path>
  </svg>
)

const SearchIcon = () => (
  <svg width='19' height='19' viewBox='0 0 24 24' aria-hidden='true'>
    <path fill='currentColor' d='M20.313 11.157a9.157 9.157 0 1 1-18.313 0a9.157 9.157 0 0 1 18.313 0' opacity='.5'></path>
    <path fill='currentColor' d='m17.1 18.122l3.666 3.666a.723.723 0 0 0 1.023-1.022L18.122 17.1a9 9 0 0 1-1.022 1.022'></path>
  </svg>
)

const Skeleton = () => <div aria-hidden='true' style={{ height: '360px', borderRadius: '28px', background: '#FFFFFF', border: '1px solid #ECE8F1' }} />

const Courses = () => {
  const router = useRouter()
  const [searchKey, setSearchKey] = useState('')
  const [debouncedSearch] = useDebounce(searchKey.trim(), 350)
  const [filterKey, setFilterKey] = useState([])

  // Tabs live in the URL, so Back from a course returns to the same view.
  const { batch: batchQuery, group: groupQuery, target: targetQuery } = router.query
  const group = GROUPS.some((g) => g.id === groupQuery) ? groupQuery : 'all'

  const { data: coursesData, isLoading: spinner } = useQuery({
    queryKey: [API.COURSES.GET_COURSES.name, debouncedSearch ? { title: debouncedSearch } : {}],
    queryFn: API.COURSES.GET_COURSES,
    retry: false,
    keepPreviousData: true,
    onError: (error) => {
      Toast('err', error?.response?.data?.msg || 'Try again later!')
    },
  })

  const { data: allTagsData } = useQuery('allTags', getAllTags, {
    onError: (error) => {
      Toast('err', error?.response?.data?.msg || 'Try again later!')
    },
  })

  let allTags = []
  try {
    allTags = allTagsData?.data ? JSON.parse(allTagsData?.data) : []
  } catch (e) {
    allTags = []
  }
  const allCourses = coursesData?.data || []
  const batchesWithCourses = BATCHES.filter((b) => allCourses.some((c) => getBatch(c) === b.id))

  // Without a batch in the link, open on one that actually has courses.
  const batch = BATCHES.some((b) => b.id === batchQuery)
    ? batchQuery
    : batchesWithCourses.some((b) => b.id === DEFAULT_BATCH) || batchesWithCourses.length === 0
    ? DEFAULT_BATCH
    : batchesWithCourses[0].id
  const batchCourses = allCourses.filter((c) => getBatch(c) === batch)
  const scienceCourses = batchCourses.filter((c) => matchesGroup(c, 'science'))
  const target = group === 'science' ? normalizeTarget(batch, targetQuery, scienceCourses) : null
  const emptyBatchIds = spinner || debouncedSearch ? [] : BATCHES.filter((b) => !batchesWithCourses.includes(b)).map((b) => b.id)

  const setTabs = (next) => {
    const tabs = { batch, group, target, ...next }
    const query = { batch: tabs.batch }
    if (tabs.group !== 'all') query.group = tabs.group
    if (tabs.target) query.target = tabs.target
    router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false })
  }

  // Batches 25 to 28 already have tabs, so they aren't repeated as categories.
  const categories = (Array.isArray(allTags) ? allTags : [])
    .filter((tag) => !TAB_BATCH_TAG.test(tag?.processed_value || ''))
    .map((tag) => ({
      id: tag._id,
      label: cleanTagLabel(tag.processed_value),
      count: allCourses.filter((c) => courseHasTag(c, tag._id)).length,
    }))
    .filter((tag) => tag.count > 0 || filterKey.includes(tag.id))

  // A search or category looks through every course, whichever tab is selected.
  const isSearchingAll = Boolean(debouncedSearch) || filterKey.length > 0
  const courses = isSearchingAll
    ? allCourses.filter((c) => filterKey.length === 0 || filterKey.some((tagId) => courseHasTag(c, tagId)))
    : batch === 'other'
    ? batchCourses
    : batchCourses.filter((c) => matchesGroup(c, group) && (group !== 'science' || matchesTarget(c, target)))

  const hasNarrowedTabs = group !== 'all'
  const batchLabel = BATCHES.find((b) => b.id === batch)?.label

  const handleCategory = (value) => {
    setFilterKey((current) => (current.includes(value) ? current.filter((f) => f !== value) : [...current, value]))
  }

  const clearFilters = () => {
    setSearchKey('')
    setFilterKey([])
    setTabs({ group: 'all', target: null })
  }

  return (
    <div className='pmx pmx-courses' style={{ background: '#FFFFFF', minWidth: '320px' }}>
      <PmHeader active='courses' />
      <main>
        <section className='pm-sec pm-hero' style={{ marginTop: '-84px', padding: '148px 0 40px', backgroundColor: '#FFFFFF', backgroundImage: 'radial-gradient(rgba(34,22,56,0.10) 1px, transparent 1px)', backgroundSize: '28px 28px' }}>
          <div className='pm-wrap' style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <nav aria-label='Breadcrumb' style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#5C5668' }}>
              <A href='/' style={{ color: '#5C5668', textDecoration: 'none' }}>
                Home
              </A>
              <span aria-hidden='true'>/</span>
              <span aria-current='page' style={{ color: '#221638', fontWeight: '600' }}>
                Courses
              </span>
            </nav>
            <div className='pm-col' style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <span style={{ fontSize: '14px', fontWeight: '700', letterSpacing: '0.08em', color: '#C9281E' }}>FIND YOUR PATH</span>
                <h1 className='pm-td' style={{ margin: '0', fontFamily: 'Inter, LiShamim, sans-serif', fontSize: '60px', lineHeight: '1.2', fontWeight: '800' }}>
                  সব কোর্স
                </h1>
                <p style={{ margin: '0', fontSize: '18px', lineHeight: '1.8', color: '#5C5668' }}>ব্যাচ আর লক্ষ্য বেছে নাও, প্রস্তুতি শুরু হোক এখান থেকেই।</p>
              </div>
              <form onSubmit={(e) => e.preventDefault()} role='search' style={{ position: 'relative', width: '100%', maxWidth: '420px', display: 'flex', alignItems: 'center', gap: '10px', height: '56px', boxSizing: 'border-box', padding: '0 8px 0 20px', borderRadius: '999px', background: '#FFFFFF', border: '1.5px solid #E9E1F1', boxShadow: '0 14px 40px rgba(34,22,56,0.08)' }}>
                <span aria-hidden='true' style={{ display: 'flex', color: '#5C5668' }}>
                  <SearchIcon />
                </span>
                <label htmlFor='c-search' style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
                  Search courses
                </label>
                <input id='c-search' type='search' placeholder='Search courses by title' value={searchKey} onChange={(e) => setSearchKey(e.target.value)} style={{ flex: '1', minWidth: '0', height: '44px', border: 'none', outline: 'none', background: 'transparent', fontFamily: 'Inter, LiPurno, sans-serif', fontSize: '16px', color: '#221638' }} />
              </form>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
              <div role='group' aria-label='Batch' style={tabGroup}>
                {BATCHES.map((b) => (
                  <Tab key={b.id} on={batch === b.id} disabled={emptyBatchIds.includes(b.id) && batch !== b.id} onClick={() => setTabs({ batch: b.id, group: 'all', target: null })}>
                    {b.label}
                  </Tab>
                ))}
              </div>
              {batch !== 'other' && (
                <div role='group' aria-label='Group' style={tabGroup}>
                  {GROUPS.map((g) => (
                    <Tab key={g.id} on={group === g.id} onClick={() => setTabs({ group: g.id, target: null })}>
                      {g.label}
                    </Tab>
                  ))}
                </div>
              )}
              {batch !== 'other' && group === 'science' && (
                <div role='group' aria-label='Target' style={tabGroup}>
                  {getBatchTargets(batch, scienceCourses).map((item) => (
                    <Tab key={item.id} on={target === item.id} disabled={!scienceCourses.some((c) => matchesTarget(c, item.id))} onClick={() => setTabs({ target: target === item.id ? null : item.id })}>
                      {item.label}
                    </Tab>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
        <section className='pm-sec' style={{ padding: '32px 0 104px', background: '#FAF8FC' }}>
          <div className='pm-wrap pm-cgrid' style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'grid', gap: '28px', alignItems: 'start' }}>
            <aside aria-labelledby='cat-h' style={{ background: '#F5F1F9', borderRadius: '24px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 id='cat-h' style={{ margin: '0', fontSize: '17px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#C9281E', display: 'flex' }}>
                    <FilterIcon />
                  </span>
                  Categories
                </h2>
                {filterKey.length > 0 && (
                  <button type='button' onClick={() => setFilterKey([])} style={linkButton}>
                    Clear
                  </button>
                )}
              </div>
              <div className='pm-catl' style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {categories.length === 0 && <p style={{ margin: '0', fontSize: '14px', color: '#5C5668' }}>No categories yet</p>}
                {categories.map((tag) => {
                  const on = filterKey.includes(tag.id)
                  return (
                    <label key={tag.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '44px', padding: '0 10px', borderRadius: '12px', fontSize: '15px', color: '#221638', cursor: 'pointer', background: '#FFFFFF', border: `1px solid ${on ? '#C9281E' : '#ECE8F1'}` }}>
                      <input type='checkbox' checked={on} onChange={() => handleCategory(tag.id)} style={{ width: '18px', height: '18px', accentColor: '#C9281E', margin: '0' }} />
                      <span style={{ flex: '1' }}>{tag.label}</span>
                      <span style={{ fontSize: '13px', color: '#5C5668' }}>{tag.count}</span>
                    </label>
                  )
                })}
              </div>
            </aside>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: '0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', minHeight: '44px' }} aria-live='polite'>
                <p style={{ margin: '0', fontSize: '15px', color: '#5C5668' }}>
                  <strong style={{ color: '#221638' }}>{spinner ? '…' : courses.length}</strong> {courses.length === 1 ? 'course' : 'courses'} · {isSearchingAll ? 'all batches' : batchLabel}
                </p>
                {(isSearchingAll || hasNarrowedTabs) && (
                  <button type='button' onClick={clearFilters} style={linkButton}>
                    Clear filters
                  </button>
                )}
              </div>
              {!spinner && courses.length === 0 ? (
                <div style={{ background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '28px', padding: '40px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center' }}>
                  <h3 style={{ margin: '0', fontSize: '21px', fontWeight: '700' }}>{isSearchingAll || hasNarrowedTabs ? 'No courses match these filters' : 'No courses in this batch yet'}</h3>
                  <p style={{ margin: '0', color: '#5C5668' }}>{isSearchingAll || hasNarrowedTabs ? 'Clear your filters to see more courses.' : 'Courses are available in these batches:'}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
                    {isSearchingAll || hasNarrowedTabs ? (
                      <button type='button' className='pm-bp' onClick={clearFilters} style={{ height: '44px', padding: '0 20px', borderRadius: '999px', border: 'none', background: '#C9281E', color: '#FFFFFF', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' }}>
                        Clear filters
                      </button>
                    ) : (
                      batchesWithCourses.map((b) => (
                        <Tab key={b.id} on={false} onClick={() => setTabs({ batch: b.id, group: 'all', target: null })}>
                          {b.label}
                        </Tab>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <div className='pm-g3 pm-c3' style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px' }}>
                  {spinner ? [0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} />) : courses.map((c) => <PmCourseCard key={c._id} course={c} coverHeight={150} />)}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <PmCta top='#FAF8FC' />
      <PmFooter />
    </div>
  )
}

export default Courses

async function getAllTags() {
  const res = await axios.get(GetAllTagsEnd)
  if (res.status === 200) {
    return res.data
  }
  throw new Error(res?.data?.msg)
}
