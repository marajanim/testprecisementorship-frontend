import Link from 'next/link'
import { Badge } from 'react-bootstrap'

const LockedCourseBundle = ({ courses }) => {
  return (
    <>
      {courses?.length > 0 ? (
        courses?.map((c, idx) => {
          // const link =
          //   c.type === 'course'
          //     ? `/course/${c?.short_id}`
          //     : `/bundle/${c?.short_id}`

          const link = `${process.env.NEXT_PUBLIC_Frontend_URI}/${c.type}/${c.short_id}?order_id=${c.order_id}`

          return (
            <div className='' key={idx}>
              <div className='single-courses-item-box'>
                <div
                  className='courses-image d-flex justify-content-center align-items-center'
                  style={{ height: '384px', overflow: 'hidden' }}
                >
                  <Link href={link}>
                    <a className='d-flex' style={{ height: '100%' }}>
                      <img
                        src={c.banner || '/images/courses/courses13.jpg'}
                        alt='image'
                        style={{
                          width: '100%',
                          objectFit: 'cover',
                          marginBlock: 'auto',
                        }}
                      />
                    </a>
                  </Link>
                </div>
                <div className='courses-content' style={{ height: '12rem' }}>
                  <h3>
                    <Link href={link}>
                      <a>{c?.title}</a>
                    </Link>
                  </h3>
                  <h3 className='text-center my-3'>BDT {c?.price}</h3>
                  <div>
                    {c.type === 'bundle' && <Badge bg='info'>Bundle</Badge>}
                  </div>
                </div>

                <div className='btn-box my-2'>
                  <Link href={link}>
                    <a className='default-btn w-100'>
                      Complete Payment
                      {c.payable_amount && ` (${c?.payable_amount}) Tk`}
                    </a>
                  </Link>
                </div>
              </div>
            </div>
          )
        })
      ) : (
        <h3 className='fw-bold'>No Course found!</h3>
      )}
    </>
  )
}

export default LockedCourseBundle
