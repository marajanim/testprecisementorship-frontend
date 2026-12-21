import { API } from '@/api'
import EarningLayout from '@/components/Layouts/EarningLayout/EarningLayout'
import Button from '@/components/ui/Button'
import Table from '@/components/ui/Table'
import styles from '@/pages/earning/my-discounts/MyLockedDiscounts.module.css'
import earningStyles from '@/pages/earning/my-earnings/MyEarnings.module.css'
import { format } from 'date-fns'
import { useState } from 'react'
import { useQuery } from 'react-query'

const MyDiscount = () => {
  const [page, setPage] = useState(1)
  const [advanced, setAdvanced] = useState(null)
  const { data, status, error } = useQuery({
    queryFn: API.PAYMENT.GET_DISCOUNTS,
    queryKey: [
      API.PAYMENT.GET_DISCOUNTS.name,
      {
        page,
        type: 'referer',
        ...(advanced ? { advanced } : {}),
      },
    ],
    retry: false,
  })

  return (
    <EarningLayout>
      <div className={earningStyles['earnings-wrapper']}>
        <h3>Locked Discounts</h3>
        <div>
          <Table
            query={{ status, error }}
            data={
              data?.data?.map((d) => ({
                ...d,
                expires_on: format(new Date(d.expires_on), 'dd-MMM-yyyy'),
                payment_button: (
                  <Button
                    onClick={() => {
                      console.log(d.details.course_id)
                      if (
                        !d.details.course_id.type ||
                        !d.details.course_id.short_id
                      )
                        return
                      const link = `${process.env.NEXT_PUBLIC_Frontend_URI}/${d.details.course_id.type}/${d.details.course_id.short_id}?order_id=${d.short_id}`
                      navigator.clipboard.writeText(link)
                    }}
                  >
                    Copy Link
                  </Button>
                ),
              })) || []
            }
            customFilterElement={
              <div className={styles['checkbox']}>
                <input
                  id='advanced'
                  type='checkbox'
                  onChange={(e) => setAdvanced(e.target.checked)}
                />
                <label htmlFor='advanced'>Paid Advance</label>
              </div>
            }
            pagination={{
              page,
              setPage,
              totalPage: data?.total_page || 1,
              totalItemsCount: data?.total_documents || 0,
            }}
            headers={[
              { name: 'Name', key: 'student_id.name' },
              { name: 'Email', key: 'student_id.email' },
              { name: 'Fb Link', key: 'student_id.facebook_link' },
              { name: 'Paid Advance', key: 'advance_payment' },
              { name: 'Earning', key: 'referral_earning' },
              { name: 'Due', key: 'payable_amount' },
              { name: 'Payment Link', key: 'payment_button' },
            ]}
          />
        </div>
      </div>
    </EarningLayout>
  )
}

export default MyDiscount
