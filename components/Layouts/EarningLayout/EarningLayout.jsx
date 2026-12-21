import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'
import styles from '@/components/Layouts/EarningLayout/EarningLayout.module.css'
import LinkTabBar from '@/components/Navigations/tab/LinksTabBar'
import { useAuth } from '@/providers/AuthProvider'
import { Spinner } from 'react-bootstrap'

const EarningLayout = ({ children }) => {
  const { user, isUserLoading } = useAuth()

  // Earning pages are only for students an admin allowed (Admin > Students).
  if (!user?.show_earnings) {
    return (
      <>
        <Navbar />
        <div className={`container text-center ${styles['layout']}`}>
          {isUserLoading ? <Spinner animation='border' /> : <p className='py-5'>This page is not available for your account.</p>}
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className={`container ${styles['layout']}`}>
        <LinkTabBar
          links={[
            { title: 'Rankings', href: '/earning/my-ranking' },
            { title: 'Earnings', href: '/earning/my-earnings' },
            { title: 'Withdrawals', href: '/earning/my-withdrawals' },
            { title: 'Earning Contests', href: '/earning/my-team' },
            { title: 'Locked Discounts', href: '/earning/my-discounts' },
          ]}
        />
        {children}
      </div>
      <Footer />
    </>
  )
}

export default EarningLayout
