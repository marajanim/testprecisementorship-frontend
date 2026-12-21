import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import DateRangeFilter, {
  getLastFriday,
  getNextThursday,
} from '@/components/QueryFilters/DateRangeFilter/DateRangeFilter'
import queryFiltersStyles from '@/components/QueryFilters/QueryFilters.module.css'
import Input from '@/components/ui/Input'
import Table from '@/components/ui/Table'
import { format } from 'date-fns'
import { useRef, useState } from 'react'
import { Button } from 'react-bootstrap'
import { useQuery } from 'react-query'
import Select from 'react-select'


const SORTING_OPTIONS = [
  {
    value: 'asc',
    label: 'Ascending',
  },
  {
    value: 'dsc',
    label: 'Descending',
  },
]

const AffiliateEarning = () => {
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState(null)
  const [fromDate, setFromDate] = useState(getLastFriday())
  const [tillDate, setTillDate] = useState(getNextThursday())
  const [minAmount, setMinAmount] = useState()
  const [maxAmount, setMaxAmount] = useState()

  const minInputRef = useRef()
  const maxInputRef = useRef()
  const handleResetFilters = () => {
    setPage(1)
    setSort(null)
    setFromDate(null)
    setTillDate(null)
    setMinAmount(null)
    setMaxAmount(null)

    if (minInputRef.current?.value) minInputRef.current.value = ''
    if (maxInputRef.current?.value) maxInputRef.current.value = ''
  }

  const { data, status, error } = useQuery({
    queryFn: API.ADMINS.GET_AFFILIATE_EARNING_LIST,
    queryKey: [
      API.ADMINS.GET_AFFILIATE_EARNING_LIST.name,
      {
        page,
        ...(fromDate ? { from: format(fromDate, 'yyyy-MM-dd') } : {}),
        ...(tillDate ? { till: format(tillDate, 'yyyy-MM-dd') } : {}),
        ...(minAmount ? { min_amount: parseInt(minAmount) } : {}),
        ...(maxAmount ? { max_amount: parseInt(maxAmount) } : {}),
        ...(sort !== null ? { sort } : {}),
      },
    ],
    retry: false,
  })

  return (
    <AdminLayout>
      <div>
        <h2>Affiliate Earning List</h2>
        <div>
          <div className={queryFiltersStyles['filters']}>
            <DateRangeFilter
              fromDate={fromDate}
              setFromDate={setFromDate}
              tillDate={tillDate}
              setTillDate={setTillDate}
            />
            <span className={queryFiltersStyles['break']}></span>
            <div className={queryFiltersStyles['amount-wrapper']}>
              <span>Min Amount</span>
              <Input
                ref={minInputRef}
                type='number'
                name='min_amount'
                onChange={(e) => setMinAmount(e.target.value)}
              />
            </div>
            <div className={queryFiltersStyles['amount-wrapper']}>
              <span>Max Amount</span>
              <Input
                ref={maxInputRef}
                type='number'
                name='max_amount'
                onChange={(e) => setMaxAmount(e.target.value)}
              />
            </div>
            <Select
              placeholder='Sort by'
              theme={(theme) => {
                const bodyStyles = window?.getComputedStyle(document?.body)
                const primary =
                  bodyStyles?.getPropertyValue('--primaryColor') || '#ec3c31'
                const primary50 =
                  bodyStyles?.getPropertyValue('--primaryColor50') || '#ff9380'
                const primary25 =
                  bodyStyles?.getPropertyValue('--primaryColor25') || '#fdebe8'
                return {
                  ...theme,
                  colors: {
                    ...theme.colors,
                    primary,
                    primary50,
                    primary25,
                  },
                }
              }}
              classNames={{
                control: () => queryFiltersStyles['select-control'],
                menu: () => queryFiltersStyles['select-menu'],
              }}
              onChange={(newValue, _) => {
                setSort(newValue.value)
              }}
              options={SORTING_OPTIONS}
            />
            <Button variant='danger' onClick={handleResetFilters}>
              Reset
            </Button>
          </div>
          <Table
            query={{ status, error }}
            pagination={{
              page,
              setPage,
              totalPage: data?.data?.data?.total_page || 1,
            }}
            headers={[
              { name: 'Rank', key: 'rank' },
              { name: 'Name', key: 'name' },
              { name: 'Email', key: 'email' },
              { name: 'Total Earnings', key: 'totalEarnings' },
            ]}
            data={data?.data.data.data || []}
          />
        </div>
      </div>
    </AdminLayout>
  )
}

export default AffiliateEarning
