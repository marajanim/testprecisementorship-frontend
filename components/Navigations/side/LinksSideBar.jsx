import Link from 'next/link'
import { useRouter } from 'next/router'
import styles from '@/components/Navigations/side/LinksSideBar.module.css'

const dummyLinks = [
  { title: 'Ranking', href: '/my-ranking' },
  { title: 'Earnings', href: '/my-earnings' },
]

const LinksSideBar = ({ links = dummyLinks }) => {
  const router = useRouter()

  return (
    <div className={styles['links-sidebar']}>
      {links.map((link, idx) => {
        return (
          <>
            {idx != 0 && <span className={styles['separator']}></span>}
            <Link href={link.href} passHref>
              <a
                className={`${styles['link']} ${
                  router.pathname === link.href ? styles['active'] : ''
                }`}
              >
                {link.title}
              </a>
            </Link>
          </>
        )
      })}
    </div>
  )
}

export default LinksSideBar
