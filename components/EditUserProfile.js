import { useAuth } from '@/providers/AuthProvider'
import { EditStudentProfileEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'
import axios from 'axios'
import router from 'next/router'
import React, { useEffect } from 'react'
import { Spinner } from 'react-bootstrap'

const EditUserProfile = () => {
  const [data, setData] = React.useState({ name: '', phone: null })
  const [spinner, setSpinner] = React.useState(false)
  const auth = useAuth()

  useEffect(() => {
    setData({
      name: auth?.user?.name,
      phone: auth?.user?.phone,
    })
  }, [auth])

  const submitData = async (e) => {
    e.preventDefault()
    setSpinner(true)
    if (!data?.name || !data?.phone) {
      Toast('err', 'All fields are required')
      setSpinner(false)
      return
    }
    try {
      const res = await axios.put(
        EditStudentProfileEnd,
        {
          ...data,
        },
        {
          headers: {
            'precise-mentorship': localStorage.getItem('precise-mentorship'),
          },
        }
      )
      if (res.status === 200) {
        setSpinner(false)
        Toast('success', 'Profile Updated')
        auth?.getUserInfo(localStorage.getItem('precise-mentorship'))
        router.push('/user/my-profile')
      } else throw new Error(res?.data?.msg)
    } catch (error) {
      setSpinner(false)
      Toast(
        'err',
        error?.response?.data?.msg || 'Something went wrong! Try again later'
      )
    }
  }

  return (
    <div>
      <div className='login-form'>
        <h2>Edit Profile</h2>
        <form onSubmit={submitData}>
          <div className='form-group'>
            <label>Name*</label>
            <input
              type='text'
              className='form-control'
              placeholder='Enter your name'
              value={data?.name}
              onChange={(e) => setData({ ...data, name: e.target.value })}
            />
          </div>
          <div className='form-group'>
            <label>Phone*</label>
            <input
              type='number'
              className='form-control'
              placeholder='enter your phone number'
              value={data?.phone}
              onChange={(e) => setData({ ...data, phone: e.target.value })}
            />
          </div>
          <button type='submit'>
            Update {spinner && <Spinner animation='border' size='sm' />}
          </button>
        </form>
      </div>
    </div>
  )
}

export default EditUserProfile
