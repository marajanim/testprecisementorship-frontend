import AdminLayout from '@/components/admin/AdminLayout'
import CourseForm from '@/components/admin/CourseForm'

/** Admin: add a course, bundle or membership. */
export default function NewCourse() {
  return (
    <AdminLayout redesigned>
      <CourseForm />
    </AdminLayout>
  )
}
