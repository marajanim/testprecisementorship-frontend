import { API } from '@/api'
import { cloneElement, useState } from 'react'
import { Button, Form, Modal, Spinner } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'

const PaymentRequestResolve = ({ data, children }) => {
  if (!data) return null
  const defaultValues = { earning_id: data._id, transaction_id: '' }
  const [open, setOpen] = useState(false)
  const onHide = () => {
    setOpen(false)
    reset(defaultValues)
  }
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues,
  })

  const queryClient = useQueryClient()
  const { mutateAsync: pay, isLoading } = useMutation({
    mutationFn: API.ADMINS.PUT_PAY_PAYMENT,
  })

  const handleOnSubmit = async ({ earning_id, transaction_id }) => {
    try {
      const payload = { earning_id, transaction_id }
      await pay(payload)
      await queryClient.invalidateQueries([
        API.ADMINS.GET_PAYMENT_REQUESTS.name,
      ])
      toast.success('Success!!')
      onHide()
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }
  return (
    <>
      {children &&
        cloneElement(children, {
          onClick: () => {
            setOpen(true)
          },
        })}
      <Modal contentClassName='border-radius' show={open} onHide={onHide}>
        <Modal.Header closeButton closeLabel='Close'>
          <Modal.Title>Payment Request Handling</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form
            className='d-flex flex-column gap-2'
            onSubmit={handleSubmit(handleOnSubmit)}
          >
            <Form.Group>
              <Form.Label sm='2'>Transaction Id</Form.Label>
              <Form.Control
                className='d-flex w-100 border'
                {...register('transaction_id', {
                  required: 'transaction_id is required',
                })}
                name='transaction_id'
                placeholder='input transaction_id here'
              ></Form.Control>
              {errors.transaction_id && (
                <p role='alert' className='alert alert-danger'>
                  {errors.transaction_id.message}
                </p>
              )}
            </Form.Group>
            <Button
              className='mt-2 border-radius'
              type='submit'
              disabled={isLoading}
            >
              Submit {isLoading && <Spinner animation='border' />}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default PaymentRequestResolve
