import { cloneElement, useState } from 'react'
import { Button, Modal, Spinner } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { useMutation } from 'react-query'
import { toast } from 'react-toastify'
import { API } from '@/api'

const RevokeByEmails = ({ data, children }) => {
  if (!data?._id) return null
  const defaultValues = { emails: '' }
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

  const { mutateAsync: revokeCourseByEmail, isLoading } = useMutation({
    mutationFn: API.STUDENTS.REVOKE_COURSES_BY_EMAIL,
  })

  const handleOnSubmit = async ({ emails = '' }) => {
    try {
      const emailsArray = emails.split(',').map((e) => e.trim())
      const payload = { emails: emailsArray, course_id: data?._id }
      await revokeCourseByEmail(payload)

      toast.success('Successfully revoked courses from the emails')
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
      <Modal show={open} onHide={onHide}>
        <Modal.Header closeButton closeLabel='Close'>
          <Modal.Title>Revoke courses to emails</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form
            className='d-flex flex-column gap-2'
            onSubmit={handleSubmit(handleOnSubmit)}
          >
            <textarea
              className='d-flex w-100'
              style={{ height: '10ch' }}
              {...register('emails', { required: 'emails are required' })}
              name='emails'
              placeholder='list of emails comma separated'
            ></textarea>
            {errors.emails && (
              <p role='alert' className='alert alert-danger'>
                {errors.emails.message}
              </p>
            )}
            <Button type='submit' disabled={isLoading}>
              Revoke {isLoading && <Spinner animation='border' />}
            </Button>
          </form>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default RevokeByEmails
