import { API } from '@/api'
import InputWithLabel from '@/components/admin/shared/Input'
import EarningLayout from '@/components/Layouts/EarningLayout/EarningLayout'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { http2 } from '@/lib/axios'
import styles from '@/pages/earning/my-team/CreateEditTeam.module.css'
import adminProtomotionStyles from '@/styles/admin/components/adminPromotion.module.scss'
import Toast from '@/utils/Toast'
import { format } from 'date-fns'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import { Spinner } from 'react-bootstrap'
import ReactDatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { CiCircleRemove } from 'react-icons/ci'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { AsyncPaginate } from 'react-select-async-paginate'

// possible optimization: all team/member search uses cached response
// (react-select-async-paginate uses cached response by default but
// for individual fields only)

async function loadTeamOptions(search, loadedOptions, { from, till }) {
  const { data: resData } = await http2({
    method: 'GET',
    url: '/team/get',
    params: {
      filter: search,
    },
  })

  return {
    options: resData.data.map((td) => {
      return { label: td.name, value: td._id }
    }),
    hasMore: false,
  }
}

async function loadMemberOptions(search, loadedOptions, { from, till }) {
  const { data: resData } = await http2({
    method: 'GET',
    url: '/student/get_for_team',
    params: {
      filter: search,
      from: from,
      till: till,
    },
  })

  return {
    options: resData.data.map((sd) => {
      return {
        label: `${sd.name}, ${sd.email ? sd.email : ''}`,
        value: sd._id,
      }
    }),
    hasMore: false,
  }
}
const ADD_EDIT_TEAM_DEFAULT_VALUES = {
  name: '',
  active_from: '',
  active_till: '',
  members: [],
  teams: [],
}

const TYPE_OF_TEAM = {
  nested: 'nested',
  flat: 'flat',
}

const CreatEditTeam = () => {
  const router = useRouter()
  const { data, status } = useQuery({
    queryFn: API.TEAM.GET_TEAMS,
    queryKey: [API.TEAM.GET_TEAMS.name, { id: router?.query?.id }],
    retry: false,
    enabled: !!router?.query?.id,
    onError: (err) => {
      Toast('err', err?.response?.data?.msg || err?.message)
    },
    onSuccess: (data) => {
      if (data.data?.data[0]?.teams?.length) {
        setTeamType(TYPE_OF_TEAM.nested)
      } else {
        setTeamType(TYPE_OF_TEAM.flat)
      }
    },
  })

  const teamData = data?.data?.data?.[0]

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    values: teamData
      ? {
          ...teamData,
          active_from: new Date(teamData.active_from),
          active_till: new Date(teamData.active_till),
          teams: teamData.teams?.map((t) => ({
            ...t,
            team_id: { value: t.team_id?._id, label: t.team_id?.name },
          })),
          members: teamData.members?.map((m) => ({
            ...m,
            user_id: {
              value: m.user_id?._id,
              label: `${m.user_id?.name}, ${m.user_id?.email}`,
            },
          })),
        }
      : ADD_EDIT_TEAM_DEFAULT_VALUES,
  })

  const [teamType, setTeamType] = useState(TYPE_OF_TEAM.flat)

  const {
    fields: teamFields,
    append: teamAppend,
    remove: teamRemove,
  } = useFieldArray({
    control,
    name: 'teams',
  })

  const {
    fields: memberFields,
    append: memberAppend,
    remove: memberRemove,
  } = useFieldArray({
    control,
    name: 'members',
  })

  const isTeam = teamType === TYPE_OF_TEAM.nested
  const fields = !isTeam ? memberFields : teamFields
  const remove = !isTeam ? memberRemove : teamRemove
  const fieldName = !isTeam ? 'members' : 'teams'
  const fieldTitleSingular = !isTeam ? 'Contestant' : 'Contest'

  const { mutateAsync: createTeam, isLoading: isCreateTeamLoading } =
    useMutation({
      mutationFn: API.TEAM.CREATE_TEAM,
    })
  const { mutateAsync: editTeam, isLoading: isEditTeamLoading } = useMutation({
    mutationFn: API.TEAM.EDIT_TEAM,
  })

  const isLoading = isCreateTeamLoading || isEditTeamLoading
  const handleReset = () => {
    reset(ADD_EDIT_TEAM_DEFAULT_VALUES)
    // reset doesn't work on teams and members unfortunately :)
    setValue('teams', [])
    setValue('members', [])
    setTeamType(TYPE_OF_TEAM.flat)
  }
  const queryClient = useQueryClient()
  const onSubmit = async ({
    name,
    active_from,
    active_till,
    teams,
    members,
  }) => {
    const payload = {
      id: router?.query?.id,
      name,
      active_from: format(active_from, 'yyyy-MM-dd'),
      active_till: format(active_till, 'yyyy-MM-dd'),
      teams:
        teamType === TYPE_OF_TEAM.nested
          ? teams.map((t) => ({ ...t, team_id: t.team_id.value }))
          : [],
      members:
        teamType === TYPE_OF_TEAM.flat
          ? members.map((m) => ({ ...m, user_id: m.user_id.value }))
          : [],
    }

    if (!teams.length && !members.length) {
      Toast('err', 'You must select some contestants or contests')
      return
    }

    try {
      let successMsg = ''
      if (router?.query.id) {
        await editTeam(payload)
        successMsg = 'edited'
      } else {
        await createTeam(payload)
        successMsg = 'created'
      }
      Toast('suc', `Successfully ${successMsg} team ${name}`)
      await queryClient.invalidateQueries([API.TEAM.GET_TEAMS.name])
      await queryClient.invalidateQueries([API.TEAM.GET_MY_TEAMS.name], {
        // since this query is outside this component, it is inactive
        // so refetch this
        refetchInactive: true,
      })
      handleReset()
      router.push('/earning/my-team')
    } catch (e) {
      Toast('err', e?.response?.data?.msg || e?.message)
    }
  }

  return (
    <EarningLayout>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className={`${styles['wrapper']} container`}
      >
        <h3 className='d-flex align-items-center'>
          {router?.query?.id ? 'Edit Contest ' : 'Create a Contest '}
          {router?.query?.id && status === 'loading' && (
            <Spinner animation='border' size='sm' className='mx-2 p-1' />
          )}
        </h3>

        {/* {process.env.NEXT_PUBLIC_IS_DEV === 'yes' && (
          <>
            <pre>{JSON.stringify(watch(), null, 2)}</pre>
          </>
        )} */}
        <div className='d-flex flex-column'>
          <InputWithLabel
            full
            label={'Contest Name'}
            {...register('name', { required: 'Contest name is required' })}
            placeholder='Enter your contest name'
          />
          {errors.name && (
            <span
              role='alert'
              className='alert alert-danger border-radius mt-2'
            >
              {errors.name?.message}
            </span>
          )}
        </div>
        <div className='d-flex flex-column'>
          <label className='fw-bold'>Select date from it will be active</label>
          <Controller
            control={control}
            name='active_from'
            rules={{
              required: 'Active From is required',
            }}
            render={({ field }) => (
              <ReactDatePicker
                dateFormat={'yyyy-MMM-dd'}
                wrapperClassName={adminProtomotionStyles['date-picker-wrapper']}
                placeholderText='Select active from'
                onChange={(date) => field.onChange(date)}
                selected={field.value}
              />
            )}
          />
          {errors.active_from && (
            <span
              role='alert'
              className='alert alert-danger border-radius mt-2'
            >
              {errors.active_from?.message}
            </span>
          )}
        </div>
        <div className='d-flex flex-column'>
          <label className='fw-bold'>Select date till it will be active</label>
          <Controller
            control={control}
            name='active_till'
            rules={{
              required: 'Active till is required',
            }}
            render={({ field }) => (
              <ReactDatePicker
                dateFormat={'yyyy-MMM-dd'}
                wrapperClassName={adminProtomotionStyles['date-picker-wrapper']}
                placeholderText='Select active till'
                onChange={(date) => field.onChange(date)}
                selected={field.value}
              />
            )}
          />
          {errors.active_till && (
            <span
              role='alert'
              className='alert alert-danger border-radius mt-2'
            >
              {errors.active_till?.message}
            </span>
          )}
        </div>
        <div className={styles['team-type-wrapper']}>
          <Input
            checked={teamType === TYPE_OF_TEAM.flat}
            type='radio'
            value={TYPE_OF_TEAM.flat}
            id={TYPE_OF_TEAM.flat}
            onChange={() => setTeamType(TYPE_OF_TEAM.flat)}
          ></Input>
          <label htmlFor={TYPE_OF_TEAM.flat} className='w-auto ms-2 me-4'>
            Contestants
          </label>
          <Input
            id={TYPE_OF_TEAM.nested}
            checked={teamType === TYPE_OF_TEAM.nested}
            type='radio'
            value={TYPE_OF_TEAM.nested}
            onChange={() => setTeamType(TYPE_OF_TEAM.nested)}
          ></Input>
          <label htmlFor={TYPE_OF_TEAM.nested} className='w-auto ms-2'>
            Contest
          </label>
        </div>
        <div className={styles['teams-wrapper']}>
          {fields.map((field, idx) => {
            const idFieldName = `${fieldName}.${idx}.${
              isTeam ? 'team_id' : 'user_id'
            }`
            const targetFieldName = `${fieldName}.${idx}.target`
            return (
              <div className={styles['error-wrapper']}>
                <div className={styles['id-target-wrapper']} key={field.id}>
                  <div className={styles['id-wrapper']}>
                    <Controller
                      name={idFieldName}
                      control={control}
                      rules={{
                        required: isTeam
                          ? 'Need to specify the contests'
                          : 'Need to specify contestants',
                      }}
                      render={({ field }) => {
                        const ref = useRef()
                        useEffect(() => {
                          let tid = setTimeout(() => ref?.current?.focus?.(), 0)
                          return () => clearTimeout(tid)
                        }, [ref.current])

                        const bodyStyles = window?.getComputedStyle(
                          document?.body
                        )
                        return (
                          <>
                            <AsyncPaginate
                              theme={(theme) => {
                                const primary =
                                  bodyStyles?.getPropertyValue(
                                    '--primaryColor'
                                  ) || '#ec3c31'
                                const primary50 =
                                  bodyStyles?.getPropertyValue(
                                    '--primaryColor50'
                                  ) || '#ff9380'
                                const primary25 =
                                  bodyStyles?.getPropertyValue(
                                    '--primaryColor25'
                                  ) || '#fdebe8'
                                const borderRadius =
                                  bodyStyles?.getPropertyValue(
                                    '--borderRadius'
                                  ) || 12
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
                                container: (base) => ({
                                  ...base,
                                  width: '100%',
                                }),
                                control: (base) => ({
                                  ...base,
                                  minHeight: 45,
                                }),
                                multiValue: (base) => ({
                                  ...base,
                                  overflow: 'hidden',
                                  borderRadius:
                                    bodyStyles?.getPropertyValue(
                                      '--borderRadius'
                                    ) || 12,
                                }),
                              }}
                              value={
                                field.value?.value && {
                                  value: field.value?.value || '',
                                  label: field.value?.label || '',
                                }
                              }
                              selectRef={ref}
                              isDisabled={field.disabled}
                              name={field.name}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              loadOptions={
                                isTeam ? loadTeamOptions : loadMemberOptions
                              }
                              additional={{
                                from: format(
                                  watch('active_from'),
                                  'yyyy-MM-dd'
                                ),
                                till: format(
                                  watch('active_till'),
                                  'yyyy-MM-dd'
                                ),
                              }}
                              debounceTimeout={300}
                              menuPosition='fixed'
                              isClearable
                              isSearchable
                              placeholder={
                                isTeam
                                  ? 'Search a Contest'
                                  : 'Search a Contestant'
                              }
                            ></AsyncPaginate>
                          </>
                        )
                      }}
                    />
                  </div>
                  <div className={styles['target-wrapper']}>
                    <Input
                      placeholder='Target count'
                      autoFocus={false}
                      type='number'
                      {...register(targetFieldName, {
                        required: 'Target count is required',
                      })}
                    />
                    <Button
                      variant='icon'
                      type='button'
                      onClick={() => {
                        remove(idx)
                      }}
                    >
                      <CiCircleRemove size={36} />
                    </Button>
                  </div>
                </div>
                {isTeam
                  ? errors.teams?.[idx] && (
                      <p
                        role='alert'
                        className='alert alert-danger border-radius'
                      >
                        {errors.teams[idx]?.team_id?.message}
                        {errors.teams[idx]?.team_id &&
                          errors.teams[idx]?.target &&
                          ' and '}
                        {errors.teams[idx]?.target?.message}
                      </p>
                    )
                  : errors.members?.[idx] && (
                      <p
                        role='alert'
                        className='alert alert-danger border-radius'
                      >
                        {errors.members[idx]?.user_id?.message}
                        {errors.members[idx]?.user_id &&
                          errors.members[idx]?.target &&
                          ' and '}
                        {errors.members[idx]?.target?.message}
                      </p>
                    )}
              </div>
            )
          })}
          <Button
            type='button'
            fitContent
            backgroundAnimate
            variant={'outlined'}
            disabled={!watch('active_from') || !watch('active_till')}
            onClick={() => {
              if (isTeam) teamAppend({ team_id: '', target: '' })
              else memberAppend({ user_id: '', target: '' })
            }}
          >
            {fields.length == 0
              ? `+ Add a ${fieldTitleSingular}`
              : `+ Add Another ${fieldTitleSingular}`}
          </Button>
        </div>

        <div className={styles['divider']}></div>
        <Button fitContent backgroundAnimate>
          Submit
          {isLoading && <Spinner size='sm' animation='border' />}
        </Button>
      </form>
    </EarningLayout>
  )
}

export default CreatEditTeam
