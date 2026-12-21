import { API } from '@/api'
import Input from '@/components/admin/shared/Input'
import EarningLayout from '@/components/Layouts/EarningLayout/EarningLayout'
import DateRangeFilter, {
  getLastFriday,
  getNextThursday,
} from '@/components/QueryFilters/DateRangeFilter/DateRangeFilter'
import queryFiltersStyles from '@/components/QueryFilters/QueryFilters.module.css'
import Table from '@/components/ui/Table'
import styles from '@/pages/earning/my-earnings/MyEarnings.module.css'
import { useAuth } from '@/providers/AuthProvider'
import Toast from '@/utils/Toast'
import { format } from 'date-fns'
import { useState } from 'react'
import { Button, Dropdown, Modal, Spinner } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery } from 'react-query'


const EarningsTableFilters = ({ fromDate, setFromDate, tillDate, setTillDate, setFilterPaid }) => {
  const handleReset = () => {
    setFromDate(null)
    setTillDate(null)
    setFilterPaid(null)
  }

  const handleFilterPaidDropdown = (evKey, _) => {
    switch (evKey) {
      case 'None':
        setFilterPaid(null)
        break
      case 'Paid':
        setFilterPaid(true)
        break
      case 'Unpaid':
        setFilterPaid(false)
        break
      default:
        break
    }
  }

  return (
    <div className={queryFiltersStyles['filters']}>
      <DateRangeFilter fromDate={fromDate} setFromDate={setFromDate} tillDate={tillDate} setTillDate={setTillDate} />
      <Dropdown onSelect={handleFilterPaidDropdown}>
        <Dropdown.Toggle variant='danger'>Paid status</Dropdown.Toggle>
        <Dropdown.Menu>
          <Dropdown.Item eventKey={'None'}>None</Dropdown.Item>
          <Dropdown.Item eventKey={'Paid'}>Paid</Dropdown.Item>
          <Dropdown.Item eventKey={'Unpaid'}>Unpaid</Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
      <Button onClick={handleReset} variant='danger'>
        Reset
      </Button>
    </div>
  )
}

const REQUEST_PAYMENT_DEFAULT_VALUES = { bkash_number: '', amount: 0 }
const RequestPaymentModal = () => {
  const [open, setOpen] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: REQUEST_PAYMENT_DEFAULT_VALUES,
  })
  const { mutateAsync: requestPayment, isLoading } = useMutation({
    mutationFn: API.EARNING.REQUEST_PAYMENT,
  })

  const handleRequestPayment = async (formData) => {
    try {
      await requestPayment(formData)
      Toast('success', 'Requested Successfully')
      reset(REQUEST_PAYMENT_DEFAULT_VALUES)
      setOpen(false)
    } catch (err) {
      Toast('err', err.response.data.msg || err.message)
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} variant='danger' className={styles['btn-payment-request']}>
        Request Withdraw
      </Button>
      <Modal show={open} onHide={() => setOpen(false)}>
        <Modal.Header closeButton closeLabel='Close'>
          <Modal.Title>{'Request Withdraw Form'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleSubmit(handleRequestPayment)} className={styles['request-payment-form']}>
            <Input
              label={'Your bkash number'}
              className='mb-2'
              {...register('bkash_number', { required: true })}
              placeholder='Enter your bkash number'
              type='tel'
            />
            {errors.bkash_number && <span>{errors.bkash_number?.message}</span>}
            <Input
              className='mb-2'
              label={'Amount'}
              {...register('amount', { required: true, valueAsNumber: true })}
              placeholder='Specify the amount you want to withdraw'
              type='number'
            />
            {errors.bkash_number && <span>{errors.amount?.message}</span>}
            <Button type='submit' variant='danger'>
              {'Request Withdraw'}
              {isLoading && ' '}
              {isLoading && <Spinner animation='border' size='sm' />}
            </Button>
          </form>
        </Modal.Body>
      </Modal>
    </>
  )
}

const MyEarnings = () => {
  const [page, setPage] = useState(1)
  const [filterPaid, setFilterPaid] = useState(null)
  const [fromDate, setFromDate] = useState(getLastFriday())
  const [tillDate, setTillDate] = useState(getNextThursday())
  const { user } = useAuth()
  const { data, status, error } = useQuery({
    queryFn: API.EARNING.GET_EARNINGS,
    queryKey: [
      API.EARNING.GET_EARNINGS.name,
      {
        // ...(sort ? { sort } : {}),
        page,
        ...(fromDate ? { from: format(fromDate, 'yyyy-MM-dd') } : {}),
        ...(tillDate ? { till: format(tillDate, 'yyyy-MM-dd') } : {}),
        ...(filterPaid !== null ? { paid: filterPaid } : {}),
      },
      user?.email,
    ],
    retry: false,
  })

  return (
    <EarningLayout>
      <div className={styles['earnings-wrapper']}>
        <h3>My Earnings</h3>
        <div>
          <EarningsTableFilters
            tillDate={tillDate}
            setTillDate={setTillDate}
            fromDate={fromDate}
            setFromDate={setFromDate}
            setFilterPaid={setFilterPaid}
          />
          <div className={styles['totals-info']}>
            <span>
              <label>Total Earning:</label> {data?.data?.data?.life_time_income || 0}
            </span>
            <span>
              <label>Total Withdrawn:</label> {data?.data?.data?.total_paid_earnings || 0}
            </span>
            <span className={styles['wrapper-payment-request']}>
              <label>Account Balance: </label> <span>{data?.data?.data?.total_unpaid_earnings || 0}</span>
            </span>
            <span>
              <label>Total Earnings in this Period:</label> {data?.data?.data?.total_earning_within_time_range || 0}
            </span>
            {!!data?.data?.data?.total_unpaid_earnings && <RequestPaymentModal />}
          </div>

          <Table
            query={{ status, error }}
            data={
              data?.data?.data?.data.map((d) => ({
                ...d,
                date: format(new Date(d.updatedAt), 'yyyy-MMM-dd'),
                courseName: d.course_id?.title,
                studentName: d.code_user?.name,
                facebookLink: d.code_user?.facebook_link,
              })) || []
            }
            pagination={{
              page,
              setPage,
              totalPage: data?.data?.data?.total_page || 1,
              totalItemsCount: data?.data?.data?.total_documents || 0,
            }}
            headers={[
              { name: 'Date', key: 'date' },
              { name: 'Name', key: 'studentName' },
              { name: 'Facebook', key: 'facebookLink' },
              { name: 'Promo Code', key: 'promo_code' },
              { name: 'Course', key: 'courseName' },
              { name: 'Amount', key: 'amount' },
            ]}
          />
        </div>
      </div>
    </EarningLayout>
  )
}

export default MyEarnings
