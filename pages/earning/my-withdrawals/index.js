import { API } from '@/api'
import EarningLayout from '@/components/Layouts/EarningLayout/EarningLayout'
import DateRangeFilter, {
  getLastFriday,
  getNextThursday,
} from '@/components/QueryFilters/DateRangeFilter/DateRangeFilter'
import queryFiltersStyles from '@/components/QueryFilters/QueryFilters.module.css'
import Table from '@/components/ui/Table'
import styles from '@/pages/earning/my-withdrawals/MyWithdrawals.module.css'
import { format } from 'date-fns'
import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { useQuery } from 'react-query'


const MyWithdrawals = () => {
  const [page, setPage] = useState(1)
  const [fromDate, setFromDate] = useState(getLastFriday())
  const [tillDate, setTillDate] = useState(getNextThursday())

  const { data, status, error } = useQuery({
    queryFn: API.EARNING.GET_MY_WITHDRAWALS,
    queryKey: [
      API.EARNING.GET_MY_WITHDRAWALS.name,
      {
        page,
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

  const modifiedData =
    data?.data?.data?.data?.map((d) => {
      return {
        ...d,
        paid: d.paid === true ? 'true' : 'false',
        date: format(new Date(d.createdAt || d.updatedAt), 'yyyy-MMM-dd'),
      }
    }) || []

  return (
    <EarningLayout>
      <h2>My Withdrawals</h2>
      <div className={styles['wrapper']}>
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
          query={{ status, error }}
          data={modifiedData}
          pagination={{
            page,
            setPage,
            totalPage: data?.data?.data?.total_page || 1,
            totalItemsCount: data?.data?.data?.total_documents || 0,
          }}
          headers={[
            {
              name: 'Amount',
              key: 'amount',
            },
            {
              name: 'Date',
              key: 'date',
            },
            {
              name: 'Paid',
              key: 'paid',
            },
            // {
            //   name: 'TransactionID',
            //   key: 'transaction_id',
            // },
          ]}
        ></Table>
      </div>
    </EarningLayout>
  )
}

export default MyWithdrawals
