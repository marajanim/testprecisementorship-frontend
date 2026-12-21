import { API } from '@/api'
import Button from '@/components/admin/shared/Button'
import Input from '@/components/admin/shared/Input'
import { isStringNotEmpty } from '@/lib/utils'
import styles from '@/styles/admin/components/adminPromotion.module.scss'
import Toast from '@/utils/Toast'
import { format } from 'date-fns'
import { cloneElement, useMemo, useRef, useState } from 'react'
import { Modal, Spinner } from 'react-bootstrap'
import ReactDatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { Controller, useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from 'react-query'
import Select, { components } from 'react-select'
import CreatableSelect from 'react-select/creatable'

const CustomOption = (props) => {
  return (
    <div>
      <components.Option {...props}>
        <input
          type='checkbox'
          checked={props.isSelected}
          onChange={() => null}
        />{' '}
        <label>{props.label}</label>
      </components.Option>
    </div>
  )
}
const SelectAllOption = ({
  options = [],
  values = [],
  optionStyles = {},
  setValue,
}) => {
  const inputRef = useRef(null)

  return (
    <div
      style={{
        ...optionStyles,
        cursor: 'pointer',
        fontWeight: 'bold',
      }}
      onClick={() => {
        if (!inputRef.current?.checked) {
          setValue(options)
        } else {
          setValue([])
        }
      }}
    >
      <input
        ref={inputRef}
        checked={values.length === options.length}
        type='checkbox'
        onChange={(e) => {
          if (e.target.checked) {
            setValue(options)
          } else {
            setValue([])
          }
        }}
      />{' '}
      <label>Select All</label>
    </div>
  )
}
const CustomMenuList = (props) => {
  return (
    <>
      <components.MenuList {...props}>
        <SelectAllOption
          optionStyles={props.getStyles('option', props)}
          options={props.options}
          values={props.getValue()}
          setValue={props.setValue}
        />
        {props.children}
      </components.MenuList>
    </>
  )
}

const DEFAULT_VALUES = {
  name: '',
  started_at: '',
  ended_at: '',
  promo_code: '',
  promo_code_suffix: '',
  promo_code_prefix: '',
  discount: '',
  courses: [],
}
const promoCodeOptions = [
  {
    value: '{roll}',
    label: '{roll}',
  },
  {
    value: '{affiliation}',
    label: '{affiliation}',
  },
  {
    value: '{roll/affiliation}',
    label: '{roll/affiliation}',
  },
]

const AddEditPromotion = ({
  data: promotionData,
  title,
  children,
  allCourses = [],
}) => {
  if (!allCourses) return null
  const modifiedPromotionData = useMemo(() => {
    if (!promotionData) return null
    return {
      ...promotionData,
      id: promotionData._id,
      _id: undefined,
      __v: undefined,
      promo_code: promoCodeOptions.find(
        (pc) => pc.value === promotionData.promo_code
      ),
      started_at: new Date(promotionData.started_at),
      ended_at: new Date(promotionData.ended_at),
      courses: promotionData.courses.map((pc) => {
        const course = allCourses.find((ac) => ac._id === pc)
        if (!course) return null
        return {
          label: course.title,
          value: course._id,
        }
      }),
    }
  }, [promotionData, allCourses])

  const { control, handleSubmit, watch, register, reset } = useForm({
    defaultValues: modifiedPromotionData ?? DEFAULT_VALUES,
  })

  const [open, setOpen] = useState(false)
  const hideModal = () => {
    reset()
    setOpen(false)
  }
  const showModal = () => {
    if (modifiedPromotionData) reset(modifiedPromotionData)
    setOpen(true)
  }

  const { mutateAsync: createPromotion, isLoading: createIsLoading } =
    useMutation({
      mutationKey: API.PROMOTION.CREATE_PROMOTION.name,
      mutationFn: API.PROMOTION.CREATE_PROMOTION,
    })
  const { mutateAsync: editPromotion, isLoading: editIsLoading } = useMutation({
    mutationKey: API.PROMOTION.EDIT_PROMOTION.name,
    mutationFn: API.PROMOTION.EDIT_PROMOTION,
  })

  const queryClient = useQueryClient()

  const isEdit =
    !!modifiedPromotionData && Object.keys(modifiedPromotionData).length > 0
  const isLoading = createIsLoading || editIsLoading

  const promoPrefix = watch('promo_code_prefix')
  const promo = watch('promo_code')
  const promoSuffix = watch('promo_code_suffix')

  const onSubmit = async (formData) => {
    const payload = {
      ...formData,
      promo_code: promo.value,
      courses: formData.courses.map((c) => c.value),
      started_at: format(formData.started_at, 'yyyy-MM-dd'),
      ended_at: format(formData.ended_at, 'yyyy-MM-dd'),
    }
    let res
    try {
      if (isEdit) {
        res = await editPromotion(payload)
      } else {
        res = await createPromotion(payload)
      }
      const promotionName = res.data.name ?? formData.name ?? ''
      Toast(
        'success',
        `Successfully ${isEdit ? 'edited' : 'created'} promotion ` +
          promotionName
      )
      hideModal()
      await queryClient.invalidateQueries([API.PROMOTION.GET_PROMOTION.name])
    } catch (err) {
      Toast('err', err.response.data.msg || err.message)
    }
  }

  return (
    <>
      {children && cloneElement(children, { onClick: showModal })}
      <>
        <Modal
          className={styles['add-edit-promotion']}
          show={open}
          onHide={hideModal}
        >
          <Modal.Header closeButton closeLabel='Close'>
            <Modal.Title>{title}</Modal.Title>
          </Modal.Header>
          <Modal.Body className={styles['add-edit-promotion-body']}>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className={styles['promotion-form-wrapper']}
            >
              <Input full {...register('name')} label='Name'></Input>
              <div className={styles['date-picker-label-wrapper']}>
                <label>Start Date</label>
                <Controller
                  control={control}
                  name='started_at'
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <ReactDatePicker
                      wrapperClassName={`${styles['date-picker-wrapper']}`}
                      ariaLabelledBy='Start Date'
                      onChange={onChange}
                      onBlur={onBlur}
                      selected={value}
                    />
                  )}
                ></Controller>
              </div>
              <div className={styles['date-picker-label-wrapper']}>
                <label>End Date</label>
                <Controller
                  control={control}
                  name='ended_at'
                  render={({ field: { onChange, onBlur, value, ref } }) => (
                    <ReactDatePicker
                      wrapperClassName={styles['date-picker-wrapper']}
                      ariaLabelledBy='End Date'
                      onChange={onChange}
                      onBlur={onBlur}
                      selected={value}
                    />
                  )}
                ></Controller>
              </div>

              <div className={styles['promo-code-all-wrapper']}>
                <div>
                  <label>Promo Code Prefix</label>
                  <input {...register('promo_code_prefix')}></input>
                </div>
                <div>
                  <label>Promo Code</label>
                  <Controller
                    name='promo_code'
                    control={control}
                    render={({ field }) => {
                      const bodyStyles = window?.getComputedStyle(
                        document?.body
                      )
                      return (
                        <CreatableSelect
                          theme={(theme) => {
                            const primary =
                              bodyStyles?.getPropertyValue('--primaryColor') ||
                              '#ec3c31'
                            const primary50 =
                              bodyStyles?.getPropertyValue(
                                '--primaryColor50'
                              ) || '#ff9380'
                            const primary25 =
                              bodyStyles?.getPropertyValue(
                                '--primaryColor25'
                              ) || '#fdebe8'
                            const borderRadius =
                              bodyStyles?.getPropertyValue('--borderRadius') ||
                              12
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
                            valueContainer: (styles) => ({
                              ...styles,
                              paddingBlock: 0,
                            }),
                            input: (styles) => ({
                              ...styles,
                              marginBlock: 0,
                              paddingBlock: 0,
                            }),
                            indicatorSeparator: (styles) => ({
                              ...styles,
                              width: 0,
                            }),
                            dropdownIndicator: (styles) => ({
                              ...styles,
                              padding: '4px',
                              paddingLeft: '0px',
                            }),
                            clearIndicator: (styles) => ({
                              ...styles,
                              padding: '4px',
                              paddingLeft: '0px',
                            }),
                            menu: (styles) => ({ ...styles, width: '150%' }),
                          }}
                          className={styles['promo-select']}
                          {...field}
                          options={promoCodeOptions}
                          menuPosition='fixed'
                          isClearable
                          isSearchable
                        ></CreatableSelect>
                      )
                    }}
                  />
                </div>
                <div>
                  <label>Promo Code Suffix</label>
                  <input {...register('promo_code_suffix')}></input>
                </div>
              </div>
              {isStringNotEmpty(promoPrefix) &&
                isStringNotEmpty(promo) &&
                isStringNotEmpty(promoSuffix) && (
                  <div className={styles['promo-code-full']}>
                    <label>Full code</label>
                    <pre>{`${promoPrefix}-${promo}-${promoSuffix}`}</pre>
                  </div>
                )}

              <Input full {...register('discount')} label={'Discount'}></Input>

              <Controller
                name='courses'
                control={control}
                render={({ field }) => {
                  return (
                    <Select
                      {...field}
                      placeholder={`Select courses`}
                      isMulti
                      menuPosition='fixed'
                      isClearable
                      isSearchable
                      closeMenuOnSelect={false}
                      hideSelectedOptions={false}
                      menuShouldScrollIntoView
                      menuPlacement='top'
                      components={{
                        Option: CustomOption,
                        MenuList: CustomMenuList,
                      }}
                      styles={{
                        container: (style) => ({
                          ...style,
                          width: '100%',
                        }),
                        valueContainer: (style) => ({
                          ...style,
                          alignItems: 'center',
                          maxHeight: '10rem',
                          overflowY: 'auto',
                        }),
                        multiValue: (style) => ({
                          ...style,
                          width: '100%',
                          justifyContent: 'space-between',
                        }),
                        input: (style) => ({
                          ...style,
                          alignSelf: 'start',
                        }),
                      }}
                      options={allCourses.map((c) => {
                        return { value: c._id, label: c.title }
                      })}
                    />
                  )
                }}
              />

              <Button type={'submit'} disabled={isLoading}>
                {promotionData ? 'Update' : 'Add'}
                {isLoading && <Spinner animation='border' size='sm' />}
              </Button>
            </form>
          </Modal.Body>
        </Modal>
      </>
    </>
  )
}

export default AddEditPromotion

// {
//   "name": "string",
//   "started_at": "string",
//   "ended_at": "string",
//   "promo_code": "string",
//   "promo_code_suffix": "string",
//   "promo_code_prefix": "string",
//   "discount": "string",
//   "courses": [
//     "string"
//   ]
// }
