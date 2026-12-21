import { API } from '@/api'
import EarningLayout from '@/components/Layouts/EarningLayout/EarningLayout'
import DateRangeFilter, {
  getLastFriday,
  getNextThursday,
} from '@/components/QueryFilters/DateRangeFilter/DateRangeFilter'
import queryFiltersStyles from '@/components/QueryFilters/QueryFilters.module.css'
import Table from '@/components/ui/Table'
import styles from '@/pages/earning/my-ranking/MyRanking.module.css'
import { useAuth } from '@/providers/AuthProvider'
import { format } from 'date-fns'
import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { useQuery } from 'react-query'


const MyRanking = () => {
  const { user } = useAuth()
  const [fromDate, setFromDate] = useState(getLastFriday())
  const [tillDate, setTillDate] = useState(getNextThursday())

  const { data, status, error } = useQuery({
    queryFn: API.EARNING.GET_MY_RANKING,
    queryKey: [
      API.EARNING.GET_MY_RANKING.name,
      {
        ...(fromDate ? { from: format(fromDate, 'yyyy-MM-dd') } : {}),
        ...(tillDate ? { till: format(tillDate, 'yyyy-MM-dd') } : {}),
      },
    ],
    retry: false,
  })

  const handleResetFilters = () => {
    setFromDate(null)
    setTillDate(null)
  }

  const filteredData = data?.data.data ? [...data.data.data] : []
  const idx = filteredData.findIndex((s) => s._id == user._id)
  // insert my_rank at 11th position if not in 1-10th
  if (idx >= 0 && idx > 10) {
    let myRank = filteredData[idx]
    filteredData.splice(idx, 1)
    filteredData.splice(10, 0, myRank)
  }
  return (
    <EarningLayout>
      <div className={styles['ranking-wrapper']}>
        <h3>Rankings</h3>
        <div className={queryFiltersStyles['filters']}>
          <DateRangeFilter
            fromDate={fromDate}
            setFromDate={setFromDate}
            tillDate={tillDate}
            setTillDate={setTillDate}
          />
          <Button onClick={handleResetFilters} variant={'danger'}>
            Reset
          </Button>
        </div>
        <Table
          highlightId={user._id}
          query={{ status, error }}
          data={filteredData}
          headers={[
            {
              name: 'Rank',
              key: 'rank',
            },
            {
              name: 'Total Earnings',
              key: 'totalEarnings',
            },
            {
              name: 'Name',
              key: 'name',
            },
            {
              name: 'Email',
              key: 'email',
            },
          ]}
        ></Table>
      </div>
    </EarningLayout>
  )
}

export default MyRanking
