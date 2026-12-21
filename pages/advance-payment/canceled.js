import { IoAlertCircle } from 'react-icons/io5'
import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'
import styles from '@/styles/payment.module.css'

const Cancelled = ({}) => {
  return (
    <>
      <Navbar />
      <div className={styles['wrapper']}>
        <p className={styles['cancelled-message']}>
          <span>
            <IoAlertCircle size={28} />
          </span>{' '}
          Payment Canceled
        </p>
      </div>
      <Footer />
    </>
  )
}

export default Cancelled
