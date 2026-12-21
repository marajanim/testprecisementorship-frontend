import { useState } from 'react'
import PaymentModal from '@/components/Payment/PaymentModal'

const Test = (props) => {
  const [isOpen, setIsOopen] = useState(false)

  const openModal = () => {
    setIsOopen(true)
  }

  const closeModal = () => {
    setIsOopen(false)
  }
  return (
    <>
      <button
        onClick={() => {
          openModal()
        }}
      >
        click to show modal
      </button>
      <PaymentModal isOpen={isOpen} closeModal={closeModal} />
    </>
  )
}

export default Test
