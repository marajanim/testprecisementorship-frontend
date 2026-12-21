import { API } from '@/api'
import CourseModuleManage from '@/components/CourseManage/CourseModuleManage'
import { ADMIN_SIDEBAR } from '@/components/admin/AdminSidebar'
import AddEditQuestion from '@/components/admin/modals/AddEditQuestion'
import AdminPage from '@/components/admin/shared/AdminPage'
import AdminTabs from '@/components/admin/shared/AdminTabs'
import Button from '@/components/admin/shared/Button'
import ErrorBoundary from '@/components/admin/shared/ErrorBoundary'
import Input from '@/components/admin/shared/Input'
import QueryState from '@/components/admin/shared/QueryState'
import Textarea from '@/components/admin/shared/Textarea'
import ManageCourseProvider, {
  useManageCourse,
} from '@/providers/ManageCourseProvider'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { BiChevronRight } from 'react-icons/bi'
import { TiEdit, TiPlus, TiTimes } from 'react-icons/ti'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import { v4 as uuid } from 'uuid'

export default function ManageCourse() {
  const { query, replace } = useRouter()

  const wrapperRef = useRef(null)
  const locked = useRef(false)

  const handleFocusAndLock = () => {
    if (wrapperRef) {
      if (locked.current === false) {
        wrapperRef.current.scrollIntoView({ behavior: 'smooth' })
        document.body.style.overflow = 'hidden'
        locked.current = true
      } else {
        document.body.style.overflow = 'auto'
        locked.current = false
      }
    }
  }
  useEffect(() => {
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [])

  return (
    <AdminPage>
      <ManageCourseProvider>
        <div ref={wrapperRef} className='adminManageWrapper'>
          <div className='d-flex gap-2 mb-3'>
            <Button
              size='sm'
              variant='secondary'
              onClick={() => replace(ADMIN_SIDEBAR.courses.path)}
            >
              Back to Courses
            </Button>
            <Button size='sm' variant='secondary' onClick={handleFocusAndLock}>
              {'Lock/Unlock Scroll'}
            </Button>
          </div>
          <div className='adminManageCourse'>
            <CourseModuleManage id={query?.id} />
            <ManageContent />
          </div>
        </div>
      </ManageCourseProvider>
    </AdminPage>
  )
}

function ManageContent() {
  const { query } = useRouter()
  const { clicked, counter } = useManageCourse()
  const [currentIndex, setCurrentIndex] = useState(0)
  const {
    data: courseData,
    status,
    error,
  } = useQuery(
    [
      'GET_COURSE',
      {
        _id: query?.id,
      },
    ],
    API.COURSES.GET_COURSES,
    {
      enabled: !!query?.id,
    }
  )

  const currentContentTab = useMemo(() => {
    return (
      currentIndex ||
      (clicked?.content_type === 'lecture'
        ? 0
        : clicked?.content_type === 'resource'
        ? 1
        : clicked?.content_type === 'quiz'
        ? 2
        : 0)
    )
  }, [clicked, currentIndex])
  return clicked ? (
    <QueryState status={status} error={error}>
      <ErrorBoundary>
        <div
          className='adminManageCourse__content'
          key={`ManageContent_${counter}`}
        >
          <h3>
            {clicked.module?.ancestors.map((ma) => {
              return (
                <span>
                  {ma.title} <BiChevronRight />
                </span>
              )
            })}
            <span>
              {clicked.module?.title}
              <BiChevronRight />
            </span>
            <span>{clicked._id ? clicked.title : 'New content'}</span>
          </h3>

          <h4>CONTENT TYPE</h4>
          <AdminTabs
            key={clicked?.title || clicked?.module?.title}
            currentTab={currentContentTab}
            onTabClick={(ind) => {
              setCurrentIndex(ind)
            }}
            options={[
              {
                name: 'VIDEO',
                element: (
                  <ManageCourseVideo
                    course={courseData?.data?.[0]}
                    data={clicked}
                  />
                ),
              },
              {
                name: 'RESOURCE',
                element: (
                  <ManageCourseResource
                    course={courseData?.data?.[0]}
                    data={clicked}
                  />
                ),
              },
              {
                name: 'QUIZ',
                element: (
                  <ManageCourseQuiz
                    course={courseData?.data?.[0]}
                    data={clicked}
                  />
                ),
              },
            ]}
          />
        </div>
      </ErrorBoundary>
    </QueryState>
  ) : (
    <div className='adminManageCourse__nothing'>
      <div className='p-5'>
        <center>Please select a content to edit!</center>
      </div>
    </div>
  )
}

const DEFAULT_QUIZ_CONTENT = {
  title: '',
  module_id: '',
  questions: [
    {
      right_ans: [],
      mark: 0,
      negative_mark: 0,
      identifier_title: '',
      subject: '',
      chapter: '',
      topic: '',
      title: '',
      description: '',
      a: '',
      b: '',
      c: '',
      d: '',
    },
  ],
  serial: 0,
  duration: 0,
  description: '',
}
function ManageCourseQuiz({ data, course }) {
  const { setClicked, setCounter } = useManageCourse()

  const queryClient = useQueryClient()
  const { register, handleSubmit, setValue, watch, control, getValues } =
    useForm({
      defaultValues: useMemo(() => {
        return data?._id ? { ...data, module: undefined } : DEFAULT_QUIZ_CONTENT
      }, [data]),
    })
  const [questions, setQuestions] = useState([])

  useEffect(() => {
    if (data?.questions?.length) {
      setQuestions(data.questions)
    }
  }, [data])

  const { mutateAsync: createContent } = useMutation(
    API.CONTENTS.CREATE_CONTENT
  )
  const { mutateAsync: updateContent } = useMutation(
    API.CONTENTS.UPDATE_CONTENT
  )

  const onSubmit = useCallback(async () => {
    const formData = getValues()
    try {
      if (data?._id) {
        const { data: res } = await updateContent({
          ...formData,
          __v: undefined,
          _id: undefined,
          createdAt: undefined,
          updatedAt: undefined,
          public_to_access: undefined,
          content_type: undefined,
          id: formData._id,
          module_id: data?.module._id,
          type: 'quiz',
          serial: formData.serial + '',
          questions: questions.map(({ id, _id, __v, ...rest }) => _id),
        })
        setClicked({ ...data, ...res?.data })
      } else {
        await createContent({
          ...formData,
          module_id: data?.module._id,
          type: 'quiz',
          questions: questions.map(({ id, _id, ...rest }) => _id),
        })
      }
      await queryClient.invalidateQueries(
        ['GET_FULL_COURSE_TREE', { course_id: course?._id, all_modules: true }],
        {
          refetchInactive: true,
        }
      )
      toast.success(
        `Successfully ${data?._id ? 'updated' : 'created'} a content`
      )
      setCounter((value) => value + 1)
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }, [data, questions])

  return (
    <div className='py-3'>
      <div>
        <div className='form-group'>
          <Input
            full
            type='number'
            label='Serial'
            placeholder='Serial number of the Resource'
            {...register('serial', {
              valueAsNumber: true,
            })}
          />
        </div>
        <div className='form-group'>
          <Input
            full
            type='number'
            label='Duration'
            placeholder='Duration number of the Resource'
            {...register('duration', {
              valueAsNumber: true,
            })}
          />
        </div>
        <div className='form-group'>
          <Input
            full
            label='Quiz Title'
            placeholder='Name of the Quiz'
            {...register('title')}
          />
        </div>
        <div className='form-group'>
          <Textarea
            width='100%'
            type='editor'
            label='Quiz Description'
            placeholder='Embedded link'
            defaultEditorValue={watch('description')}
            onEditorChange={(_, c) => setValue('description', c)}
          />
        </div>
        <div className='form-group'>
          <h4 className='adminManageCourse__label d-flex align-items-center justify-content-between'>
            Questions
            <AddEditQuestion
              additionalInfo={{
                identifier_title: course?.title || '',
                subject:
                  data?.module.ancestors[data?.module.ancestors.length - 1]
                    ?.title || '',
                chapter: data?.module.title || '',
              }}
              onCreated={(data) => setQuestions((values) => [...values, data])}
            >
              <Button>+ Add</Button>
            </AddEditQuestion>
          </h4>
          <div className='adminManageCourse__questions'>
            {!!questions.length &&
              questions.map((item, ind) => (
                <div
                  className='adminManageCourse__question'
                  key={item?._id || ind}
                >
                  <h1>{String(ind + 1).padStart(2, '0')}</h1>
                  <span>
                    <div>
                      <h4>{item.title}</h4>
                      {item.identifier_title && (
                        <small>{item.identifier_title}</small>
                      )}
                      <ul className='mt-3 ita'>
                        <li>{item.a}</li>
                        <li>{item.b}</li>
                        <li>{item.c}</li>
                        <li>{item.d}</li>
                      </ul>
                    </div>
                    <div>
                      <AddEditQuestion
                        data={item}
                        onUpdated={(newValue) =>
                          setQuestions((values) =>
                            values.map((v) =>
                              v._id === item._id ? newValue : v
                            )
                          )
                        }
                      >
                        <TiEdit />
                      </AddEditQuestion>
                    </div>
                  </span>
                </div>
              ))}
            {!questions.length && (
              <div className='adminManageCourse__emptyQuestions'>
                <p>
                  No questions found, Please click add button to create a new
                  question for this quiz.
                </p>
              </div>
            )}
          </div>
        </div>
        <div className='form-group'>
          <Button onClick={onSubmit}>
            {data?._id ? 'UPDATE' : 'SAVE'} CONTENT
          </Button>
        </div>
      </div>
    </div>
  )
}

const DEFAULT_RESOURCE_CONTENT = {
  title: '',
  module_id: '',
  public_to_access: false,
  pdf_links: [
    {
      id: uuid(),
      link: '',
    },
  ],
  link: [
    {
      id: uuid(),
      name: '',
      link: '',
    },
  ],
  serial: 0,
  description: '',
}
function ManageCourseResource({ data, course }) {
  const [fileUploading, setFileUploading] = useState(false)
  const { setClicked, setCounter } = useManageCourse()
  const queryClient = useQueryClient()

  const { register, handleSubmit, setValue, watch, control } = useForm({
    defaultValues: useMemo(() => {
      return data?._id
        ? {
            ...data,
            module: undefined,
            link: data?.link?.length
              ? data.link
              : DEFAULT_RESOURCE_CONTENT.link,
            pdf_links: data?.pdf_links?.length
              ? data.pdf_links.map((pl) => ({ id: uuid(), link: pl }))
              : DEFAULT_RESOURCE_CONTENT.pdf_links,
          }
        : DEFAULT_RESOURCE_CONTENT
    }, [data]),
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'link',
    keyName: 'id',
  })

  const {
    fields: fieldsPdf,
    append: appendPdf,
    remove: removePdf,
  } = useFieldArray({
    control,
    name: 'pdf_links',
    keyName: 'id',
  })

  // console.log({ fieldsPdf, fields, data, watch: watch() })
  const { mutateAsync: createContent } = useMutation(
    API.CONTENTS.CREATE_CONTENT
  )
  const { mutateAsync: updateContent } = useMutation(
    API.CONTENTS.UPDATE_CONTENT
  )

  const onSubmit = useCallback(
    async (formData) => {
      try {
        if (data?._id) {
          const { data: res } = await updateContent({
            ...formData,
            __v: undefined,
            _id: undefined,
            content_type: undefined,
            id: formData._id,
            module_id: data?.module._id,
            type: 'resource',
            serial: formData.serial + '',
            link: formData.link.map(({ id, _id, __v, ...rest }) => rest),
            pdf_links: formData.pdf_links
              .map(({ link }) => link)
              .filter((link) => link.trim() !== ''),
          })
          setClicked({ ...data, ...res?.data })
        } else {
          await createContent({
            ...formData,
            module_id: data?.module._id,
            type: 'resource',
            link: formData.link.map(({ id, ...rest }) => rest),
            pdf_links: formData.pdf_links
              .map(({ link }) => link)
              .filter((link) => link.trim() !== ''),
          })
        }
        await queryClient.invalidateQueries(
          [
            'GET_FULL_COURSE_TREE',
            { course_id: course?._id, all_modules: true },
          ],
          {
            refetchInactive: true,
          }
        )
        toast.success(
          `Successfully ${data?._id ? 'updated' : 'created'} a content`
        )
        setCounter((value) => value + 1)
      } catch (err) {
        toast.error(err?.response?.data?.msg || err?.message)
      }
    },
    [data, course]
  )

  return (
    <div className='py-3'>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className='form-group d-flex align-align-items-end gap-3'>
          <div style={{ flex: '40px 0 0' }} className='d-flex align-items-end'>
            <Input full type='checkbox' {...register('public_to_access')} />
          </div>
          <div style={{ flex: '1 0 0' }} className='d-flex align-items-center'>
            Make it public
          </div>
        </div>
        <div className='form-group'>
          <Input
            full
            type='number'
            label='Serial'
            placeholder='Serial number of the Resource'
            {...register('serial', {
              valueAsNumber: true,
            })}
          />
        </div>
        <div className='form-group'>
          <Input
            full
            label='Resource Title'
            placeholder='Name of the Resource'
            {...register('title')}
          />
        </div>
        <div className='form-group'>
          <Textarea
            width='100%'
            type='editor'
            label='Resource Description'
            placeholder='Embedded link'
            defaultEditorValue={watch('description')}
            onEditorChange={(_, c) => setValue('description', c)}
          />
        </div>
        <div className='form-group'>
          <h4 className='adminManageCourse__label'>File List</h4>
          <div className='adminManageCourse__linkList'>
            {fields.map((item, ind) => (
              <div
                className='adminManageCourse__listItem'
                key={item?._id || item?.id}
              >
                <div>
                  <Input
                    full
                    type='file'
                    defaultFile={item?.link}
                    isLoading={(value) => setFileUploading(value)}
                    onFile={(link) => {
                      setFileUploading(false)
                      setValue(`link[${ind}].link`, link)
                    }}
                  />
                </div>
                <div>
                  <Input
                    full
                    placeholder='File Name'
                    {...register(`link[${ind}].name`)}
                  />
                </div>
                <div>
                  {ind === fields?.length - 1 ? (
                    <button
                      type='button'
                      onClick={() =>
                        append(DEFAULT_RESOURCE_CONTENT['link'][0])
                      }
                    >
                      <TiPlus />
                    </button>
                  ) : (
                    <button type='button' onClick={() => remove(ind)}>
                      <TiTimes />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className='form-group'>
          <h4 className='adminManageCourse__label'>Pdf List</h4>
          <div className='adminManageCourse__linkList'>
            {fieldsPdf.map((item, ind) => (
              <div className='adminManageCourse__listItem' key={item.id}>
                <div>
                  <Input
                    placeholder='drive link'
                    {...register(`pdf_links[${ind}].link`)}
                  />
                </div>
                <div>
                  {ind === fieldsPdf?.length - 1 ? (
                    <button
                      type='button'
                      onClick={() =>
                        appendPdf(DEFAULT_RESOURCE_CONTENT['pdf_links'][0])
                      }
                    >
                      <TiPlus />
                    </button>
                  ) : (
                    <button type='button' onClick={() => removePdf(ind)}>
                      <TiTimes />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className='form-group'>
          <Button disabled={fileUploading} type='submit'>
            {data?._id ? 'UPDATE' : 'SAVE'} CONTENT
          </Button>
        </div>
      </form>
    </div>
  )
}

const DEFAULT_VIDEO_CONTENT = {
  title: '',
  module_id: '',
  serial: 0,
  description: '',
  public_to_access: false,
  time_stamp: [
    {
      id: uuid(),
      title: '',
      time: '',
    },
  ],
  link: '',
}
function ManageCourseVideo({ data, course }) {
  const { setClicked, setCounter } = useManageCourse()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control: lectureControl,
  } = useForm({
    defaultValues: useMemo(() => {
      return data?._id
        ? {
            ...data,
            time_stamp: data?.time_stamp?.length
              ? data.time_stamp
              : DEFAULT_VIDEO_CONTENT.time_stamp,
            module: undefined,
          }
        : DEFAULT_VIDEO_CONTENT
    }, [data]),
  })
  const { fields, append, remove } = useFieldArray({
    control: lectureControl,
    keyName: 'id',
    name: 'time_stamp',
  })
  const { mutateAsync: createContent } = useMutation(
    API.CONTENTS.CREATE_CONTENT
  )
  const { mutateAsync: updateContent } = useMutation(
    API.CONTENTS.UPDATE_CONTENT
  )

  const onSubmit = useCallback(
    async (formData) => {
      try {
        if (data?._id) {
          const { data: res } = await updateContent({
            ...formData,
            __v: undefined,
            _id: undefined,
            content_type: undefined,
            id: formData?._id,
            module_id: data?.module?._id,
            type: 'lecture',
            serial: formData.serial + '',
            time_stamp: formData.time_stamp.map(({ id, ...rest }) => rest),
          })
          setClicked({ ...data, ...res?.data })
        } else {
          await createContent({
            ...formData,
            time_stamp: formData.time_stamp.map(({ id, ...rest }) => rest),
            module_id: data?.module?._id,
            type: 'lecture',
          })
        }
        toast.success(
          `Successfully ${data?._id ? 'updated' : 'created'} a content`
        )
        await queryClient.invalidateQueries(
          [
            'GET_FULL_COURSE_TREE',
            { course_id: course?._id, all_modules: true },
          ],
          {
            refetchInactive: true,
          }
        )
        setCounter((value) => value + 1)
      } catch (err) {
        toast.error(err?.response?.data?.msg || err?.message)
      }
    },
    [data, course]
  )

  return (
    <div className='py-3'>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className='form-group d-flex align-align-items-end gap-3'>
          <div style={{ flex: '40px 0 0' }} className='d-flex align-items-end'>
            <Input full type='checkbox' {...register('public_to_access')} />
          </div>
          <div style={{ flex: '1 0 0' }} className='d-flex align-items-center'>
            Make it public
          </div>
        </div>
        <div className='form-group'>
          <Input
            full
            type='number'
            label='Serial'
            placeholder='Serial number of the Video'
            {...register('serial', {
              valueAsNumber: true,
            })}
          />
        </div>
        <div className='form-group'>
          <Input
            full
            label='Video Title'
            placeholder='Name of the Video'
            {...register('title')}
          />
        </div>
        <div className='form-group'>
          <Input
            full
            label='Video Embed URL'
            placeholder='Embedded link'
            {...register('link')}
          />
        </div>
        <div className='form-group'>
          <Textarea
            width='100%'
            type='editor'
            label='Video Description'
            placeholder='Description of the video'
            defaultEditorValue={watch('description')}
            onEditorChange={(_, c) => setValue('description', c)}
          />
        </div>
        <div className='form-group'>
          <h4 className='adminManageCourse__label'>Timestamps</h4>
          <div className='adminManageCourse__linkList'>
            {fields.map((item, ind) => (
              <div
                className='adminManageCourse__listItem'
                key={item?._id || item?.id}
              >
                <div>
                  <Input
                    full
                    placeholder='Title'
                    {...register(`time_stamp[${ind}].title`)}
                  />
                </div>
                <div>
                  <Input
                    full
                    placeholder='Min:Sec, e.g. 02:00'
                    {...register(`time_stamp[${ind}].time`)}
                  />
                </div>
                <div>
                  {ind === fields?.length - 1 ? (
                    <button
                      type='button'
                      onClick={() =>
                        append(DEFAULT_VIDEO_CONTENT['time_stamp'][0])
                      }
                    >
                      <TiPlus />
                    </button>
                  ) : (
                    <button type='button' onClick={() => remove(ind)}>
                      <TiTimes />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className='form-group'>
          <Button type='submit'>{data?._id ? 'UPDATE' : 'SAVE'} CONTENT</Button>
        </div>
      </form>
    </div>
  )
}
