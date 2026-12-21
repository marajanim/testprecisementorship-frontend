import LoginForAdmin from '@/components/ProfileAuthentication/LoginForAdmin'
import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'
import React from 'react'

const AdminAuthentication = () => {
  return (
    <React.Fragment>
      <Navbar />

      <div className='profile-authentication-area ptb-100'>
        <div className='container'>
          <div>
            <LoginForAdmin />
          </div>
        </div>
      </div>

      <Footer />
    </React.Fragment>
  )
}

export default AdminAuthentication
