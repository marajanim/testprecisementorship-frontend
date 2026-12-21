import { API } from '@/api'
import { cloneElement, useState } from 'react'
import { Button, Modal, Spinner } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'

const AddEarningForStudent = ({ data, children }) => {
  if (!data?._id) return null
  const defaultValues = { student_id: data._id, amount: '', paid: false }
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

  const { mutateAsync: addAffiliateEarning, isLoading } = useMutation({
    mutationFn: API.STUDENTS.ADD_AFFILIATE_EARNAING,
  })

  const queryClient = useQueryClient()

  const handleOnSubmit = async ({ student_id, amount, paid }) => {
    try {
      const payload = { student_id, amount, paid }
      await addAffiliateEarning(payload)
      await queryClient.invalidateQueries(API.ADMINS.GET_AFFILIATE_EARNING_LIST.name)
      toast.success('Successfully added affiliate earning')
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
      <Modal show={open} onHide={onHide} contentClassName='border-radius'>
        <Modal.Header closeButton closeLabel='Close'>
          <Modal.Title>Add Affiliate earning for {data.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form
            className='d-flex flex-column gap-3 border-radius'
            onSubmit={handleSubmit(handleOnSubmit)}
          >
            <label htmlFor='addearnig-amount'>
              Amount of Earning
              <input
                id='addearning-amount'
                className='d-flex w-100 border-radius px-2 border-1'
                style={{ height: '45px' }}
                type='number'
                {...register('amount', { required: 'Amount is required' })}
                name='amount'
                placeholder='example: 100'
              ></input>
            </label>
            {errors.amount && (
              <p role='alert' className='alert alert-danger border-radius'>
                {errors.amount.message}
              </p>
            )}
            <div className='d-flex gap-4 px-2'>
              <label
                className='d-flex gap-2 cursor-pointer'
                htmlFor='addearning-paid-true'
              >
                <input
                  type='radio'
                  id='addearning-paid-true'
                  {...register('paid', {
                    required: 'please select whether paid or unpaid',
                  })}
                  value={true}
                />
                Paid
              </label>
              <label
                className='d-flex gap-2 cursor-pointer'
                htmlFor='addearning-paid-false'
              >
                <input
                  type='radio'
                  id='addearning-paid-false'
                  {...register('paid', {
                    required: 'please select whether paid or unpaid',
                  })}
                  value={false}
                />
                Unpaid
              </label>
            </div>
            {errors.paid && (
              <p role='alert' className='alert alert-danger border-radius'>
                {errors.paid.message}
              </p>
            )}
            <Button
              className='border-radius'
              type='submit'
              disabled={isLoading}
            >
              Add Earning {isLoading && <Spinner animation='border' />}
            </Button>
          </form>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default AddEarningForStudent
