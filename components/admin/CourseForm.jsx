import { API } from '@/api'
import CourseDescriptionEditor from '@/components/admin/shared/CourseDescriptionEditor'
import { BATCHES, GROUPS, TARGETS, getBatch, getCourseGroups, getCourseTargets } from '@/utils/courseFilters'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useCallback, useMemo, useState } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import Select, { createFilter } from 'react-select'
import CreatableSelect from 'react-select/creatable'
import { toast } from 'react-toastify'

// Admin: add / edit a course, bundle or membership as a full page (redesign
// "ACourseForm" board). Fields, checks and the create / update calls are the
// same as the old pop-up (components/admin/modals/AddEditCourse.jsx).

const C = { ink: '#221638', muted: '#5C5668', faint: '#716B7D', line: '#ECE8F1', soft: '#F5F1F9', red: '#C9281E' }

// overview, discount, duration, lessons and access are kept in the data but
// not shown in the form: nothing on the website uses them.
export const DEFAULT_VALUE = {
  title: '',
  short_id: '',
  description: '',
  description_mode: 'rich',
  description_html: '',
  description_css: '',
  overview: '',
  curriculum: '',
  instructor_name: '',
  price: 0,
  discount: '',
  free: 'false',
  duration: 0,
  lessons: 0,
  access: '',
  google_form_link: '',
  google_sheet_link: '',
  google_sheet_tab_name: 'Sheet1',
  exam_batch_links: [],
  promotional_content_link: '',
  banner: '',
  preview: [],
  thumbnail: '',
  type: 'bundle',
  course_ids: [],
  filter: [],
  catalog_batch: '',
  catalog_groups: [],
  catalog_targets: [],
  roll_code: '',
  hide: true,
  roll_starts_from: '',
  referral_bonus: 0,
  fb_group_links: [],
  addon_course_ids: [],
  old_price: '',
  package_tagline: '',
  package_html: '',
  package_order: 0,
  is_popular: false,
  package_flow: false,
  package_course_ids: [],
  package_validity: '',
  addon_ids: [],
}

const toOption = (course) => ({ value: course?._id, label: course?.title })
const toAddonOption = (addon) => ({ value: addon?._id, label: `${addon?.title}${addon?.status === 'inactive' ? ' (inactive)' : ''}` })
// Course pickers search the course name only (not the hidden id).
const byName = createFilter({ stringify: (option) => option.label })
const coursePickerProps = (loading) => ({ filterOption: byName, isLoading: loading, loadingMessage: () => 'Loading courses...' })
const getIds = (options = []) => options.map((option) => String(option.value))
const BATCH_OPTIONS = BATCHES.map(({ id, label }) => ({ value: id, label }))
const GROUP_OPTIONS = GROUPS.filter(({ id }) => id !== 'all').map(({ id, label }) => ({ value: id, label }))
const TARGET_OPTIONS = TARGETS.map(({ id, label }) => ({ value: id, label }))
const hydrateCatalog = (course) => ({
  ...course,
  catalog_batch: course.catalog_batch || getBatch(course),
  catalog_groups: course.catalog_groups?.length ? course.catalog_groups : getCourseGroups(course),
  catalog_targets: course.catalog_targets?.length ? course.catalog_targets : getCourseTargets(course),
})

export const toFormValues = (data) => {
  if (!data) return DEFAULT_VALUE
  const d = hydrateCatalog(data)
  const common = {
    ...d,
    fb_group_links: d.fb_group_links?.map((f) => ({ label: f.label, link: f.link })) || [],
    addon_course_ids: d.addon_course_ids?.map(toOption) || [],
    package_course_ids: d.package_course_ids?.filter(Boolean).map(toOption) || [],
    addon_ids: d.addon_ids?.filter(Boolean).map(toAddonOption) || [],
  }
  if (d.type === 'course') return { ...common, free: d.free ? 'true' : 'false' }
  return { ...common, course_ids: d.course_ids?.map((c) => ({ value: c._id, label: c.title })) || [] }
}

// ---------- small building blocks ----------
export const field = { width: '100%', boxSizing: 'border-box', height: '48px', padding: '0 14px', borderRadius: '14px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.ink, font: '500 15px Inter, LiPurno, sans-serif', outline: 'none' }
export const area = { ...field, height: 'auto', padding: '12px 14px', lineHeight: 1.5, resize: 'vertical' }
export const Card = ({ title, sub, children, id }) => (
  <section aria-labelledby={id} style={{ background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '24px', padding: '22px', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
    <div>
      <h2 id={id} style={{ margin: 0, fontSize: '19px', fontWeight: 800, color: C.ink }}>
        {title}
      </h2>
      {sub && <p style={{ margin: '4px 0 0', fontSize: '14px', color: C.muted }}>{sub}</p>}
    </div>
    {children}
  </section>
)
const Label = ({ htmlFor, children, required, hint, as }) => {
  const Tag = as || 'label'
  return (
    <Tag htmlFor={htmlFor} style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 700, color: C.ink }}>
      {children}
      {required && <span style={{ color: C.red }}> *</span>}
      {hint && <span style={{ fontWeight: 500, color: C.faint }}> {hint}</span>}
    </Tag>
  )
}
export const Help = ({ children }) => <span style={{ display: 'block', marginTop: '6px', fontSize: '13px', color: C.faint }}>{children}</span>
export const Row = ({ children, cols = 2 }) => (
  <div className='pmf-row' style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gap: '14px' }}>
    {children}
  </div>
)
export const Field = ({ label, id, required, help, hint, children }) => (
  <div style={{ minWidth: 0 }}>
    {label && (
      <Label htmlFor={id} required={required} hint={hint}>
        {label}
      </Label>
    )}
    {children}
    {help && <Help>{help}</Help>}
  </div>
)
export const Segment = ({ value, options, onChange, label }) => (
  <div role='radiogroup' aria-label={label} style={{ display: 'flex', gap: '4px', padding: '4px', background: C.soft, borderRadius: '16px' }}>
    {options.map((o) => (
      <button key={o.value} type='button' role='radio' aria-checked={value === o.value} onClick={() => onChange(o.value)} style={{ flex: 1, height: '40px', borderRadius: '12px', border: 'none', cursor: 'pointer', font: '700 15px Inter, sans-serif', background: value === o.value ? '#FFFFFF' : 'transparent', color: value === o.value ? C.red : C.muted, boxShadow: value === o.value ? '0 1px 3px rgba(34,22,56,0.1)' : 'none' }}>
        {o.label}
      </button>
    ))}
  </div>
)
export const Toggle = ({ checked, onChange, label, sub, id }) => (
  <label htmlFor={id} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}>
    <input id={id} type='checkbox' role='switch' checked={!!checked} onChange={(e) => onChange(e.target.checked)} style={{ position: 'absolute', opacity: 0, width: '1px', height: '1px' }} />
    <span aria-hidden='true' className='pmf-sw' style={{ flexShrink: 0, width: '40px', height: '24px', borderRadius: '999px', background: checked ? C.red : '#E2DDEA', position: 'relative', transition: 'background .15s', marginTop: '1px' }}>
      <span style={{ position: 'absolute', top: '3px', left: checked ? '19px' : '3px', width: '18px', height: '18px', borderRadius: '50%', background: '#FFFFFF', transition: 'left .15s', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }} />
    </span>
    <span style={{ display: 'flex', flexDirection: 'column' }}>
      <span style={{ fontSize: '14px', fontWeight: 700, color: C.ink }}>{label}</span>
      {sub && <span style={{ fontSize: '13px', color: C.faint }}>{sub}</span>}
    </span>
  </label>
)
const RemoveBtn = ({ onClick, label }) => (
  <button type='button' aria-label={label} onClick={onClick} style={{ flexShrink: 0, width: '32px', height: '32px', borderRadius: '50%', border: 'none', background: 'transparent', color: C.faint, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <svg width='20' height='20' viewBox='0 0 24 24' aria-hidden='true'>
      <circle cx='12' cy='12' r='9' fill='currentColor' opacity='.85' />
      <path d='M9 9l6 6M15 9l-6 6' stroke='#fff' strokeWidth='1.6' strokeLinecap='round' />
    </svg>
  </button>
)
const AddLink = ({ onClick, children }) => (
  <button type='button' onClick={onClick} style={{ alignSelf: 'flex-start', border: 'none', background: 'none', padding: '4px 0', color: C.red, font: '700 14px Inter, sans-serif', cursor: 'pointer' }}>
    + {children}
  </button>
)

// react-select dressed like the design's chip inputs. Rendered inside
// .pmx-keep so the redesign's style reset leaves its own CSS alone.
const selectStyles = {
  control: (s, st) => ({ ...s, minHeight: '48px', borderRadius: '14px', borderColor: st.isFocused ? '#EC3C31' : C.line, boxShadow: st.isFocused ? '0 0 0 3px rgba(236,60,49,0.15)' : 'none', '&:hover': { borderColor: st.isFocused ? '#EC3C31' : '#D9D3E2' }, fontFamily: 'Inter, LiPurno, sans-serif', fontSize: '15px' }),
  valueContainer: (s) => ({ ...s, padding: '4px 10px', gap: '4px' }),
  multiValue: (s) => ({ ...s, background: '#FDECEA', borderRadius: '8px', margin: 0 }),
  multiValueLabel: (s) => ({ ...s, color: C.red, fontWeight: 700, fontSize: '13px', padding: '4px 4px 4px 8px' }),
  multiValueRemove: (s) => ({ ...s, color: C.red, borderRadius: '0 8px 8px 0', '&:hover': { background: '#F9D5D1', color: '#A3201A' } }),
  placeholder: (s) => ({ ...s, color: '#9A94A6' }),
  menu: (s) => ({ ...s, borderRadius: '14px', overflow: 'hidden', boxShadow: '0 18px 40px rgba(34,22,56,0.14)', zIndex: 50 }),
  menuPortal: (s) => ({ ...s, zIndex: 2000 }),
  option: (s, st) => ({ ...s, fontFamily: 'Inter, LiPurno, sans-serif', fontSize: '14px', background: st.isSelected ? C.soft : st.isFocused ? '#FAF8FC' : '#FFFFFF', color: st.isSelected ? C.red : C.ink }),
}
const portal = typeof document !== 'undefined' ? document.body : null
export const Pick = (props) => (
  <div className='pmx-keep'>
    <Select styles={selectStyles} menuPortalTarget={portal} {...props} />
  </div>
)
const PickCreatable = (props) => (
  <div className='pmx-keep'>
    <CreatableSelect styles={selectStyles} menuPortalTarget={portal} {...props} />
  </div>
)

function ImageDrop({ label, ratio, value, onChange, id }) {
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState('')
  const { mutateAsync: uploadFile } = useMutation(API.MISC.UPLOAD_FILE)
  const onFiles = async (files) => {
    const [file] = files || []
    if (!file) return
    setPreview(URL.createObjectURL(file))
    setBusy(true)
    try {
      const { data } = await uploadFile([file])
      const path = data?.photo?.[0]?.path
      if (!path) throw new Error('Upload failed')
      onChange(path)
    } catch (e) {
      toast.error('Could not upload the image. Try again.')
      setPreview('')
    } finally {
      setBusy(false)
    }
  }
  const src = preview || value
  return (
    <Field label={label} id={id} required>
      <label htmlFor={id} className='pmf-drop' style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', aspectRatio: ratio === '3:1' ? '16 / 9' : '16 / 9', borderRadius: '16px', border: `1.5px dashed ${src ? C.line : '#D9D3E2'}`, background: src ? '#FFFFFF' : '#FCFBFD', cursor: 'pointer', overflow: 'hidden', textAlign: 'center' }}>
        <input id={id} type='file' accept='image/*' onChange={(e) => onFiles(e.target.files)} style={{ position: 'absolute', opacity: 0, width: '1px', height: '1px' }} />
        {src ? (
          <>
            <img src={src} alt='' style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: '#F3F0F7' }} />
            <span style={{ position: 'absolute', bottom: '10px', right: '10px', padding: '6px 12px', borderRadius: '999px', background: 'rgba(34,22,56,0.78)', color: '#FFFFFF', fontSize: '13px', fontWeight: 700 }}>{busy ? 'Uploading…' : 'Change image'}</span>
          </>
        ) : (
          <>
            <span aria-hidden='true' style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#FDECEA', color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width='20' height='20' viewBox='0 0 24 24'>
                <path d='M12 16V5M7 9.5L12 5l5 4.5' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' />
                <path d='M5 15v2.5A1.5 1.5 0 006.5 19h11a1.5 1.5 0 001.5-1.5V15' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' />
              </svg>
            </span>
            <span style={{ fontSize: '15px', fontWeight: 700, color: C.red }}>{busy ? 'Uploading…' : 'Upload image'}</span>
            <span style={{ fontSize: '13px', color: C.faint }}>PNG or JPG, {ratio}</span>
          </>
        )}
      </label>
    </Field>
  )
}

function UrlList({ fields, register, name, remove, append, placeholder, addLabel, removeLabel }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {fields.map((f, idx) => (
        <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input aria-label={`${removeLabel} ${idx + 1}`} placeholder={placeholder} style={field} {...register(`${name}.${idx}`)} />
          <RemoveBtn label={`Remove ${removeLabel.toLowerCase()} ${idx + 1}`} onClick={() => remove(idx)} />
        </div>
      ))}
      <AddLink onClick={() => append('')}>{addLabel}</AddLink>
    </div>
  )
}

export default function CourseForm({ data }) {
  const router = useRouter()
  const isEdit = !!data?._id
  const initial = useMemo(() => toFormValues(data), [data])
  const queryClient = useQueryClient()

  const { data: allCoursesData } = useQuery({
    queryKey: [API.COURSES.GET_COURSES.name, { admin: true }],
    queryFn: API.COURSES.GET_COURSES,
    staleTime: 5 * 60 * 1000,
    cacheTime: 30 * 60 * 1000,
  })
  const coursesLoading = !Array.isArray(allCoursesData?.data)
  const courseOptions = (coursesLoading ? [] : allCoursesData.data).filter((c) => c._id !== data?._id).map((c) => ({ value: c._id, label: c.title, type: c.type }))
  const { data: coursesFiltersData } = useQuery([API.COURSES.GET_COURSE_FILTERS.name], API.COURSES.GET_COURSE_FILTERS)
  const filterOptions = JSON.parse(coursesFiltersData?.data?.data || '[]').map((item) => ({ label: item._id, value: item._id }))
  const { data: addonsData } = useQuery({ queryKey: [API.ADDONS.GET_ADDONS.name], queryFn: API.ADDONS.GET_ADDONS })
  const addonOptions = (Array.isArray(addonsData?.data) ? addonsData.data : []).map(toAddonOption)

  const { register, handleSubmit, watch, setValue, control } = useForm({ defaultValues: initial })
  const type = watch('type')
  const isMembership = type === 'membership'
  const packageFlow = watch('package_flow')
  const catalogGroups = watch('catalog_groups') || []
  const free = watch('free')

  const fb = useFieldArray({ name: 'fb_group_links', control })
  const previews = useFieldArray({ name: 'preview', control })
  const examLinks = useFieldArray({ name: 'exam_batch_links', control })

  const { mutateAsync: createCourse, isLoading: isCreateLoading } = useMutation(API.COURSES.CREATE_COURSE)
  const { mutateAsync: updateCourse, isLoading: isUpdateLoading } = useMutation(API.COURSES.UPDATE_COURSE)
  const saving = isCreateLoading || isUpdateLoading

  const onSubmit = useCallback(
    async (rawData) => {
      try {
        if (!rawData.title?.trim()) throw new Error('Please add a title.')
        if ((type === 'bundle' || isMembership) && !rawData.course_ids?.length) throw new Error(isMembership ? 'Choose at least one package for this membership.' : 'Choose the courses in this bundle.')
        if (!rawData.banner) throw new Error('Please upload a banner image.')
        if (!rawData.thumbnail) throw new Error('Please upload a thumbnail image.')
        if (!isMembership && !(type === 'course' && rawData.free === 'true') && (rawData.price === '' || Number.isNaN(Number(rawData.price)))) throw new Error('Please add a price.')
        if (rawData.description_mode === 'html' && !rawData.description_html?.trim()) throw new Error('Add custom HTML or choose the text editor.')
        if (rawData.description_mode !== 'html' && !rawData.description?.trim()) throw new Error('Please add a description.')
        if (type === 'course' && rawData.package_flow && !rawData.package_course_ids?.length) throw new Error('Choose at least one package, or turn the package checkout off.')
        if (!isMembership && !rawData.catalog_batch) throw new Error('Choose a catalog batch.')
        if (!isMembership && !rawData.catalog_groups?.length) throw new Error('Choose at least one catalog group.')
        if (!isMembership && rawData.catalog_groups.includes('science') && !rawData.catalog_targets?.length) throw new Error('Choose at least one target for a science course.')
        const formData = {
          ...rawData,
          price: Number(rawData.price) || 0,
          description: rawData.description || rawData.description_html,
          addon_course_ids: isMembership ? [] : getIds(rawData.addon_course_ids),
          addon_ids: isMembership ? [] : getIds(rawData.addon_ids),
          package_flow: type === 'course' && !!rawData.package_flow,
          package_course_ids: type === 'course' && rawData.package_flow ? getIds(rawData.package_course_ids) : [],
          old_price: Number(rawData.old_price) || 0,
          package_order: Number(rawData.package_order) || 0,
          catalog_batch: isMembership ? undefined : rawData.catalog_batch,
          catalog_groups: isMembership ? [] : rawData.catalog_groups || [],
          catalog_targets: !isMembership && rawData.catalog_groups?.includes('science') ? rawData.catalog_targets || [] : [],
          ...(isMembership ? { price: 0 } : {}),
        }
        const typed =
          type === 'bundle' || isMembership
            ? { ...formData, discount: formData.discount || 'N/A', course_ids: formData.course_ids.map((c) => String(c.value)) }
            : { ...formData, free: formData.free === 'true', discount: formData.discount || 'N/A', course_ids: undefined }
        if (isEdit) {
          const body = { ...typed, _id: undefined, __v: undefined, id: data._id }
          // The API ignores empty values, so a single space is what clears saved text.
          ;['curriculum', 'package_tagline', 'package_html', 'package_validity'].forEach((f) => {
            if (initial[f]?.trim() && !body[f]?.trim()) body[f] = ' '
          })
          await updateCourse(body)
        } else {
          await createCourse(typed)
        }
        toast.success(`Successfully ${isEdit ? 'updated' : 'created'} a ${type}`)
        await queryClient.invalidateQueries(API.COURSES.GET_COURSES.name)
        await queryClient.invalidateQueries(API.COURSES.GET_COURSE_FILTERS.name)
        router.push('/admin/courses')
      } catch (err) {
        toast.error(err?.response?.data?.msg || err?.message)
      }
    },
    [data, initial, type, isMembership, isEdit]
  )

  const typeWord = type === 'membership' ? 'membership' : type === 'bundle' ? 'bundle' : 'course'

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ color: C.ink, fontFamily: 'Inter, LiPurno, sans-serif' }}>
      <Link href='/admin/courses'>
        <a style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: C.muted, textDecoration: 'none' }}>‹ Courses</a>
      </Link>
      <h1 style={{ margin: '8px 0 0', fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>{isEdit ? `Edit ${typeWord}` : 'Add course'}</h1>
      <p style={{ margin: '6px 0 22px', fontSize: '15px', color: C.muted }}>{isEdit ? data.title : 'Fields marked * are required'}</p>

      <div className='pmf-grid' style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 316px', gap: '18px', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', minWidth: 0 }}>
          <Card title='Basics' id='pmf-basics'>
            {!isEdit && (
              <Field label='Type'>
                <Segment
                  label='Type'
                  value={type}
                  onChange={(v) => setValue('type', v)}
                  options={[
                    { value: 'bundle', label: 'Bundle' },
                    { value: 'course', label: 'Course' },
                    { value: 'membership', label: 'Membership' },
                  ]}
                />
              </Field>
            )}
            <Field label='Title' id='pmf-title' required>
              <input id='pmf-title' placeholder='e.g. (HSC 26) PM Medical + Varsity Bundle' style={field} {...register('title')} />
            </Field>
            {(type === 'bundle' || isMembership) && (
              <Field label={isMembership ? 'Packages in this membership' : 'Courses in this bundle'} id='pmf-course-ids' required>
                <Controller
                  name='course_ids'
                  control={control}
                  render={({ field: f }) => (
                    <Pick {...f} inputId='pmf-course-ids' isMulti isClearable placeholder={isMembership ? 'Select a course or bundle for each package' : 'Search and select courses'} options={isMembership ? courseOptions.filter((o) => o.type !== 'membership') : courseOptions} {...coursePickerProps(coursesLoading)} />
                  )}
                />
              </Field>
            )}
            <Row>
              <Field label='Alias name' id='pmf-alias' help='Used in the course link'>
                <input id='pmf-alias' placeholder='short-id' style={field} {...register('short_id')} />
              </Field>
              <Field label='Instructor name' id='pmf-instr'>
                <input id='pmf-instr' placeholder='Rahat Noman' style={field} {...register('instructor_name')} />
              </Field>
            </Row>
          </Card>

          <Card title='Catalog' sub='Where the course shows on the public Courses page' id='pmf-catalog'>
            {!isMembership && (
              <Row>
                <Field label='Batch' id='pmf-batch' required>
                  <Controller
                    name='catalog_batch'
                    control={control}
                    render={({ field: f }) => <Pick inputId='pmf-batch' placeholder='Select batch' options={BATCH_OPTIONS} value={BATCH_OPTIONS.find((o) => o.value === f.value) || null} onChange={(o) => f.onChange(o?.value || '')} onBlur={f.onBlur} />}
                  />
                </Field>
                <Field label='Group' id='pmf-groups' required>
                  <Controller
                    name='catalog_groups'
                    control={control}
                    render={({ field: f }) => <Pick inputId='pmf-groups' placeholder='Add...' options={GROUP_OPTIONS} isMulti isClearable value={GROUP_OPTIONS.filter((o) => f.value?.includes(o.value))} onChange={(os) => f.onChange(os.map((o) => o.value))} onBlur={f.onBlur} />}
                  />
                </Field>
              </Row>
            )}
            {!isMembership && catalogGroups.includes('science') && (
              <Field label='Target' id='pmf-targets' required>
                <Controller
                  name='catalog_targets'
                  control={control}
                  render={({ field: f }) => <Pick inputId='pmf-targets' placeholder='Medical, Engineering, Varsity...' options={TARGET_OPTIONS} isMulti isClearable value={TARGET_OPTIONS.filter((o) => f.value?.includes(o.value))} onChange={(os) => f.onChange(os.map((o) => o.value))} onBlur={f.onBlur} />}
                />
              </Field>
            )}
            <Field label='Filters' id='pmf-filters' help='Matches the filter chips on the Courses list'>
              <Controller
                name='filter'
                control={control}
                render={({ field: f }) => <PickCreatable inputId='pmf-filters' placeholder='Add...' options={filterOptions} isMulti isClearable value={(f.value || []).map((v) => ({ label: v, value: v }))} onChange={(os) => f.onChange((os || []).map((o) => o.value))} />}
              />
            </Field>
          </Card>

          <Card title='Media' id='pmf-media'>
            <Row>
              <ImageDrop id='pmf-banner' label='Banner (3:1)' ratio='3:1' value={watch('banner')} onChange={(v) => setValue('banner', v)} />
              <ImageDrop id='pmf-thumb' label='Thumbnail (16:9)' ratio='16:9' value={watch('thumbnail')} onChange={(v) => setValue('thumbnail', v)} />
            </Row>
            <Field label='Preview URLs'>
              <UrlList fields={previews.fields} register={register} name='preview' remove={previews.remove} append={previews.append} placeholder='https://youtu.be/...' addLabel='Add a preview URL' removeLabel='Preview URL' />
            </Field>
          </Card>

          <Card title='Description' id='pmf-desc'>
            <div className='pmx-keep pmf-editor'>
              <CourseDescriptionEditor watch={watch} setValue={setValue} />
            </div>
            <Field label='Curriculum' id='pmf-curr' hint='(optional)' help='One point per line; leave empty to hide this section'>
              <textarea id='pmf-curr' rows={4} placeholder={'Live classes every week\nFull exam batch access\nOne-to-one mentor support'} style={area} {...register('curriculum')} />
            </Field>
            <Field label='Package tagline' id='pmf-tagline' help='Short line on the package card'>
              <input id='pmf-tagline' placeholder='নিয়মিত ক্লাস + পরীক্ষা + গাইডলাইন' style={field} {...register('package_tagline')} />
            </Field>
            {!isMembership && (
              <Field label='Package HTML' id='pmf-phtml' hint='(optional, scripts are removed)'>
                <textarea id='pmf-phtml' rows={5} placeholder='<div>…</div>' style={{ ...area, fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '13px' }} {...register('package_html')} />
              </Field>
            )}
          </Card>

          {!isMembership && (
            <Card title='Packages & add-ons' id='pmf-packages'>
              {type === 'course' && (
                <>
                  <Toggle id='pmf-pflow' checked={packageFlow} onChange={(v) => setValue('package_flow', v)} label='Package checkout' sub='“ভর্তি হন” first asks the student to choose a package and add-ons' />
                  {packageFlow && (
                    <Field label='Packages' id='pmf-pkgs' required help='Each package uses its own price, regular price, tagline, details HTML, badge, order and validity — set them in that package’s own form.'>
                      <Controller
                        name='package_course_ids'
                        control={control}
                        render={({ field: f }) => <Pick {...f} inputId='pmf-pkgs' isMulti isClearable placeholder='e.g. Starter, Achiever, Topper' options={courseOptions.filter((o) => o.type !== 'membership')} {...coursePickerProps(coursesLoading)} />}
                      />
                    </Field>
                  )}
                </>
              )}
              <Row>
                <Field label='Validity' id='pmf-valid' help='Shown when this is a package'>
                  <input id='pmf-valid' placeholder='Valid till 31 Dec, 2026' style={field} {...register('package_validity')} />
                </Field>
                <Field label='Old price' id='pmf-old' hint='(optional)' help='Shown struck through; must be a true previous price'>
                  <input id='pmf-old' type='number' min={0} placeholder='5000' style={field} {...register('old_price')} />
                </Field>
              </Row>
              <Row>
                <Field label='Add-on items' id='pmf-addons' help='Manage them under Add-ons'>
                  <Controller name='addon_ids' control={control} render={({ field: f }) => <Pick {...f} inputId='pmf-addons' isMulti isClearable placeholder='Add...' options={addonOptions} />} />
                </Field>
                <Field label='Course add-ons at checkout' id='pmf-addon-courses'>
                  <Controller
                    name='addon_course_ids'
                    control={control}
                    render={({ field: f }) => <Pick {...f} inputId='pmf-addon-courses' isMulti isClearable placeholder='Add...' options={courseOptions.filter((o) => o.type !== 'membership')} {...coursePickerProps(coursesLoading)} />}
                  />
                </Field>
              </Row>
            </Card>
          )}

          <Card title='Links & integrations' id='pmf-links'>
            {!isMembership && (
              <Row>
                <Field label='Google Sheet link' id='pmf-sheet'>
                  <input id='pmf-sheet' placeholder='https://docs.google.com/...' style={field} {...register('google_sheet_link')} />
                </Field>
                <Field label='Google Sheet tab name' id='pmf-tab'>
                  <input id='pmf-tab' placeholder='Sheet1' style={field} {...register('google_sheet_tab_name')} />
                </Field>
              </Row>
            )}
            <Field label='Exam Batch links'>
              <UrlList fields={examLinks.fields} register={register} name='exam_batch_links' remove={examLinks.remove} append={examLinks.append} placeholder='https://exambatch.app/...' addLabel='Add an Exam Batch link' removeLabel='Exam Batch link' />
            </Field>
            <Field label='Promotional content link' id='pmf-promo'>
              <input id='pmf-promo' placeholder='https://' style={field} {...register('promotional_content_link')} />
            </Field>
            <Field label='FB groups'>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {fb.fields.map((f, idx) => (
                  <div key={f.id} className='pmf-fb' style={{ display: 'grid', gridTemplateColumns: 'minmax(0,0.8fr) minmax(0,1.4fr) auto', gap: '8px', alignItems: 'center' }}>
                    <input aria-label={`FB group ${idx + 1} name`} placeholder='Group name' style={field} {...register(`fb_group_links.${idx}.label`)} />
                    <input aria-label={`FB group ${idx + 1} link`} placeholder='https://facebook.com/groups/...' style={field} {...register(`fb_group_links.${idx}.link`)} />
                    <RemoveBtn label={`Remove FB group ${idx + 1}`} onClick={() => fb.remove(idx)} />
                  </div>
                ))}
                <AddLink onClick={() => fb.append({ label: '', link: '' })}>Add a FB group</AddLink>
              </div>
            </Field>
          </Card>

          {!isMembership && (
            <Card title='Roll & referral' id='pmf-roll'>
              <Row cols={3}>
                <Field label='Roll code' id='pmf-roll-code'>
                  <input id='pmf-roll-code' placeholder='PM26' style={field} {...register('roll_code')} />
                </Field>
                <Field label='Roll starts from' id='pmf-roll-from'>
                  <input id='pmf-roll-from' type='number' placeholder='1001' style={field} {...register('roll_starts_from')} />
                </Field>
                <Field label='Referral bonus' id='pmf-ref' help='Taka paid to the referring affiliate'>
                  <input id='pmf-ref' type='number' placeholder='200' style={field} {...register('referral_bonus')} />
                </Field>
              </Row>
            </Card>
          )}
        </div>

        <aside className='pmf-side' style={{ position: 'sticky', top: '88px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {!isMembership && (
            <Card title='Pricing' id='pmf-pricing'>
              {type === 'course' && (
                <Segment
                  label='Paid or free'
                  value={free === 'true' ? 'true' : 'false'}
                  onChange={(v) => setValue('free', v)}
                  options={[
                    { value: 'false', label: 'Paid' },
                    { value: 'true', label: 'Free' },
                  ]}
                />
              )}
              <Field label='Price' id='pmf-price' required help='Taka'>
                <input id='pmf-price' type='number' min={0} placeholder='4000' style={field} {...register('price')} />
              </Field>
            </Card>
          )}
          <Card title='Visibility' id='pmf-vis'>
            <Toggle id='pmf-hide' checked={watch('hide')} onChange={(v) => setValue('hide', v)} label='Hide from the website' sub='Only admins see a hidden course' />
            {!isMembership && (
              <>
                <Toggle id='pmf-popular' checked={watch('is_popular')} onChange={(v) => setValue('is_popular', v)} label='“Most Popular” badge' />
                <Field label='Package display order' id='pmf-order' help='Lower shows first'>
                  <input id='pmf-order' type='number' style={field} {...register('package_order')} />
                </Field>
              </>
            )}
          </Card>
          <button type='submit' disabled={saving} className='pmc-primary' style={{ height: '52px', borderRadius: '999px', border: 'none', background: C.red, color: '#FFFFFF', font: '700 16px Inter, sans-serif', cursor: saving ? 'wait' : 'pointer', opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : `Create ${typeWord}`}
          </button>
          <Link href='/admin/courses'>
            <a style={{ height: '48px', borderRadius: '999px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.ink, font: '700 16px Inter, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>Cancel</a>
          </Link>
        </aside>
      </div>
    </form>
  )
}
