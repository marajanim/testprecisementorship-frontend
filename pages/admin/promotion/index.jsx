import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import AddEditPromotion from '@/components/admin/modals/AddEditPromotion'
import Button from '@/components/admin/shared/Button'
import Table from '@/components/ui/Table'
import styles from '@/styles/admin/components/adminPromotion.module.scss'
import { useState } from 'react'
import { useQuery } from 'react-query'
import Select from 'react-select'

// const promotionSortOptions = [
//   { label: 'Name (A - Z)', value: 'name_ascending' },
//   { label: 'Name (Z - A)', value: 'name_descending' },
//   { label: 'Time (Oldest)', value: 'time_ascending' },
//   { label: 'Time (Newest)', value: 'time_descending' },
//   { label: 'Starting Time (Oldest)', value: 'time_ascending' },
//   { label: 'Starting Time (Newest)', value: 'time_descending' },
//   { label: 'Ending Time (Oldest)', value: 'time_ascending' },
//   { label: 'Ending Time (Newest)', value: 'time_descending' },
// ]

export default function Promotion() {
  const [search, setSearch] = useState(null)
  const [page, setPage] = useState(1)
  const [filterCourseIds, setFilterCourseIds] = useState([])
  // const [sort, setSort] = useState(null)

  const coursesQuery = useQuery(
    [API.COURSES.GET_COURSES.name],
    API.COURSES.GET_COURSES
  )

  const promotionQuery = useQuery({
    queryKey: [
      API.PROMOTION.GET_PROMOTION.name,
      {
        ...(search ? { filter: search } : {}),
        // ...(sort ? { sort } : {}),
        ...(filterCourseIds ? { course_ids: filterCourseIds } : {}),
      },
    ],
    queryFn: API.PROMOTION.GET_PROMOTION,
  })

  return (
    <AdminLayout>
      <div className={styles['promotion-wrapper']}>
        <h3 className={`page-title`}>
          Promotion
          <AddEditPromotion
            title={'Add Promotion'}
            allCourses={coursesQuery.data?.data || []}
          >
            <Button>Add Promotion</Button>
          </AddEditPromotion>
        </h3>

        <Table
          query={{ status: promotionQuery.status, error: promotionQuery.error }}
          searchPlaceholder='Search by filters, promotion name'
          onSearch={({ target }) => setSearch(target.value)}
          headers={[
            { name: 'Name', key: 'name' },
            { name: 'Prefix', key: 'promo_code_prefix' },
            { name: 'Code', key: 'promo_code' },
            { name: 'Suffix', key: 'promo_code_suffix' },
            { name: 'Discount', key: 'discount' },
          ]}
          data={promotionQuery.data?.data.data || []}
          // sort={[
          //   {
          //     options: promotionSortOptions,
          //     onSort: (val) => setSort(val?.value || null),
          //   },
          // ]}
          customFilterElement={
            <div>
              <Select
                placeholder='Filter by courses'
                // TODO: extract the select component
                theme={(theme) => {
                  const bodyStyles = window?.getComputedStyle(document?.body)
                  const primary =
                    bodyStyles?.getPropertyValue('--primaryColor') || '#ec3c31'
                  const primary50 =
                    bodyStyles?.getPropertyValue('--primaryColor50') ||
                    '#ff9380'
                  const primary25 =
                    bodyStyles?.getPropertyValue('--primaryColor25') ||
                    '#fdebe8'
                  const borderRadius =
                    bodyStyles?.getPropertyValue('--borderRadius') || 12
                  return {
                    ...theme,
                    borderRadius: borderRadius,
                    colors: {
                      ...theme.colors,
                      primary,
                      primary50,
                      primary25,
                    },
                  }
                }}
                styles={{
                  control: (base) => ({
                    ...base,
                    minHeight: 45,
                  }),
                }}
                isMulti
                options={coursesQuery.data?.data.map((course) => ({
                  value: course._id,
                  label: course.title,
                }))}
                onChange={(selectedCourseOptions) => {
                  setFilterCourseIds(
                    selectedCourseOptions.map(
                      (courseOption) => courseOption.value
                    )
                  )
                }}
                isClearable
              />
            </div>
          }
          pagination={{
            page,
            setPage,
            totalPage: promotionQuery.data?.data.total_page,
            totalItemsCount: promotionQuery?.data?.data.total_documents,
          }}
          actions={[
            {
              name: 'Edit',
              wrapper: AddEditPromotion,
              wrapperProps: {
                allCourses: coursesQuery.data?.data || [],
                title: 'Update Promotion',
              },
            },
          ]}
        />
      </div>
    </AdminLayout>
  )
}
