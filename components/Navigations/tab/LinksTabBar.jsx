import styles from '@/components/Navigations/tab/LinksTabBar.module.css'
import Link from 'next/link'
import { useRouter } from 'next/router'

const dummyLinks = [
  { title: 'Ranking', href: '/my-ranking' },
  { title: 'Earnings', href: '/my-earnings' },
]

const LinkTabBar = ({ links = dummyLinks }) => {
  const router = useRouter()
  return (
    <div className={styles['wrapper']}>
      {links.map((link, idx) => {
        return (
          <>
            {idx != 0 && (
              <span
                key={Math.random() * idx}
                className={styles['separator']}
              ></span>
            )}
            <Link key={idx} href={link.href} passHref>
              <a
                className={`${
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

export default LinkTabBar
