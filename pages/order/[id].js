import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'
import withProtected from '@/hooks/withProtected'
import { useAuth } from '@/providers/AuthProvider'
import { useStatic } from '@/providers/StaticProvider'
import { CreateOrderEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'
import axios from 'axios'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { Form, Spinner } from 'react-bootstrap'

const allproviders = ['bkash', 'nagad', 'rocket']
const providersNumber = ['01521303174', '015213031745', '01727188405']
const OrderCreate = () => {
  const router = useRouter()
  const auth = useAuth()

  const [spinnerStatus, setSpinnerStatus] = React.useState(false)
  const [transactionId, setTransactionId] = React.useState('')
  const [provider, setProvider] = React.useState('bkash')
  const [phone, setPhone] = React.useState(null)
  const [myPhone, setMyPhone] = React.useState(null)
  // const [staticData, setStaticData] = React.useState({})

  const staticData = useStatic()

  useEffect(() => {
    setMyPhone(auth?.user?.phone)
  }, [auth])

  const handleOrder = async (e) => {
    e.preventDefault()
    if (!myPhone) {
      Toast('err', 'Personal phone number is required')
      return
    }
    if (!transactionId) {
      Toast('err', 'Transaction Id is required')
      return
    }
    if (!provider) {
      Toast('err', 'Payment provider Id is required')
      return
    }
    if (!phone) {
      Toast('err', 'Transaction phone number is required')
      return
    }

    // if (!auth?.user?._id) {
    //   router.push('/profile-authentication')
    //   return
    // }
    setSpinnerStatus(true)
    try {
      const res = await axios.post(
        CreateOrderEnd,
        {
          course_id: router?.query?.id,
          bkash_transaction_id: transactionId,
          payment_provider: provider,
          provider_number: phone,
          phone: myPhone,
        },
        {
          headers: {
            'precise-mentorship': localStorage.getItem('precise-mentorship'),
          },
        }
      )
      if (res.status === 200) {
        Toast('success', 'Order created!')
        window.open(res?.data?.redirect_link)
        router.push('/')
        setProvider('bkash')
        setPhone('null')
        setTransactionId('')
        setSpinnerStatus(false)
      } else throw new Error(res?.data?.msg)
    } catch (error) {
      Toast('err', error?.response?.data?.msg || 'Try again later!')
      setSpinnerStatus(false)
    }
  }

  return (
    <div>
      <Navbar />

      <div className='ptb-100'>
        <div className='mx-auto  row container  '>
          <h2 className='fw-bold '>Confirm Enrollment</h2>
          <form onSubmit={handleOrder} className='col-lg-6 col-md-8 col-sm-12 '>
            <div className='d-flex justify-content-start align-items-center flex-wrap'>
              <div className='d-flex justify-content-center align-items-center me-4'>
                <Form.Check
                  // label='Bkash'
                  name='provider'
                  type='radio'
                  id='0'
                  checked={provider === 'bkash' ? true : false}
                  inline
                  onChange={(e) => setProvider(allproviders[e.target.id])}
                />
                <img
                  src='/images/bkash.png'
                  alt=''
                  height='40px'
                  width='80px'
                />
              </div>
              <div className='d-flex justify-content-center align-items-center me-4'>
                <Form.Check
                  // label='Nagad'
                  inline
                  name='provider'
                  type='radio'
                  id='1'
                  checked={provider === 'nagad' ? true : false}
                  onChange={(e) => setProvider(allproviders[e.target.id])}
                />
                <img
                  src='/images/nagad.png'
                  alt=''
                  height='30px'
                  width='60px'
                />
              </div>

              <div className='d-flex justify-content-center align-items-center me-4'>
                <Form.Check
                  inline
                  // label='Rocket'
                  name='provider'
                  type='radio'
                  id='2'
                  checked={provider === 'rocket' ? true : false}
                  onChange={(e) => setProvider(allproviders[e.target.id])}
                />
                <img
                  src='/images/rocket.png'
                  alt=''
                  height='20px'
                  width='40px'
                />
              </div>
            </div>

            <h5 className='mt-4 mb-3  text-dark'>
              Please complete your{' '}
              <span className='text-danger fw-bold'>
                {provider.toUpperCase()}
              </span>{' '}
              payment to{' '}
              <span className='text-danger fw-bold'>
                {' '}
                {/* {
                  providersNumber[
                    provider === 'bkash' ? 0 : provider === 'nagad' ? 1 : 2
                  ]
                } */}
                {provider === 'bkash'
                  ? staticData?.data?.bkash_number
                  : provider === 'nagad'
                  ? staticData?.data?.nagad_number
                  : staticData?.data?.rocket_number}
              </span>
              , then fill up the from below{' '}
            </h5>

            <div className='form-group mt-3'>
              <label>Your personal number*</label>
              <input
                type='number'
                className='form-control'
                placeholder='enter your personal number'
                value={myPhone}
                onChange={(e) => setMyPhone(e.target.value)}
              />
            </div>
            <div className='form-group '>
              <label>{provider.toLocaleUpperCase()} Transaction Id*</label>
              <input
                type='text'
                className='form-control'
                placeholder='enter your transaction id'
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
              />
            </div>
            {/* <div className='form-group'>
            <label>Provider*</label>
            <select
              className='form-control'
              onChange={(e) => setProvider(e.target.value)}
            >
              <option value='bkash' selected>
                Bkash
              </option>
              <option value='nagad'>Nagad</option>
              <option value='rocket'>Rocket</option>
            </select>
          </div> */}
            <div className='form-group'>
              <label>{provider.toLocaleUpperCase()} number(Sent From)*</label>
              <input
                type='number'
                className='form-control'
                placeholder='enter number from where you sent money'
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <button
              type='submit'
              className=' default-btn pe-5 d-flex justify-content-center align-items-center'
            >
              Submit {spinnerStatus && <Spinner animation='border' size='sm' />}
            </button>
          </form>
          {/* <div className='col-lg-6 col-md-6 col-sm-12 my-4'>
          <h4 className='fw-bold'>Our numbers to send money</h4>
          <h5>
            <strong>1. Bkash Number:</strong> 01521303174
          </h5>
          <h5>
            <strong>2. Nagad Number:</strong> 015213031745
          </h5>
          <h5>
            <strong>3. Rocket Number:</strong> 01727188405
          </h5>
        </div> */}
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default withProtected(OrderCreate)
