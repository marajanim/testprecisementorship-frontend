import StudentShell, { initialsOf } from '@/components/pm/student/StudentShell'
import withProtected from '@/hooks/withProtected'
import { useAuth } from '@/providers/AuthProvider'
import { GetNewOTPEnd, PutOTPEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'
import axios from 'axios'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { Spinner } from 'react-bootstrap'
import Swal from 'sweetalert2'

const MyProfile = () => {
  const auth = useAuth()
  const router = useRouter()

  const [otpSubmissionArea, setOtpSubmissionArea] = useState(true)
  const [spinner, setSpinner] = useState(false)
  const [submissionTime, setSubmissionTime] = useState(180)
  const [otp, setOtp] = useState('')
  const [otpSpinner, setOtpSpinner] = useState(false)

  // useEffect(() => {
  //   const token = localStorage.getItem('precise-mentorship')
  //   sentOtpRequest && SendNewOtp(token)
  // }, [sentOtpRequest])

  const SendNewOtp = async () => {
    setSpinner(true)
    try {
      const res = await axios.get(GetNewOTPEnd, {
        headers: {
          'precise-mentorship': localStorage.getItem('precise-mentorship'),
        },
      })

      if (res?.status === 200) {
        Swal.fire({
          title: 'Success!',
          text: 'New OTP sent. Please check your email inbox!',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#fe4a55',
        })
        // setOtpSubmissionArea(true)
        setSpinner(false)
        // setSubmissionTime(180)
      } else throw new Error(res?.data?.msg || 'Try again later')
    } catch (error) {
      Toast('err', error?.response?.data?.msg || 'Try again later')
      setSpinner(false)
    }
  }

  // useEffect(() => {
  //   submissionTime > 0 &&
  //     setTimeout(() => setSubmissionTime(submissionTime - 1), 1000)
  //   if (submissionTime === 0) setOtp('')
  // }, [submissionTime])

  const SubmitOtp = async () => {
    setOtpSpinner(true)

    try {
      const res = await axios.put(
        PutOTPEnd,
        {
          otp: otp,
        },
        {
          headers: {
            'precise-mentorship': localStorage.getItem('precise-mentorship'),
          },
        }
      )

      if (res?.status === 200) {
        auth.getUserInfo(localStorage.getItem('precise-mentorship'))
        Toast('Success', 'Account verified Successfully.')
        // setOtpSubmissionArea(false)
        setOtpSpinner(false)
        setOtp('')
      } else throw new Error(res?.data?.msg || 'Try again later')
    } catch (error) {
      Toast('err', error?.response?.data?.msg || 'Try again later')
      setOtpSpinner(false)
      setOtp('')
    }
  }

  const u = auth?.user || {}
  const card = { background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '24px', padding: '8px 24px 16px' }
  const h2 = { margin: '0', fontFamily: 'Inter, LiShamim, sans-serif', fontWeight: '800', fontSize: '20px', padding: '16px 0 4px' }
  const primaryBtn = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', height: '48px', padding: '0 24px', borderRadius: '999px', fontSize: '16px', fontWeight: '600', border: 'none', background: '#C9281E', color: '#FFFFFF', cursor: 'pointer', fontFamily: 'Inter, LiPurno, sans-serif' }
  const rows = [
    { label: 'Name', value: u.name },
    { label: 'Email', value: u.email },
    { label: 'Phone', value: u.phone },
    { label: 'Verified', value: u.verified ? 'Yes' : 'No' },
    { label: 'Member since', value: u.createdAt?.slice(0, 10) },
    { label: 'Affiliation code', value: u.affiliation_code || 'No code' },
  ]
  const Row = ({ label, value }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 0', borderBottom: '1px solid #ECE8F1' }}>
      <span style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '0' }}>
        <span style={{ fontSize: '13px', color: '#5C5668' }}>{label}</span>
        <span style={{ fontWeight: '600', overflowWrap: 'anywhere' }}>{value || '—'}</span>
      </span>
    </div>
  )

  return (
    <StudentShell active='profile'>
      <header className='pm-tbar' style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', marginBottom: '28px' }}>
        <h1 className='pm-pt' style={{ margin: '0', fontFamily: 'Inter, LiShamim, sans-serif', fontSize: '36px', lineHeight: '1.25', fontWeight: '800', letterSpacing: '-0.02em' }}>
          প্রোফাইল
        </h1>
      </header>
      <div className='pm-dg' style={{ display: 'grid', gridTemplateColumns: '360px minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
        <section style={{ background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '24px', padding: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', textAlign: 'center' }}>
          <span style={{ width: '96px', height: '96px', flexShrink: '0', borderRadius: '50%', background: 'linear-gradient(135deg, #EC3C31, #221638)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: '800' }}>
            {initialsOf(u.name)}
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '22px', fontWeight: '800' }}>{u.name}</span>
            {u.email && <span style={{ fontSize: '15px', color: '#5C5668', overflowWrap: 'anywhere' }}>{u.email}</span>}
          </span>
          <button type='button' className='pm-chip' onClick={() => router.push('/user/edit-profile')} style={{ ...primaryBtn, background: '#FFFFFF', color: '#C9281E', border: '1.5px solid #E9E1F1' }}>
            প্রোফাইল এডিট
          </button>
          <button type='button' className='pm-chip' onClick={() => router.push('/user/reset-password')} style={{ ...primaryBtn, background: 'transparent', color: '#5C5668', height: '40px', fontSize: '14px' }}>
            পাসওয়ার্ড বদলাও
          </button>
        </section>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: '0' }}>
          <section style={card}>
            <h2 style={h2}>ব্যক্তিগত তথ্য</h2>
            <div className='pm-pg2' style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: '32px' }}>
              {rows.map((r) => (
                <Row key={r.label} {...r} />
              ))}
            </div>
          </section>
          {u.rolls?.length > 0 && (
            <section style={card}>
              <h2 style={h2}>Rolls</h2>
              <div className='pm-pg2' style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: '32px' }}>
                {u.rolls.map((r, i) => (
                  <Row key={i} label={r?.course_title || r?.course || `Roll ${i + 1}`} value={r?.roll || (typeof r === 'object' ? Object.values(r).join(' · ') : String(r))} />
                ))}
              </div>
            </section>
          )}
          {!u.verified && (
            <section style={{ ...card, padding: '8px 24px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h2 style={h2}>অ্যাকাউন্ট ভেরিফাই করো</h2>
              <p style={{ margin: '0', color: '#5C5668', fontSize: '15px' }}>OTP পাঠানোর পর ৩ মিনিট পর্যন্ত কাজ করবে।</p>
              <button type='button' className='pm-bp' style={{ ...primaryBtn, alignSelf: 'flex-start' }} onClick={() => SendNewOtp()}>
                Send new OTP {spinner && <Spinner animation='border' size='sm' />}
              </button>
              <label htmlFor='otp' style={{ fontSize: '14px', fontWeight: '600', marginTop: '8px' }}>
                তোমার ইমেইলে পাঠানো OTP কোড
              </label>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input id='otp' className='pm-inp' type='text' inputMode='numeric' value={otp} onChange={(e) => setOtp(e.target.value)} placeholder='example 44231' style={{ flex: '1', minWidth: '180px', height: '52px', boxSizing: 'border-box', border: '1.5px solid #EFEAF4', borderRadius: '16px', background: '#FAF8FC', padding: '0 16px', fontFamily: 'Inter, LiPurno, sans-serif', fontSize: '16px', color: '#221638', outline: 'none' }} />
                <button type='button' className='pm-bp' style={primaryBtn} onClick={() => SubmitOtp()}>
                  Submit {otpSpinner && <Spinner animation='border' size='sm' />}
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </StudentShell>
  )
}

export default withProtected(MyProfile)
