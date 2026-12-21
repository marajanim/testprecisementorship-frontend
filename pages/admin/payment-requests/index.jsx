import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import PaymentRequestResolve from '@/components/admin/modals/PaymentRequestResolve'
import Table from '@/components/ui/Table'
import { format } from 'date-fns'
import { useState } from 'react'
import { useQuery } from 'react-query'


const PaymentRequests = () => {
  const [page, setPage] = useState(1)
  const { data, status, error } = useQuery({
    queryFn: API.ADMINS.GET_PAYMENT_REQUESTS,
    queryKey: [API.ADMINS.GET_PAYMENT_REQUESTS.name, { page }],
  })

  console.log(data?.data?.data?.data || [])

  return (
    <AdminLayout>
      <div>
        <h3>Payment Requests</h3>
        <Table
          data={
            data?.data?.data?.data?.map((d) => {
              return {
                ...d,
                date: format(new Date(d.createdAt), 'yyyy-MMM-dd'),
              }
            }) || []
          }
          query={{ status, error }}
          pagination={{
            page,
            setPage,
            totalPage: data?.data?.data?.total_page || 1,
          }}
          headers={[
            { name: 'Name', key: 'student_id.name' },
            { name: 'Email', key: 'student_id.email' },
            { name: 'Phone', key: 'student_id.phone' },
            { name: 'Amount', key: 'amount' },
            { name: 'Bkash', key: 'bkash_number' },
            { name: 'Date', key: 'date' },
            { name: 'Disbursement Request', key: 'disbursement_request' },
            { name: 'Payment Requested', key: 'payment_requested' },
          ]}
          actions={[
            {
              name: 'Payment Done',
              wrapper: PaymentRequestResolve,
            },
          ]}
        ></Table>
      </div>
    </AdminLayout>
  )
}

export default PaymentRequests
