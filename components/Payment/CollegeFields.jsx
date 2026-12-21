import styles from '@/components/Payment/PaymentModal.module.css'
import { useMemo } from 'react'
import { Controller } from 'react-hook-form'
import { useQuery } from 'react-query'
import Select from 'react-select'
import CreatableSelect from 'react-select/creatable'

// BANBEIS college list: 64 districts, colleges grouped by district.
const loadColleges = async () => {
  const res = await fetch('/data/bd-colleges.json')
  if (!res.ok) throw new Error('Could not load the college list')
  return res.json()
}

const toOption = (value) => (value ? { value, label: value } : null)

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 48,
    borderRadius: 8,
    borderColor: state.isFocused ? '#221638' : base.borderColor,
    boxShadow: state.isFocused ? '0 0 0 1px #221638' : 'none',
    '&:hover': { borderColor: '#221638' },
  }),
  menuPortal: (base) => ({ ...base, zIndex: 2000 }),
  option: (base) => ({ ...base, fontSize: 14 }),
}

const portalTarget = typeof document !== 'undefined' ? document.body : null

const CollegeFields = ({ control, watch, setValue, errors, enabled }) => {
  const district = watch('district')
  const { data, isLoading, isError } = useQuery(['bd-colleges'], loadColleges, {
    enabled,
    staleTime: Infinity,
    cacheTime: Infinity,
    retry: 1,
  })

  const districtOptions = useMemo(() => (data?.districts || []).map(toOption), [data])
  const collegeOptions = useMemo(
    () =>
      (data?.colleges?.[district] || []).map(([name, upazila]) => ({
        value: name,
        label: name,
        upazila,
      })),
    [data, district]
  )

  return (
    <>
      <div className={styles['selectField']}>
        <label htmlFor='checkout-district'>
          District
          <span className={styles['required']}>*</span>
        </label>
        <Controller
          name='district'
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              inputId='checkout-district'
              instanceId='checkout-district'
              options={districtOptions}
              value={toOption(field.value)}
              onChange={(option) => {
                field.onChange(option?.value || '')
                setValue('college', '', { shouldValidate: false })
              }}
              onBlur={field.onBlur}
              isLoading={isLoading}
              placeholder='Select your district'
              noOptionsMessage={() => (isError ? 'Could not load districts' : 'No district found')}
              styles={selectStyles}
              menuPortalTarget={portalTarget}
            />
          )}
        />
        {errors.district && <span className={styles['error']}>District is required</span>}
      </div>

      <div className={styles['selectField']}>
        <label htmlFor='checkout-college'>
          College
          <span className={styles['required']}>*</span>
        </label>
        <Controller
          name='college'
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <CreatableSelect
              inputId='checkout-college'
              instanceId='checkout-college'
              options={collegeOptions}
              value={toOption(field.value)}
              onChange={(option) => field.onChange(option?.value || '')}
              onBlur={field.onBlur}
              isDisabled={!district}
              isLoading={isLoading}
              placeholder={district ? 'Search your college' : 'Select your district first'}
              formatOptionLabel={(option, { context }) =>
                context === 'menu' && option.upazila ? (
                  <span>
                    {option.label}
                    <span className={styles['selectHint']}> · {option.upazila}</span>
                  </span>
                ) : (
                  option.label
                )
              }
              formatCreateLabel={(input) => `Use "${input}"`}
              noOptionsMessage={() => 'Type your college name'}
              styles={selectStyles}
              menuPortalTarget={portalTarget}
            />
          )}
        />
        {errors.college && <span className={styles['error']}>College is required</span>}
      </div>
    </>
  )
}

export default CollegeFields
