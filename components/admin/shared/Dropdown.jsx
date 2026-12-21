import useOutsideClick from '@/hooks/useOutsideClick'
import { useState } from 'react'

export default function Dropdown({ children, optionsElement }) {
  const [show, setShow] = useState(false)
  const { el } = useOutsideClick(() => setShow(false))

  return (
    <div className='adminDropdown' ref={el}>
      <div
        className='adminDropdown__trigger'
        onClick={(e) => {
          setShow((value) => !value)
          e.stopPropagation()
        }}
      >
        {children}
      </div>
      <div className={`adminDropdown__options ${show ? 'active' : ''}`}>
        {optionsElement}
      </div>
    </div>
  )
}
