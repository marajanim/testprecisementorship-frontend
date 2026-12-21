import { IoCloseCircleSharp } from 'react-icons/io5'
import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'
import styles from '@/styles/payment.module.css'

const Failed = ({}) => {
  return (
    <>
      <Navbar />
      <div className={styles['wrapper']}>
        <p className={styles['failed-message']}>
          <span>
            <IoCloseCircleSharp size={28} />
          </span>{' '}
          Payment Failed!
        </p>
      </div>
      <Footer />
    </>
  )
}

export default Failed
