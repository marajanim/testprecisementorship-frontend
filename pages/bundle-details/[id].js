import A from '@/components/pm/A'
import { ChevronLeft } from '@/components/pm/icons'
import { splitTitle } from '@/components/pm/PmCourseCard'
import PmSpinner from '@/components/pm/PmSpinner'
import StudentCourseCard from '@/components/pm/student/StudentCourseCard'
import StudentShell from '@/components/pm/student/StudentShell'
import { GetCourseEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { Spinner } from 'react-bootstrap'
import { useQuery } from 'react-query'

// Bundle = course with course_ids array

const BundleDetails = () => {
  const router = useRouter()
  const bundleId = router.query.id

  const fetchBundleCourses = async () => {
    if (!bundleId) return []
    let url = `${GetCourseEnd}?short_id=${bundleId}`
    const res = await axios.get(url)
    if (res.status !== 200) {
      throw new Error(res?.data?.msg || 'Failed to fetch courses')
    }
    return res.data[0]?.course_ids || []
  }

  const { data: courses, isLoading, error } = useQuery({
    queryKey: ['bundleCourses', bundleId],
    queryFn: fetchBundleCourses,
    enabled: !!bundleId,
    onError: (err) => Toast('err', err.message || 'Try again later!'),
    retry: false,
  })

  const { data: bundle } = useQuery({
    queryKey: ['bundleInfo', bundleId],
    queryFn: async () => (await axios.get(`${GetCourseEnd}?short_id=${bundleId}`)).data?.[0] || null,
    enabled: !!bundleId,
    retry: false,
  })

  return (
    <StudentShell active='courses' requireUser={false}>
      <A href='/my-courses' style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', marginBottom: '8px', fontSize: '15px', fontWeight: '600', color: '#5C5668', textDecoration: 'none' }}>
        <ChevronLeft />
        আমার কোর্স
      </A>
      <header className='pm-tbar' style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '24px' }}>
        <h1 className='pm-pt' style={{ margin: '0', fontSize: '32px', fontWeight: '800', letterSpacing: '-0.02em' }}>
          {bundle ? splitTitle(bundle).title : 'Bundle'}
        </h1>
        {courses?.length > 0 && <span style={{ fontSize: '15px', color: '#5C5668' }}>{courses.length} courses in this bundle</span>}
      </header>
      {isLoading ? (
        <PmSpinner />
      ) : courses?.length > 0 ? (
        <div className='pm-g3 pm-c3' style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px' }}>
          {courses.map((c) => (
            <StudentCourseCard key={c._id} course={c} bundle={bundleId} />
          ))}
        </div>
      ) : (
        <p style={{ color: '#5C5668' }}>No course found!</p>
      )}
    </StudentShell>
  )
}

export default BundleDetails
