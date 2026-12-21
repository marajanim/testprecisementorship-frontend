import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import AddEarningForStudent from '@/components/admin/modals/AddEarningForStudent'
import AddEditStudent from '@/components/admin/modals/AddEditStudent'
import AssignCourse from '@/components/admin/modals/AssignCourse'
import BulkRevokeCourse from '@/components/admin/modals/BulkRevokeCourse'
import ModifyStudent from '@/components/admin/modals/ModifyStudent'
import RevokeCourse from '@/components/admin/modals/RevokeCourse'
import Button from '@/components/admin/shared/Button'
import Table from '@/components/ui/Table'
import { deleteConfirmation } from '@/lib/sweetAlert'
import { useRouter } from 'next/router'
import { useCallback, useState } from 'react'
import { useMutation, useQuery } from 'react-query'
import { toast } from 'react-toastify'

const studentsSortOptions = [
  { label: 'Name (A - Z)', value: 'name_ascending' },
  { label: 'Name (Z - A)', value: 'name_descending' },
  { label: 'Time (Oldest)', value: 'time_ascending' },
  { label: 'Time (Newest)', value: 'time_descending' },
]
export default function Students() {
  const router = useRouter()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState(null)
  const [sort, setSort] = useState(null)
  const {
    data: studentsData,
    status,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      API.STUDENTS.GET_STUDENTS.name,
      {
        page,
        ...(search ? { filter: search } : {}),
        ...(sort ? { sort } : {}),
      },
    ],
    queryFn: API.STUDENTS.GET_STUDENTS,
  })
  const { mutateAsync: deleteCourse } = useMutation(API.COURSES.DELETE_COURSE)
  const { mutateAsync: removeTokenMutation } = useMutation(
    API.STUDENTS.REMOVE_STUDENT_TOKEN
  )

  const { mutateAsync: approveAffiliate } = useMutation(API.STUDENTS.APPROVE_AFFILIATE)

  const handleDeleteUser = useCallback(async (id) => {
    try {
      const { isConfirmed } = await deleteConfirmation()
      if (!isConfirmed) return
      await deleteCourse(id)
      await refetch()
      toast.success('Successfully deleted course')
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }, [])
  const removeTokenHandler = useCallback(async (id) => {
    try {
      const { isConfirmed } = await deleteConfirmation()
      if (!isConfirmed) return
      await removeTokenMutation({
        student_id: id,
      })
      await refetch()
      toast.success('Successfully removed token')
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }, [])

  const approveAffiliateHandler = useCallback(async (student) => {
    try {
      const { isConfirmed } = await deleteConfirmation(
        `${student.name} (${student.email}) will become an affiliate and get an affiliation code.`
      )
      if (!isConfirmed) return
      const res = await approveAffiliate({ student_id: student._id })
      await refetch()
      toast.success(`Approved as affiliate. Code: ${res?.data?.data?.affiliation_code}`)
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }, [])

  const { mutateAsync: modifyStudent } = useMutation(API.STUDENTS.MODIFY_AFFILIATION_CODE)

  const showEarningsHandler = useCallback(async (student, show_earnings) => {
    try {
      await modifyStudent({ id: student._id, show_earnings })
      await refetch()
      toast.success(`Earnings are now ${show_earnings ? 'shown to' : 'hidden from'} ${student.name}`)
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }, [])

  return (
    <AdminLayout>
      <div className='courses'>
        <h3 className='page-title'>
          Students
          <span>
            <AddEditStudent>
              <Button>+ Add New</Button>
            </AddEditStudent>
            <BulkRevokeCourse>
              <Button>Bulk Revoke Course</Button>
            </BulkRevokeCourse>
          </span>
        </h3>

        <Table
          query={{ status, error }}
          searchPlaceholder='Search by name, email'
          onSearch={({ target }) => {
            setPage(1)
            setSearch(target.value)
          }}
          sort={[
            {
              options: studentsSortOptions,
              onSort: (val) => setSort(val?.value || null),
            },
          ]}
          headers={[
            { name: 'Name', key: 'name' },
            { name: 'Email', key: 'email' },
            { name: 'Verified', key: 'isVerified' },
            { name: 'Affiliate', key: 'affiliateCode' },
            { name: 'Earnings', key: 'earningsShown' },
          ]}
          data={studentsData?.data?.data?.data?.map((item) => ({
            ...item,
            isVerified: item?.verified ? 'Yes' : 'No',
            affiliateCode: item?.affiliation_code || 'No',
            earningsShown: item?.show_earnings ? 'Shown' : 'Hidden',
          }))}
          actions={[
            { name: 'Assign Course', wrapper: AssignCourse, onClick: () => {} },
            { name: 'Revoke Course', wrapper: RevokeCourse, onClick: () => {} },
            {
              name: 'Approve affiliate',
              show: { where: 'affiliateCode', equalTo: ['No'] },
              onClick: approveAffiliateHandler,
            },
            {
              name: 'Show earnings',
              show: { where: 'earningsShown', equalTo: ['Hidden'] },
              onClick: (student) => showEarningsHandler(student, true),
            },
            {
              name: 'Hide earnings',
              show: { where: 'earningsShown', equalTo: ['Shown'] },
              onClick: (student) => showEarningsHandler(student, false),
            },
            {
              name: 'Add earning',
              wrapper: AddEarningForStudent,
              onClick: () => {},
            },
            {
              name: 'Modify student',
              wrapper: ModifyStudent,
              onClick: () => {},
            },
            {
              name: 'Remove Token',
              show: {
                where: 'fingerprint_token',
                notEqualTo: [null],
              },
              onClick: (data) => removeTokenHandler(data._id),
            },
          ]}
          pagination={{
            setPage,
            page,
            totalPage: studentsData?.data?.data?.total_page,
            totalItemsCount: studentsData?.data?.data?.total_documents,
          }}
        />
      </div>
    </AdminLayout>
  )
}
