import { useAuth } from '@/providers/AuthProvider'
import { AdminLoginEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { Spinner } from 'react-bootstrap'

const LoginForAdmin = () => {
  const router = useRouter()

  const [authValue, setAuthValue] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [spinner, setSpinner] = useState(false)
  const auth = useAuth()

  useEffect(() => {
    if (!auth.isAdminLoading && auth.admin?._id) {
      router.replace('/admin/dashboard')
    }
  }, [auth])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (authValue.email === '') {
      Toast('err', 'Please enter your email')
      return
    }
    if (authValue.password === '') {
      Toast('err', 'Please enter your password')
      return
    }

    setSpinner(true)
    try {
      const response = await axios.post(AdminLoginEnd, {
        email: authValue.email,
        password: authValue.password,
      })

      const session = response?.data?.['precise-mentorship']
      if (response.status === 200 && session?.admin?._id && session?.token) {
        localStorage.setItem(
          'precise-mentorship-admin',
          session.token
        )
        auth.setAdmin(session.admin)
        Toast('success', 'Successfully logged in as Admin')
        setSpinner(false)
        setAuthValue({
          email: '',
          password: '',
          rememberMe: false,
        })
        router.replace('/admin/dashboard')
      } else {
        throw new Error(
          response?.data?.msg || ' Something went wrong! Try again later.'
        )
      }
    } catch (error) {
      setSpinner(false)
      Toast(
        'err',
        error.response?.data?.msg || 'Something went wrong! Try again later.'
      )
      setAuthValue({
        email: '',
        password: '',
        rememberMe: false,
      })
    }
  }

  return (
    <div className='login-form'>
      <h2>Login As Admin</h2>
      <form onSubmit={handleSubmit}>
        <div className='form-group'>
          <label>Username or email</label>
          <input
            type='text'
            className='form-control'
            placeholder='Username or email'
            value={authValue?.email}
            onChange={(e) =>
              setAuthValue({ ...authValue, email: e.target.value })
            }
          />
        </div>

        <div className='form-group'>
          <label>Password</label>
          <input
            type='password'
            className='form-control'
            placeholder='Password'
            value={authValue?.password}
            onChange={(e) =>
              setAuthValue({ ...authValue, password: e.target.value })
            }
          />
        </div>

        <div className='lost-your-password-wrap'>
          <Link href='/admin/reset-password'>
            <a className='lost-your-password'>Lost your password?</a>
          </Link>
        </div>

        <button type='submit'>
          Log In {spinner && <Spinner animation='border' size='sm' />}
        </button>

        {/* <a
          className='w-100 mt-3 custom-login-btn'
          href={StudentSignInWithGoogle}
        >
          {' '}
          <FcGoogle
            style={{ height: '2rem', width: '2rem', marginRight: '5px' }}
          />
          Log in with Google
        </a>

        <a
          className='w-100 my-2 custom-login-btn'
          href={StudentSignInWithFacebook}
        >
          <IoLogoFacebook
            style={{ height: '2rem', width: '2rem', marginRight: '5px' }}
          />
          Log in with Facebook{' '}
        </a> */}
      </form>

      {/* <p className='text-center mt-2 mb-0'>
        <strong>OR</strong>{' '}
      </p> */}
    </div>
  )
}

export default LoginForAdmin
