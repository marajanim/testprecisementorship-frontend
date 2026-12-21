import { API } from '@/api'
import Button from '@/components/admin/shared/Button'
import Input from '@/components/admin/shared/Input'
import CustomButton from '@/components/ui/Button'
import { cloneElement, useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { IoClose } from 'react-icons/io5'
import Modal from 'react-modal'
import { useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
Modal.setAppElement('#modal')

const customStyles = {
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    transform: 'translate(-50%, -50%)',
    maxHeight: '90vh',
    overflowX: 'hidden',
    borderRadius: 'var(--borderRadius, 12px)',
  },
}

export default function AddEditModule({
  children,
  data,
  course_id,
  parent_module_id,
  is_parent_demo = false,
}) {
  const DEFAULT_VALUE = {
    title: '',
    serial: '',
    is_demo: is_parent_demo,
  }

  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const { register, handleSubmit, reset, watch } = useForm({
    values: data || DEFAULT_VALUE,
  })

  const { mutateAsync: createModule } = useMutation(API.MODULES.CREATE_MODULE)
  const { mutateAsync: updateModule } = useMutation(API.MODULES.UPDATE_MODULE)

  const onSubmit = useCallback(
    async (formData) => {
      try {
        if (data?._id) {
          await updateModule({
            ...formData,
            _id: undefined,
            __v: undefined,
            id: formData._id,
            parent_module_id: formData?.parent_module_id || undefined,
            serial: formData?.serial + '',
            // only available in top level module
            is_demo: !parent_module_id ? formData.is_demo : undefined,
          })
        } else {
          await createModule({
            ...formData,
            course_id: course_id,
            parent_module_id: parent_module_id || undefined,
            serial: formData?.serial + '',
            // only available in top level module
            is_demo: !parent_module_id ? formData.is_demo : undefined,
          })
        }
        reset(DEFAULT_VALUE)
        setOpen(false)
        toast.success(
          `Successfully ${data?._id ? 'updated' : 'created'} a course`
        )
        await queryClient.invalidateQueries(
          ['GET_FULL_COURSE_TREE', { course_id: course_id, all_modules: true }],
          {
            refetchInactive: true,
          }
        )
      } catch (err) {
        toast.error(err?.response?.data?.msg || err?.message)
      }
    },
    [data, course_id, parent_module_id]
  )

  return (
    <>
      {children &&
        cloneElement(children, {
          onClick: (e) => {
            e.stopPropagation()
            setOpen(true)
            if (data) reset(data)
          },
        })}
      <Modal
        isOpen={open}
        onRequestClose={() => setOpen(false)}
        style={customStyles}
        contentLabel={data?._id ? 'Add New' : 'Update' + 'Module'}
      >
        <CustomButton
          onClick={() => setOpen(false)}
          variant={'icon'}
          style={{
            position: 'absolute',
            top: '0.5rem',
            right: '0.5rem',
            width: '3ch',
            aspectRatio: '1',
          }}
        >
          <IoClose />
        </CustomButton>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className='form-group'>
            <Input
              label='Title'
              placeholder='Title of the module'
              {...register('title')}
            />
          </div>
          <div className='form-group'>
            <Input
              label='Serial'
              placeholder='Serial number of the module'
              {...register('serial')}
            />
          </div>
          <div
            className='form-group '
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <input
              disabled={is_parent_demo || !!parent_module_id}
              type='checkbox'
              defaultChecked={is_parent_demo}
              id='is_demo_addedit_module'
              placeholder='If this module a demo or not'
              {...register('is_demo')}
            />
            <label htmlFor='is_demo_addedit_module' style={{ marginBottom: 0 }}>
              {' '}
              Is Demo{' '}
            </label>
          </div>

          <div className='form-group d-flex justify-content-end'>
            <Button type='submit'>{data?._id ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
