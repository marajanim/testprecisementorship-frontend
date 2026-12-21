import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/providers/AuthProvider'
import { ADMIN_ICONS, TOPBAR_ICONS } from '@/components/pm/admin/adminIcons'

// Admin panel frame from the redesign boards (ADash, ACoursesCollapsed,
// ACoursesTablet, AMenuMobile): grouped sidebar with icons, sticky top bar with
// breadcrumb + account menu. Desktop can collapse the menu to icons (saved in
// localStorage); 768-1023px always shows icons; under 768px it is a drawer.
// Page content is rendered inside .pmx-keep so the old admin pages keep their
// own styles until each one is redesigned.

export const ADMIN_NAV = [
  { group: 'Overview', items: [{ name: 'Dashboard', path: '/admin/dashboard' }] },
  {
    group: 'Catalog',
    items: [
      { name: 'Courses', path: '/admin/courses' },
      { name: 'Add-ons', path: '/admin/addons' },
      { name: 'Exams', path: '/admin/exams' },
    ],
  },
  {
    group: 'Sales',
    items: [
      { name: 'Orders', path: '/admin/orders' },
      { name: 'Students', path: '/admin/students' },
      { name: 'Promotion', path: '/admin/promotion' },
    ],
  },
  {
    group: 'Affiliates',
    items: [
      { name: 'Payment Requests', path: '/admin/payment-requests' },
      { name: 'Affiliate Earning', path: '/admin/affiliate-earning' },
      { name: 'Affiliate Balance', path: '/admin/affiliate-balance' },
    ],
  },
  { group: 'Website', items: [{ name: 'Site', path: '/admin/site' }] },
]

const Svg = ({ svg }) => <span style={{ flexShrink: 0, display: 'flex' }} dangerouslySetInnerHTML={{ __html: svg || '' }} />

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'A'

export const findNav = (pathname = '') => {
  for (const g of ADMIN_NAV) for (const i of g.items) if (pathname === i.path || pathname.startsWith(i.path + '/')) return { group: g.group, item: i }
  return null
}

function AccountMenu({ admin }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const router = useRouter()
  const auth = useAuth()
  useEffect(() => {
    if (!open) return undefined
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  const logout = () => {
    localStorage.removeItem('precise-mentorship-admin')
    auth.setAdmin({ role: [] })
    router.push('/admin')
  }
  const item = { display: 'flex', alignItems: 'center', width: '100%', height: '40px', padding: '0 12px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, color: '#221638', textDecoration: 'none', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type='button'
        className='pma-ib'
        aria-label='Admin account'
        aria-haspopup='menu'
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '44px', padding: '0 6px 0 4px', borderRadius: '999px', border: '1px solid #ECE8F1', background: '#FFFFFF', cursor: 'pointer', font: '600 14px Inter, sans-serif', color: '#221638' }}
      >
        <span aria-hidden='true' style={{ flexShrink: 0, width: '34px', height: '34px', borderRadius: '50%', background: '#221638', color: '#FFFFFF', fontSize: '12px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {initials(admin?.name)}
        </span>
        <span className='pma-hide-m'>{admin?.name || 'Admin'}</span>
        <span style={{ display: 'flex', color: '#716B7D' }} dangerouslySetInnerHTML={{ __html: TOPBAR_ICONS.caret }} />
      </button>
      {open && (
        <div role='menu' style={{ position: 'absolute', right: 0, top: '52px', minWidth: '200px', background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '16px', padding: '6px', boxShadow: '0 18px 40px rgba(34,22,56,0.14)', zIndex: 60 }}>
          <Link href='/admin/admin-profile'>
            <a role='menuitem' className='pma-mi' style={item}>
              Profile
            </a>
          </Link>
          <a role='menuitem' className='pma-mi' href='/' style={item}>
            View site
          </a>
          <button type='button' role='menuitem' className='pma-mi' style={{ ...item, color: '#C9281E' }} onClick={logout}>
            Log out
          </button>
        </div>
      )}
    </div>
  )
}

export default function AdminShell({ children, admin }) {
  const { pathname } = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const here = findNav(pathname)

  useEffect(() => {
    setCollapsed(localStorage.getItem('pm-admin-collapsed') === '1')
  }, [])
  useEffect(() => setDrawer(false), [pathname])
  const toggle = () => {
    localStorage.setItem('pm-admin-collapsed', collapsed ? '0' : '1')
    setCollapsed(!collapsed)
  }

  return (
    <div className={`pmx pma ${collapsed ? 'pma-col' : ''} ${drawer ? 'pma-open' : ''}`} style={{ background: '#F5F8FD', minHeight: '100vh', overflowX: 'clip' }}>
      <div className='pma-lay' style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', minHeight: '100vh' }}>
        <aside className='pma-side' aria-label='Admin menu' style={{ position: 'sticky', top: 0, height: '100vh', width: '268px', boxSizing: 'border-box', background: '#FFFFFF', borderRight: '1px solid #ECE8F1', display: 'flex', flexDirection: 'column', padding: '18px 14px', overflow: 'hidden auto' }}>
          <div className='pma-brand' style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', padding: '2px 4px 10px' }}>
            <Link href='/admin/dashboard'>
              <a aria-label='Admin home' style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
                <img src='/images/pm/logo-mark.png' alt='' style={{ width: '38px', height: '38px', flexShrink: 0 }} />
                <span className='pma-lbl' style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                  <span style={{ fontSize: '16px', fontWeight: 800, color: '#221638' }}>Precise Mentorship</span>
                  <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', color: '#C9281E' }}>ADMIN PANEL</span>
                </span>
              </a>
            </Link>
            <button type='button' className='pma-close pma-ib' aria-label='Close menu' onClick={() => setDrawer(false)} style={{ display: 'none', width: '40px', height: '40px', borderRadius: '12px', alignItems: 'center', justifyContent: 'center', color: '#5C5668', cursor: 'pointer', background: 'none', border: 'none' }}>
              <Svg svg={ADMIN_ICONS.Close} />
            </button>
          </div>
          <nav aria-label='Admin sections' style={{ display: 'flex', flexDirection: 'column' }}>
            {ADMIN_NAV.map((g) => (
              <div key={g.group} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className='pma-lbl' style={{ padding: '14px 12px 6px', fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#716B7D' }}>
                  {g.group}
                </span>
                <span className='pma-gd' aria-hidden='true' style={{ height: '1px', margin: '10px 14px', background: '#ECE8F1' }} />
                {g.items.map((i) => {
                  const active = here?.item?.path === i.path
                  return (
                    <Link href={i.path} key={i.path}>
                      <a
                        className={active ? 'pma-si pma-on' : 'pma-si'}
                        title={i.name}
                        aria-current={active ? 'page' : undefined}
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', height: '44px', padding: '0 12px', borderRadius: '12px', textDecoration: 'none', whiteSpace: 'nowrap', fontSize: '15px', fontWeight: active ? 700 : 600, background: active ? '#221638' : 'transparent', color: active ? '#FFFFFF' : '#5C5668' }}
                      >
                        <Svg svg={ADMIN_ICONS[i.name]} />
                        <span className='pma-lbl'>{i.name}</span>
                      </a>
                    </Link>
                  )
                })}
              </div>
            ))}
          </nav>
          <div style={{ marginTop: 'auto', paddingTop: '14px', borderTop: '1px solid #ECE8F1', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <a className='pma-si' href='/' title='View site' style={{ display: 'flex', alignItems: 'center', gap: '12px', height: '44px', padding: '0 12px', borderRadius: '12px', textDecoration: 'none', whiteSpace: 'nowrap', fontSize: '15px', fontWeight: 600, color: '#5C5668' }}>
              <Svg svg={ADMIN_ICONS['View site']} />
              <span className='pma-lbl'>View site</span>
            </a>
            <button type='button' className='pma-si pma-ctog' title={collapsed ? 'Expand menu' : 'Collapse menu'} onClick={toggle} style={{ display: 'flex', alignItems: 'center', gap: '12px', height: '44px', padding: '0 12px', borderRadius: '12px', whiteSpace: 'nowrap', fontSize: '15px', fontWeight: 600, color: '#5C5668', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', width: '100%' }}>
              <span className='pma-cic' style={{ flexShrink: 0, display: 'flex' }} dangerouslySetInnerHTML={{ __html: ADMIN_ICONS['Collapse menu'] }} />
              <span className='pma-lbl'>{collapsed ? 'Expand menu' : 'Collapse menu'}</span>
            </button>
          </div>
        </aside>
        <button type='button' className='pma-scrim' aria-label='Close menu' tabIndex={-1} onClick={() => setDrawer(false)} style={{ display: 'none', position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.4)', border: 'none', zIndex: 65 }} />

        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <header style={{ position: 'sticky', top: 0, zIndex: 40, background: 'rgba(245,248,253,0.92)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #ECE8F1' }}>
            <div className='pma-hd' style={{ height: '68px', boxSizing: 'border-box', padding: '0 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
              <span className='pma-dtop' style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#716B7D' }}>
                {here?.group || 'Admin'}
                <span style={{ display: 'flex' }} dangerouslySetInnerHTML={{ __html: TOPBAR_ICONS.crumb }} />
                <span style={{ fontWeight: 700, color: '#221638' }}>{here?.item?.name || ''}</span>
              </span>
              <span className='pma-mtop' style={{ display: 'none', alignItems: 'center', gap: '10px' }}>
                <button type='button' className='pma-ib' aria-label='Open menu' aria-expanded={drawer} onClick={() => setDrawer(true)} style={{ width: '44px', height: '44px', borderRadius: '12px', border: '1px solid #ECE8F1', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#221638', cursor: 'pointer' }}>
                  <span style={{ display: 'flex' }} dangerouslySetInnerHTML={{ __html: TOPBAR_ICONS.menu }} />
                </button>
                <Link href='/admin/dashboard'>
                  <a aria-label='Admin home' style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
                    <img src='/images/pm/logo-mark.png' alt='' style={{ width: '32px', height: '32px' }} />
                    <span style={{ display: 'inline-flex', alignItems: 'center', height: '24px', padding: '0 10px', borderRadius: '999px', background: '#221638', color: '#FFFFFF', fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap' }}>Admin</span>
                  </a>
                </Link>
              </span>
              <AccountMenu admin={admin} />
            </div>
          </header>
          <main className='pma-main' style={{ flex: 1, minWidth: 0, padding: '32px 40px 56px', boxSizing: 'border-box' }}>
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
