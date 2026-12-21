import { API } from '@/api'
import { cloneElement, useState } from 'react'
import { Button, Modal, Spinner } from 'react-bootstrap'
import { Controller, useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from 'react-query'
import CreatableSelect from 'react-select/creatable'
import { toast } from 'react-toastify'
import Input from '../shared/Input'

const ModifyStudent = ({ data, children }) => {
  if (!data?._id) return null

  const defaultValues = {
    id: data._id,
    affiliation_code: data.affiliation_code ?? '',
    phone: data.phone ?? '',
    rolls: data.rolls ? data.rolls.map((roll) => ({ value: roll, label: roll })) : [],
  }

  const [open, setOpen] = useState(false)
  const onHide = () => {
    setOpen(false)
    reset(defaultValues)
  }
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues,
  })

  const { mutateAsync: modifyAffiliationCode, isLoading } = useMutation({
    mutationFn: API.STUDENTS.MODIFY_AFFILIATION_CODE,
  })
  const queryClient = useQueryClient()

  const handleOnSubmit = async ({ id, affiliation_code, phone, rolls }) => {
    try {
      const payload = {
        id,
        affiliation_code,
        phone,
        rolls: rolls.length ? rolls.map((r) => r.value) : [],
      }
      await modifyAffiliationCode(payload)
      await queryClient.invalidateQueries(API.STUDENTS.GET_STUDENTS.name)
      toast.success('Successfully modified the student')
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
          <Modal.Title>Modify student: {data.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form className='d-flex flex-column gap-3 border-radius' onSubmit={handleSubmit(handleOnSubmit)}>
            <div>
              <Input
                full
                label={'Affiliation Code'}
                placeholder='Enter a affiliation code here'
                style={{ height: '45px' }}
                {...register('affiliation_code')}
              ></Input>
              {errors.affiliation_code && (
                <p role='alert' className='alert alert-danger border-radius'>
                  {errors.affiliation_code.message}
                </p>
              )}
            </div>

            <div>
              <Input
                full
                label={'Phone Number'}
                placeholder='Enter phone number here'
                style={{ height: '45px' }}
                {...register('phone')}
              ></Input>
              {errors.phone && (
                <p role='alert' className='alert alert-danger border-radius'>
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label className='fw-bold'>Rolls</label>
              <Controller
                name='rolls'
                control={control}
                render={({ field }) => {
                  const bodyStyles = window?.getComputedStyle(document?.body)
                  return (
                    <CreatableSelect
                      theme={(theme) => {
                        const primary = bodyStyles?.getPropertyValue('--primaryColor') || '#ec3c31'
                        const primary50 = bodyStyles?.getPropertyValue('--primaryColor50') || '#ff9380'
                        const primary25 = bodyStyles?.getPropertyValue('--primaryColor25') || '#fdebe8'
                        const borderRadius = bodyStyles?.getPropertyValue('--borderRadius') || 12
                        return {
                          ...theme,
                          borderRadius: borderRadius,
                          colors: {
                            ...theme.colors,
                            primary,
                            primary50,
                            primary25,
                          },
                        }
                      }}
                      styles={{
                        control: (base) => ({
                          ...base,
                          minHeight: 45,
                        }),
                        multiValue: (base) => ({
                          ...base,
                          overflow: 'hidden',
                          borderRadius: bodyStyles?.getPropertyValue('--borderRadius') || 12,
                        }),
                      }}
                      {...field}
                      options={defaultValues.rolls}
                      menuPosition='fixed'
                      isMulti
                      isClearable
                      isSearchable
                    ></CreatableSelect>
                  )
                }}
              />
              {errors.rolls && (
                <p role='alert' className='alert alert-danger border-radius'>
                  {errors.rolls.message}
                </p>
              )}
            </div>
            <Button className='border-radius' type='submit' variant='danger' disabled={isLoading}>
              Modify Student {isLoading && <Spinner animation='border' />}
            </Button>
          </form>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default ModifyStudent
