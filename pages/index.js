import axios from 'axios'
import React from 'react'
import CustomHomeBody from '@/components/Home/CustomHomeBody'
import styles from '@/components/Home/Home.module.css'
import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'
import PmCta from '@/components/pm/PmCta'
import PmFooter from '@/components/pm/PmFooter'
import PmHeader from '@/components/pm/PmHeader'
import HomeCoursesPm from '@/components/pm/home/HomeCoursesPm'
import HomeHero from '@/components/pm/home/HomeHero'
import HomePath from '@/components/pm/home/HomePath'
import HomeStats from '@/components/pm/home/HomeStats'
import HomeStories from '@/components/pm/home/HomeStories'
import HomeWhy from '@/components/pm/home/HomeWhy'
import { GetCourseEnd, GetStaticEnd } from '@/utils/EndPoints'

const parseStatic = (data) => {
  if (typeof data !== 'string') return data || {}
  try {
    return JSON.parse(data)
  } catch (error) {
    return {}
  }
}

export async function getServerSideProps() {
  // The home page should still open if courses or site settings can't be loaded.
  const [coursesRes, staticRes] = await Promise.allSettled([axios.get(GetCourseEnd), axios.get(GetStaticEnd)])
  const courses = coursesRes.status === 'fulfilled' ? coursesRes.value.data : []
  const homeHtml = staticRes.status === 'fulfilled' ? parseStatic(staticRes.value.data)?.home_html : ''
  return { props: { courses: Array.isArray(courses) ? courses : [], homeHtml: homeHtml?.trim() ? homeHtml : null } }
}

// The redesigned home page. If an admin has written their own Home page HTML
// (Admin > Site), that page is shown instead, as before.
const Home = ({ courses: firstCourses, homeHtml: firstHtml }) => {
  const [courses, setCourses] = React.useState(firstCourses)
  const [homeHtml, setHomeHtml] = React.useState(firstHtml)
  React.useEffect(() => {
    axios.get(GetCourseEnd).then((res) => setCourses(res.data))
    axios.get(GetStaticEnd).then((res) => setHomeHtml(res.data.home_html?.trim() || null))
  }, [])
  if (homeHtml) {
    return (
      <React.Fragment>
        <Navbar />
        <main className={styles.home}>
          <CustomHomeBody html={homeHtml} courses={courses} />
        </main>
        <Footer />
      </React.Fragment>
    )
  }

  return (
    <div className='pmx pmx-home' style={{ background: '#FFFFFF', minWidth: '320px' }}>
      <PmHeader active='home' />
      <HomeHero />
      <HomeStats />
      <HomePath />
      <HomeCoursesPm courses={courses} />
      <HomeWhy />
      <HomeStories />
      <PmCta />
      <PmFooter />
    </div>
  )
}

export default Home
