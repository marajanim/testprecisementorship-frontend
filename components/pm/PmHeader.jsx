import React, { useState } from 'react'
import { useRouter } from 'next/router'
import A from '@/components/pm/A'
import { useAuth } from '@/providers/AuthProvider'

const pill = { display: 'flex', alignItems: 'center', gap: '8px', height: '40px', padding: '0 14px', borderRadius: '999px', textDecoration: 'none', fontSize: '15px', fontWeight: '500', color: '#221638' }
const pillActive = { ...pill, fontWeight: '600', color: '#C9281E', background: '#F5F1F9' }
const menuRow = { display: 'flex', alignItems: 'center', gap: '8px', height: '52px', padding: '0 12px', borderRadius: '14px', textDecoration: 'none', color: '#221638', fontWeight: '500', width: '100%', boxSizing: 'border-box', background: 'none', border: 'none', font: 'inherit', cursor: 'pointer' }
const primary = { display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap', height: '48px', padding: '0 22px', borderRadius: '999px', background: '#C9281E', color: '#FFFFFF', fontWeight: '600', textDecoration: 'none' }

export const Wordmark = ({ size = 'sm', dark = false }) => (
  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
    <img className={size === 'sm' ? 'pm-pmk' : ''} src='/images/pm/logo-mark.png' alt='' style={size === 'sm' ? { width: '36px', height: '36px', flexShrink: '0' } : { width: '46px', height: '46px', flexShrink: '0' }} />
    <span style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.05' }}>
      <span className={size === 'sm' ? 'pm-wpk' : ''} style={{ fontSize: size === 'sm' ? '13px' : '15px', fontWeight: '700', letterSpacing: '0.02em', color: dark ? '#F4A39C' : '#C9281E' }}>
        Precise
      </span>
      <span className={size === 'sm' ? 'pm-wmk' : ''} style={{ fontSize: size === 'sm' ? '19px' : '24px', fontWeight: '800', letterSpacing: '-0.01em', color: dark ? '#FFFFFF' : '#221638' }}>
        Mentorship
      </span>
    </span>
  </span>
)

// Site header of the redesign. `active` is 'home' | 'courses' | 'why' | 'login' | 'register'.
export default function PmHeader({ active = 'home' }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const router = useRouter()
  const auth = useAuth()
  const signedIn = Boolean(auth?.user?._id)

  const logout = () => {
    localStorage.removeItem('precise-mentorship')
    auth.setUser({})
    setMenuOpen(false)
    router.push('/')
  }

  const nav = [
    { key: 'home', href: '/', label: 'Home' },
    { key: 'courses', href: '/courses', label: 'Courses' },
    { key: 'why', href: '/#why-precise', label: 'কেন Precise?' },
  ]

  return (
    <header className='pm-hd' style={{ position: 'sticky', top: '0', zIndex: '20', padding: '16px 24px 0' }}>
      <div className='pm-hb' style={{ maxWidth: '1200px', margin: '0 auto', height: '68px', boxSizing: 'border-box', padding: '0 10px 0 18px', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '16px', borderRadius: '999px', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', border: '1px solid #ECE8F1', boxShadow: '0 10px 30px rgba(34,22,56,0.08)' }}>
        <A href='/' aria-label='Precise Mentorship home' style={{ display: 'flex', justifySelf: 'start', textDecoration: 'none' }}>
          <Wordmark />
        </A>
        <nav className='pm-desk' aria-label='Main' style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {nav.map((n) => (
            <A key={n.key} className='pm-np' href={n.href} aria-current={active === n.key ? 'page' : undefined} style={active === n.key ? pillActive : pill}>
              {n.label}
            </A>
          ))}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifySelf: 'end' }}>
          {signedIn ? (
            <>
              <button type='button' className='pm-np pm-desk' onClick={logout} style={{ ...pill, border: 'none', background: 'none', cursor: 'pointer', font: 'inherit', fontSize: '15px' }}>
                Logout
              </button>
              <A className='pm-bp pm-sb' href='/dashboard' style={primary}>
                আমার কোর্স{' '}
                <span aria-hidden='true' className='pm-hide-m'>
                  →
                </span>
              </A>
            </>
          ) : (
            <>
              <A className='pm-np pm-desk' href='/login' aria-current={active === 'login' ? 'page' : undefined} style={active === 'login' ? pillActive : pill}>
                Login
              </A>
              <A className='pm-bp pm-sb' href='/register' style={primary}>
                Register{' '}
                <span aria-hidden='true' className='pm-hide-m'>
                  →
                </span>
              </A>
            </>
          )}
          <button className='pm-mob' type='button' onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} style={{ width: '48px', height: '48px', border: 'none', background: '#F5F1F9', borderRadius: '999px', alignItems: 'center', justifyContent: 'center', color: '#C9281E', cursor: 'pointer', padding: '0' }}>
            <svg width='19' height='19' viewBox='0 0 24 24' aria-hidden='true'>
              <path fill='currentColor' d='M12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C22 4.92893 22 7.28595 22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22Z' opacity='.5'></path>
              <path fill='currentColor' d='M18.75 8C18.75 8.41421 18.4142 8.75 18 8.75H6C5.58579 8.75 5.25 8.41421 5.25 8C5.25 7.58579 5.58579 7.25 6 7.25H18C18.4142 7.25 18.75 7.58579 18.75 8Z'></path>
              <path fill='currentColor' d='M18.75 12C18.75 12.4142 18.4142 12.75 18 12.75H6C5.58579 12.75 5.25 12.4142 5.25 12C5.25 11.5858 5.58579 11.25 6 11.25H18C18.4142 11.25 18.75 11.5858 18.75 12Z'></path>
              <path fill='currentColor' d='M18.75 16C18.75 16.4142 18.4142 16.75 18 16.75H6C5.58579 16.75 5.25 16.4142 5.25 16C5.25 15.5858 5.58579 15.25 6 15.25H18C18.4142 15.25 18.75 15.5858 18.75 16Z'></path>
            </svg>
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className='pm-mob' style={{ maxWidth: '1200px', margin: '8px auto 0', padding: '8px', boxSizing: 'border-box', borderRadius: '24px', background: '#FFFFFF', border: '1px solid #ECE8F1', boxShadow: '0 18px 40px rgba(34,22,56,0.12)', flexDirection: 'column' }}>
          {nav.map((n) => (
            <A key={n.key} className='pm-np' href={n.href} onClick={() => setMenuOpen(false)} style={menuRow}>
              {n.label}
            </A>
          ))}
          {signedIn ? (
            <button type='button' className='pm-np' onClick={logout} style={menuRow}>
              Logout
            </button>
          ) : (
            <A className='pm-np' href='/login' onClick={() => setMenuOpen(false)} style={menuRow}>
              Login
            </A>
          )}
        </div>
      )}
    </header>
  )
}
