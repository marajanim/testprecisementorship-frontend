import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import CourseForm from '@/components/admin/CourseForm'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useQuery } from 'react-query'

/** Admin: edit a course, bundle or membership. Reads it from the admin course list (same data the old pop-up used). */
export default function EditCourse() {
  const { query, isReady } = useRouter()
  const { data, status } = useQuery({
    queryKey: [API.COURSES.GET_COURSES.name, { admin: true }],
    queryFn: API.COURSES.GET_COURSES,
    staleTime: 5 * 60 * 1000,
    cacheTime: 30 * 60 * 1000,
    enabled: isReady,
  })
  const course = Array.isArray(data?.data) ? data.data.find((c) => c._id === query.id) : null
  const box = { padding: '28px', background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '24px', color: '#5C5668', fontFamily: 'Inter, sans-serif' }
  return (
    <AdminLayout redesigned>
      {course ? (
        <CourseForm key={course._id} data={course} />
      ) : status === 'success' ? (
        <div style={box}>
          This course was not found.{' '}
          <Link href='/admin/courses'>
            <a style={{ color: '#C9281E', fontWeight: 700 }}>Back to Courses</a>
          </Link>
        </div>
      ) : status === 'error' ? (
        <div style={{ ...box, color: '#C9281E' }}>Could not load the course. Try again in a moment.</div>
      ) : (
        <div style={box}>Loading…</div>
      )}
    </AdminLayout>
  )
}
