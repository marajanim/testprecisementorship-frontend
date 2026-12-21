import { API } from '@/api'
import EarningLayout from '@/components/Layouts/EarningLayout/EarningLayout'
import DateRangeFilter, {
  getLastFriday,
  getNextThursday,
} from '@/components/QueryFilters/DateRangeFilter/DateRangeFilter'
import queryFiltersStyles from '@/components/QueryFilters/QueryFilters.module.css'
import Table from '@/components/ui/Table'
import earningStyles from '@/pages/earning/my-earnings/MyEarnings.module.css'
import styles from '@/pages/earning/my-team/MyTeam.module.css'
import { format } from 'date-fns'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { useQuery } from 'react-query'

const MyTeam = () => {
  const [page, setPage] = useState(1)
  const [fromDate, setFromDate] = useState(getLastFriday())
  const [tillDate, setTillDate] = useState(getNextThursday())
  const router = useRouter()
  const { data, status, error } = useQuery({
    queryFn: API.TEAM.GET_MY_TEAMS,
    queryKey: [
      API.TEAM.GET_MY_TEAMS.name,
      {
        // ...(sort ? { sort } : {}),
        page,
        ...(fromDate ? { from: format(fromDate, 'yyyy-MM-dd') } : {}),
        ...(tillDate ? { till: format(tillDate, 'yyyy-MM-dd') } : {}),
      },
    ],
    retry: false,
  })

  const handleReset = () => {
    setFromDate(null)
    setTillDate(null)
  }

  return (
    <EarningLayout>
      <div className={earningStyles['earnings-wrapper']}>
        <div className={styles['title-addeditteam-wrapper']}>
          <h3>My Earning Contests</h3>
          <Button
            onClick={() => router.push('/earning/my-team/create-edit-team')}
            variant='danger'
            className={earningStyles['btn-payment-request']}
          >
            {'+ Create Contest'}
          </Button>
        </div>
        <div>
          <div className={queryFiltersStyles['filters']}>
            <DateRangeFilter
              fromDate={fromDate}
              setFromDate={setFromDate}
              tillDate={tillDate}
              setTillDate={setTillDate}
            />
            <Button onClick={handleReset} variant='danger'>
              Reset
            </Button>
          </div>

          <Table
            query={{ status, error }}
            data={
              data?.data.data.data.map((d) => ({
                ...d,
                type: d.teams?.length > 0 ? 'Nested' : 'Flat',
                active_from: format(new Date(d.active_from), 'yyyy-MMM-dd'),
                active_till: format(new Date(d.active_till), 'yyyy-MMM-dd'),
              })) || []
            }
            pagination={{
              page,
              setPage,
              totalPage: data?.data?.data?.total_page || 1,
              totalItemsCount: data?.data?.data?.total_documents || 0,
            }}
            headers={[
              { name: 'Name', key: 'name' },
              { name: 'Created By', key: 'created_by.name' },
              { name: 'Active From', key: 'active_from' },
              { name: 'Active Till', key: 'active_till' },
            ]}
            onRowClick={(t, e) => {
              router.push(`/earning/my-team/view-team?id=${t._id}`)
            }}
            actions={[
              {
                name: 'View',
                onClick: (t) => {
                  router.push(`/earning/my-team/view-team?id=${t._id}`)
                },
              },
              {
                name: 'Edit',
                onClick: (t) => {
                  router.push(`/earning/my-team/create-edit-team?id=${t._id}`)
                },
              },
            ]}
          />
        </div>
      </div>
    </EarningLayout>
  )
}

export default MyTeam
