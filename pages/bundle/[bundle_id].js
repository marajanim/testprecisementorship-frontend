import PmCourseDetail, { PmState } from '@/components/pm/PmCourseDetail'
import PmFooter from '@/components/pm/PmFooter'
import PmHeader from '@/components/pm/PmHeader'
import { GetCourseEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'
import axios from 'axios'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'

const BundleDetails = () => {
  const [bundleDetail, setBundleDetail] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const router = useRouter()
  const bundleId = router.query.bundle_id

  useEffect(() => {
    if (bundleId) loadBundle()
  }, [bundleId])

  const loadBundle = async () => {
    setIsLoading(true)
    try {
      const res = await axios.get(`${GetCourseEnd}?short_id=${bundleId}`)
      if (res.status !== 200) throw new Error(res?.data?.msg)
      setBundleDetail(res.data[0] || null)
    } catch (error) {
      Toast('err', error?.response?.data?.msg || error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className='pmx pmx-bundle' style={{ background: '#FFFFFF', minWidth: '320px' }}>
      <PmHeader active='courses' />
      {isLoading ? (
        <PmState loading />
      ) : bundleDetail ? (
        <PmCourseDetail course={bundleDetail} />
      ) : (
        <PmState title="This course isn't available" text='It may have been removed, or the link may be wrong.' />
      )}
      <PmFooter />
    </div>
  )
}

export default BundleDetails
