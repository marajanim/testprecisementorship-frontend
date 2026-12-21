import React, { useEffect } from 'react'
import { useRouter } from 'next/router'
import A from '@/components/pm/A'
import { Wordmark } from '@/components/pm/PmHeader'
import { NAV_ICONS, TAB_ICONS } from '@/components/pm/student/navIcons'
import { useAuth } from '@/providers/AuthProvider'

export const initialsOf = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')

const navItem = { display: 'flex', alignItems: 'center', gap: '8px', height: '42px', padding: '0 16px', borderRadius: '999px', textDecoration: 'none', fontSize: '15px', fontWeight: '600', whiteSpace: 'nowrap', color: '#5C5668' }
const navOn = { ...navItem, background: '#F5F1F9', color: '#C9281E' }
const tabItem = { flex: '1', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', padding: '8px 0', textDecoration: 'none', fontSize: '12px', fontWeight: '600', color: '#716B7D', background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer' }
const tabOn = { ...tabItem, fontWeight: '700', color: '#C9281E' }

// Signed-in student layout: top bar, and a tab bar on phones. `active` is 'dashboard' | 'courses' | 'earnings' | 'profile'.
export default function StudentShell({ active, children, wide = false, requireUser = true }) {
  const { user, isUserLoading, setUser } = useAuth()
  const router = useRouter()
  const signedIn = Boolean(user?._id)

  useEffect(() => {
    if (requireUser && !isUserLoading && !signedIn) router.replace('/login')
  }, [isUserLoading, signedIn])

  const logout = () => {
    localStorage.removeItem('precise-mentorship')
    setUser({})
    router.push('/')
  }

  const nav = [
    { key: 'dashboard', href: '/dashboard', label: 'Dashboard', icon: NAV_ICONS.dash, tab: 'Home', tabIcon: TAB_ICONS.home },
    { key: 'courses', href: '/my-courses', label: 'My Courses', icon: NAV_ICONS.courses, tab: 'Courses', tabIcon: TAB_ICONS.courses },
    ...(user?.show_earnings ? [{ key: 'earnings', href: '/earning/my-earnings', label: 'Earnings', icon: NAV_ICONS.quizzes, tab: 'Earnings', tabIcon: TAB_ICONS.quizzes }] : []),
  ]

  return (
    <div className='pmx pmx-student' style={{ background: '#FFFFFF', minWidth: '320px' }}>
      <div style={{ minHeight: '100vh', background: '#FAF8FC' }}>
        <header style={{ position: 'sticky', top: '0', zIndex: '20', background: 'rgba(255,255,255,0.95)', borderBottom: '1px solid #ECE8F1', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}>
          <div className='pm-tnav' style={{ maxWidth: '1360px', margin: '0 auto', height: '72px', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <A href='/' aria-label='Precise Mentorship home' style={{ display: 'flex', textDecoration: 'none' }}>
              <Wordmark />
            </A>
            <nav className='pm-hide-m' aria-label='Student' style={{ display: 'flex', gap: '4px' }}>
              {nav.map((n) => (
                <A key={n.key} className={active === n.key ? '' : 'pm-navi'} href={n.href} aria-current={active === n.key ? 'page' : undefined} style={active === n.key ? navOn : navItem}>
                  <span style={{ display: 'flex' }}>{n.icon}</span>
                  {n.label}
                </A>
              ))}
            </nav>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <A className='pm-hide-m pm-chip' href='/courses' style={{ display: 'flex', alignItems: 'center', height: '40px', padding: '0 16px', borderRadius: '999px', border: '1.5px solid #E9E1F1', color: '#C9281E', fontSize: '14px', fontWeight: '700', textDecoration: 'none' }}>
                সব কোর্স
              </A>
              {signedIn && (
                <button type='button' className='pm-hide-m pm-navi' onClick={logout} style={{ ...navItem, border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: '14px' }}>
                  Logout
                </button>
              )}
              <A href='/user/my-profile' aria-label='Profile' style={{ display: 'flex', borderRadius: '50%' }}>
                {user?.image ? (
                  <img src={user.image} alt='' style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ width: '44px', height: '44px', flexShrink: '0', borderRadius: '50%', background: 'linear-gradient(135deg, #EC3C31, #221638)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: '700' }}>
                    {initialsOf(user?.name) || '•'}
                  </span>
                )}
              </A>
            </div>
          </div>
        </header>
        <main className='pm-mainp' style={{ maxWidth: wide ? '1360px' : '1360px', margin: '0 auto', boxSizing: 'border-box', padding: '40px 40px 64px' }}>
          {children}
          <nav className='pm-mob' aria-label='Student' style={{ position: 'sticky', bottom: '0', margin: '24px -16px -110px', padding: '6px 8px 14px', background: 'rgba(255,255,255,0.96)', borderTop: '1px solid #ECE8F1', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', zIndex: '15' }}>
            {nav.map((n) => (
              <A key={n.key} href={n.href} aria-current={active === n.key ? 'page' : undefined} style={active === n.key ? tabOn : tabItem}>
                <span style={{ width: '48px', height: '30px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: active === n.key ? '#E9E1F1' : 'transparent' }}>{n.tabIcon}</span>
                {n.tab}
              </A>
            ))}
            <A href='/user/my-profile' aria-current={active === 'profile' ? 'page' : undefined} style={active === 'profile' ? tabOn : tabItem}>
              <span style={{ width: '48px', height: '30px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: active === 'profile' ? '#E9E1F1' : 'transparent' }}>{TAB_ICONS.profile}</span>
              Profile
            </A>
          </nav>
        </main>
      </div>
    </div>
  )
}
