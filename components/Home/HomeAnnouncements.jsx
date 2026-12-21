import { API } from '@/api'
import styles from '@/components/Home/Home.module.css'
import { useQuery } from 'react-query'

const HomeAnnouncements = () => {
  const { data } = useQuery([API.MISC.GET_STATIC.name], API.MISC.GET_STATIC)
  const announcements = data?.data?.announcement?.filter(Boolean) || []

  if (announcements.length === 0) return null

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.heading}>ঘোষণা</h2>
        <div className={styles.announcements}>
          {announcements.map((item, idx) => {
            const body = (
              <>
                {item.photo && <img src={item.photo} alt='' loading='lazy' />}
                <div>
                  {item.title && <h3>{item.title}</h3>}
                  {item.text && <p>{item.text}</p>}
                </div>
              </>
            )
            return item.link ? (
              <a key={idx} className={styles.announcement} href={item.link} target='_blank' rel='noopener noreferrer'>
                {body}
              </a>
            ) : (
              <div key={idx} className={styles.announcement}>
                {body}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default HomeAnnouncements
