import React from 'react'

const PmSpinner = () => (
  <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
    <span role='status' aria-label='Loading' style={{ width: '36px', height: '36px', borderRadius: '50%', border: '4px solid #F5F1F9', borderTopColor: '#C9281E', animation: 'pmspin 0.8s linear infinite' }} />
  </div>
)

export default PmSpinner
