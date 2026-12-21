import { API } from '@/api'
import styles from '@/components/Home/Home.module.css'
import { useState } from 'react'
import { useQuery } from 'react-query'

const INITIAL_COUNT = 6

const Testimonial = ({ item }) => {
  const body = (
    <>
      <p className={styles.quote}>{item.text}</p>
      <div className={styles.person}>
        {item.photo ? (
          <img src={item.photo} alt='' loading='lazy' />
        ) : (
          <span className={styles.initial} aria-hidden='true'>
            {item.name?.charAt(0)}
          </span>
        )}
        <div>
          <strong>{item.name}</strong>
          {item.designation && <span className={styles.result}>{item.designation}</span>}
        </div>
      </div>
      {item.link && <span className={styles.proofLink}>পুরো গল্প দেখো</span>}
    </>
  )

  return item.link ? (
    <a className={styles.testimonial} href={item.link} target='_blank' rel='noopener noreferrer'>
      {body}
    </a>
  ) : (
    <div className={styles.testimonial}>{body}</div>
  )
}

const HomeTestimonials = () => {
  const [showAll, setShowAll] = useState(false)
  const { data } = useQuery([API.MISC.GET_STATIC.name], API.MISC.GET_STATIC)
  const testimonials = data?.data?.testimonial?.filter(Boolean) || []

  if (testimonials.length === 0) return null

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.heading}>শিক্ষার্থীরা যা বলছে</h2>
        <div className={styles.testimonials}>
          {(showAll ? testimonials : testimonials.slice(0, INITIAL_COUNT)).map((item, idx) => (
            <Testimonial key={idx} item={item} />
          ))}
        </div>
        {!showAll && testimonials.length > INITIAL_COUNT && (
          <div className={styles.center}>
            <button type='button' className={styles.secondaryButton} onClick={() => setShowAll(true)}>
              আরও দেখো
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default HomeTestimonials
