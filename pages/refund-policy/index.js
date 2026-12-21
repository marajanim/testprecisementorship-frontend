import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'
import styles from '@/styles/RefundPolicy.module.css'

export default function RefundPolicy() {
  return (
    <>
      <Navbar />
      <div className={`container my-4 ${styles['wrapper']}`}>
        <h1>Refund & Cancellation Policy</h1>
        <p>
          If you are ordering our course or any of our services, you have
          complete right to know about the refund policy that we offer.
        </p>
        <p>
          We don't offer any refund or cancellation for our course or digital
          products once purchased. Once an order is placed, no refund is issued.
          So before purchasing anything from our website, carefully check the
          all details about the product.
        </p>

        <p>
          If you have any questions then you can contact us via our Email,
          Facebook page, or Call.
        </p>

        <div className={styles['links']}>
          <div className={styles['link-wrapper']}>
            <span>Email: </span>
            <a target='_blank' href='mailto:hello@rahatnoman.com'>
              hello@rahatnoman.com
            </a>
          </div>
          <div className={styles['link-wrapper']}>
            <span>Email: </span>
            <a target='_blank' href='mailto:precisementorship@gmail.com'>
              precisementorship@gmail.com
            </a>
          </div>
          <div className={styles['link-wrapper']}>
            <span>Facebook Page: </span>
            <a
              target='_blank'
              href='https://www.facebook.com/precisementorshipbd'
            >
              https://www.facebook.com/precisementorshipbd
            </a>
          </div>
          <div className={styles['link-wrapper']}>
            <span>Contact: </span>
            <a target='_blank' href='tel:+8801709275846'>
              +8801709275846
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
