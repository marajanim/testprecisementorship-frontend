import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import { Field, Help, Pick, Row, Segment, area, field } from '@/components/admin/CourseForm'
import { ADMIN_ICONS } from '@/components/pm/admin/adminIcons'
import { createMarkup } from '@/lib/utils'
import { formatPrice } from '@/utils/courseFilters'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'

// Admin: checkout add-on items (redesign "AAddons" + "AMAddonDel" boards).
// List on the left, add / edit form in a side panel, designed delete dialog.
// Same API calls and checks as the old pop-up form.

const C = { ink: '#221638', muted: '#5C5668', faint: '#716B7D', line: '#ECE8F1', soft: '#F5F1F9', red: '#C9281E' }
const EMPTY = { title: '', subtitle: '', thumbnail: '', price: '', old_price: '', details_html: '', status: 'active', course_id: null, sort_order: 0 }
const toValues = (a) =>
  a ? { ...EMPTY, ...a, old_price: a.old_price || '', course_id: a.course_id?._id ? { value: a.course_id._id, label: a.course_id.title } : null } : EMPTY
const Svg = ({ svg }) => <span aria-hidden='true' style={{ display: 'flex', flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
const X = '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
const WARN = '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 3l10 18H2L12 3z" fill="currentColor"/><path d="M12 10v5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="18" r="1.1" fill="#fff"/></svg>'
const SEARCH = '<svg width="18" height="18" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'

function Thumb({ src }) {
  return src ? (
    <img src={src} alt='' style={{ width: '48px', height: '48px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0, background: C.soft }} />
  ) : (
    <span aria-hidden='true' style={{ width: '48px', height: '48px', borderRadius: '12px', background: C.soft, color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: ADMIN_ICONS['Add-ons'] }} />
  )
}

function ThumbInput({ value, onChange }) {
  const [busy, setBusy] = useState(false)
  const { mutateAsync: uploadFile } = useMutation(API.MISC.UPLOAD_FILE)
  const onFiles = async (files) => {
    const [file] = files || []
    if (!file) return
    setBusy(true)
    try {
      const { data } = await uploadFile([file])
      const path = data?.photo?.[0]?.path
      if (!path) throw new Error()
      onChange(path)
    } catch {
      toast.error('Could not upload the image. Try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
      <label htmlFor='pma-addon-file' className='pmf-drop' title='Upload image' style={{ position: 'relative', flexShrink: 0, width: '68px', height: '48px', borderRadius: '12px', border: `1.5px dashed ${value ? C.line : '#D9D3E2'}`, background: '#FCFBFD', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden' }}>
        <input id='pma-addon-file' type='file' accept='image/*' aria-label='Upload thumbnail' onChange={(e) => onFiles(e.target.files)} style={{ position: 'absolute', opacity: 0, width: '1px', height: '1px' }} />
        {value ? <img src={value} alt='' style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '12px', fontWeight: 700, color: C.red }}>{busy ? '…' : 'Upload'}</span>}
      </label>
      <input aria-label='Thumbnail image URL' placeholder='…or paste an image URL' value={value || ''} onChange={(e) => onChange(e.target.value)} style={{ ...field, height: '48px' }} />
    </div>
  )
}

function AddonForm({ addon, onClose }) {
  const queryClient = useQueryClient()
  const isEdit = !!addon?._id
  const [safeHtml, setSafeHtml] = useState('')
  const { data: coursesData } = useQuery({
    queryKey: [API.COURSES.GET_COURSES.name, { admin: true }],
    queryFn: API.COURSES.GET_COURSES,
    staleTime: 5 * 60 * 1000,
    cacheTime: 30 * 60 * 1000,
  })
  const courseOptions = (Array.isArray(coursesData?.data) ? coursesData.data : []).filter((c) => c.type !== 'membership').map((c) => ({ value: c._id, label: c.title }))
  const { register, handleSubmit, watch, setValue, control } = useForm({ defaultValues: toValues(addon) })
  const html = watch('details_html')

  // Same cleaning the checkout uses before showing it.
  useEffect(() => {
    let current = true
    import('dompurify').then(({ default: DOMPurify }) => current && setSafeHtml(DOMPurify.sanitize(html || '')))
    return () => {
      current = false
    }
  }, [html])

  const { mutateAsync: createAddon, isLoading: isCreating } = useMutation(API.ADDONS.CREATE_ADDON)
  const { mutateAsync: updateAddon, isLoading: isUpdating } = useMutation(API.ADDONS.UPDATE_ADDON)
  const saving = isCreating || isUpdating

  const onSubmit = async (raw) => {
    try {
      const payload = {
        title: raw.title?.trim(),
        subtitle: raw.subtitle || '',
        thumbnail: raw.thumbnail || '',
        price: Number(raw.price) || 0,
        old_price: Number(raw.old_price) || 0,
        details_html: raw.details_html || '',
        status: raw.status,
        course_id: raw.course_id?.value || '',
        sort_order: Number(raw.sort_order) || 0,
      }
      if (!payload.title) throw new Error('Please add a title.')
      if (raw.price === '' || raw.price === null) throw new Error('Please add a price.')
      if (payload.old_price && payload.old_price <= payload.price) throw new Error('Regular price must be higher than the selling price (or leave it empty).')
      if (isEdit) await updateAddon({ id: addon._id, ...payload })
      else await createAddon(payload)
      toast.success(isEdit ? 'Add-on updated' : 'Add-on created')
      await queryClient.invalidateQueries(API.ADDONS.GET_ADDONS.name)
      onClose()
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-labelledby='pma-addon-form-title' style={{ background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '24px', padding: '22px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
        <div>
          <h2 id='pma-addon-form-title' style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>
            {isEdit ? 'Edit add-on' : 'New add-on'}
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '14px', color: C.muted }}>Sold at checkout next to a course</p>
        </div>
        <button type='button' aria-label='Close' onClick={onClose} style={{ width: '36px', height: '36px', borderRadius: '10px', border: 'none', background: 'transparent', color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <Svg svg={X} />
        </button>
      </div>
      <Field label='Title' id='pma-a-title' required>
        <input id='pma-a-title' placeholder='e.g. Printed Book Set' style={field} {...register('title')} />
      </Field>
      <Field label='Short subtitle' id='pma-a-sub'>
        <input id='pma-a-sub' placeholder='e.g. ৩টি বই, ঘরে পৌঁছে যাবে' style={field} {...register('subtitle')} />
      </Field>
      <Field label='Thumbnail (16:9)'>
        <ThumbInput value={watch('thumbnail')} onChange={(v) => setValue('thumbnail', v)} />
      </Field>
      <Row>
        <Field label='Price (BDT)' id='pma-a-price' required help='What the student pays'>
          <input id='pma-a-price' type='number' min={0} placeholder='450' style={field} {...register('price')} />
        </Field>
        <Field label='Regular price' id='pma-a-old' help='Shown struck through'>
          <input id='pma-a-old' type='number' min={0} placeholder='600' style={field} {...register('old_price')} />
        </Field>
      </Row>
      <Field label='Gives access to a course' id='pma-a-course' hint='(optional)' help='Leave empty for something delivered by hand'>
        <Controller name='course_id' control={control} render={({ field: f }) => <Pick value={f.value} onChange={f.onChange} onBlur={f.onBlur} inputId='pma-a-course' isClearable placeholder='Choose a course' options={courseOptions} />} />
      </Field>
      <Field label='Details' id='pma-a-html' hint='(HTML, scripts are removed)'>
        <textarea id='pma-a-html' rows={4} placeholder='<p>…</p>' style={{ ...area, fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '13px' }} {...register('details_html')} />
      </Field>
      {safeHtml && (
        <div>
          <Help>Preview</Help>
          <div className='pmx-keep' style={{ marginTop: '6px', padding: '12px', border: `1px solid ${C.line}`, borderRadius: '14px', fontSize: '14px' }} dangerouslySetInnerHTML={createMarkup(safeHtml)} />
        </div>
      )}
      <Row>
        <Field label='Display order' id='pma-a-order' help='Lower shows first'>
          <input id='pma-a-order' type='number' style={field} {...register('sort_order')} />
        </Field>
        <Field label='Status'>
          <Segment
            label='Status'
            value={watch('status')}
            onChange={(v) => setValue('status', v)}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />
        </Field>
      </Row>
      <button type='submit' disabled={saving} className='pmc-primary' style={{ height: '48px', borderRadius: '999px', border: 'none', background: C.red, color: '#FFFFFF', font: '700 16px Inter, sans-serif', cursor: saving ? 'wait' : 'pointer', opacity: saving ? 0.7 : 1 }}>
        {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create add-on'}
      </button>
    </form>
  )
}

function DeleteDialog({ addon, onCancel, onConfirm, busy }) {
  const cancelRef = useRef(null)
  useEffect(() => {
    cancelRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onCancel()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onCancel])
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div role='alertdialog' aria-modal='true' aria-labelledby='pma-del-title' aria-describedby='pma-del-desc' style={{ width: '100%', maxWidth: '440px', background: '#FFFFFF', borderRadius: '24px', padding: '26px', textAlign: 'center', boxShadow: '0 24px 60px rgba(15,23,42,0.28)' }}>
        <span aria-hidden='true' style={{ margin: '0 auto 12px', width: '52px', height: '52px', borderRadius: '16px', background: '#FDECEA', color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }} dangerouslySetInnerHTML={{ __html: WARN }} />
        <h2 id='pma-del-title' style={{ margin: 0, fontSize: '21px', fontWeight: 800, color: C.ink }}>
          Delete this add-on?
        </h2>
        <p id='pma-del-desc' style={{ margin: '8px 0 16px', fontSize: '14px', color: C.muted, lineHeight: 1.5 }}>
          It disappears from checkout and is removed from every course offering it. Orders that already include it are not changed.
        </p>
        <div style={{ border: `1px solid ${C.line}`, borderRadius: '14px', textAlign: 'left', fontSize: '14px' }}>
          <div style={{ display: 'flex', gap: '12px', padding: '10px 14px', borderBottom: `1px solid ${C.line}` }}>
            <span style={{ width: '64px', color: C.faint }}>Add-on</span>
            <span style={{ fontWeight: 700, color: C.ink }}>{addon.title}</span>
          </div>
          <div style={{ display: 'flex', gap: '12px', padding: '10px 14px' }}>
            <span style={{ width: '64px', color: C.faint }}>Price</span>
            <span style={{ fontWeight: 700, color: C.ink }}>৳{formatPrice(addon.price)}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button ref={cancelRef} type='button' onClick={onCancel} style={{ flex: 1, height: '46px', borderRadius: '999px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.ink, font: '700 15px Inter, sans-serif', cursor: 'pointer' }}>
            Cancel
          </button>
          <button type='button' disabled={busy} onClick={onConfirm} style={{ flex: 1, height: '46px', borderRadius: '999px', border: 'none', background: '#FDECEA', color: C.red, font: '700 15px Inter, sans-serif', cursor: busy ? 'wait' : 'pointer' }}>
            {busy ? 'Deleting…' : 'Delete add-on'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Addons() {
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null) // null = closed, {} = new, addon = edit
  const [deleting, setDeleting] = useState(null)
  const queryClient = useQueryClient()
  const addonsQuery = useQuery([API.ADDONS.GET_ADDONS.name], API.ADDONS.GET_ADDONS)
  const { mutateAsync: deleteAddon, isLoading: isDeleting } = useMutation(API.ADDONS.DELETE_ADDON)

  const rows = useMemo(() => {
    const list = Array.isArray(addonsQuery.data?.data) ? addonsQuery.data.data : []
    const term = search.trim().toLowerCase()
    return list.filter((a) => !term || a.title?.toLowerCase().includes(term))
  }, [addonsQuery.data, search])

  const confirmDelete = async () => {
    try {
      await deleteAddon(deleting._id)
      toast.success('Add-on deleted')
      if (editing?._id === deleting._id) setEditing(null)
      setDeleting(null)
      await queryClient.invalidateQueries(API.ADDONS.GET_ADDONS.name)
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }

  return (
    <AdminLayout redesigned>
      <div style={{ color: C.ink, fontFamily: 'Inter, LiPurno, sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>Add-ons</h1>
            <p style={{ margin: '6px 0 0', fontSize: '15px', color: C.muted }}>Extras students can buy at checkout. Offer them on a course in its course form (“Packages &amp; add-ons”).</p>
          </div>
          <button type='button' className='pmc-primary' onClick={() => setEditing({})} style={{ height: '48px', padding: '0 22px', borderRadius: '999px', border: 'none', background: C.red, color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '10px', font: '700 16px Inter, sans-serif', cursor: 'pointer', boxShadow: '0 8px 18px rgba(201,40,30,0.22)' }}>
            <Svg svg={ADMIN_ICONS['Add-ons']} />
            Add add-on
          </button>
        </div>

        <div className='pma-ad' style={{ display: 'grid', gridTemplateColumns: editing ? 'minmax(0,1fr) 400px' : 'minmax(0,1fr)', gap: '18px', alignItems: 'start' }}>
          <div style={{ minWidth: 0 }}>
            <label style={{ width: '100%', maxWidth: '360px', height: '44px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 16px', borderRadius: '999px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.faint, boxSizing: 'border-box', marginBottom: '14px' }}>
              <Svg svg={SEARCH} />
              <input aria-label='Search add-ons' value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Search add-ons' style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', font: '500 15px Inter, sans-serif', color: C.ink, boxShadow: 'none' }} />
            </label>
            <div style={{ background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '24px' }}>
              <div className='pmc-head' style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) 110px 100px 150px', gap: '14px', padding: '14px 18px', borderBottom: `1px solid ${C.line}`, fontSize: '13px', fontWeight: 600, color: C.muted }}>
                <span>Add-on</span>
                <span>Price</span>
                <span>Status</span>
                <span />
              </div>
              {addonsQuery.status === 'loading' && <div style={{ padding: '28px 18px', color: C.faint }}>Loading add-ons…</div>}
              {addonsQuery.status === 'error' && <div style={{ padding: '28px 18px', color: C.red }}>Could not load add-ons. Try again in a moment.</div>}
              {addonsQuery.status === 'success' && rows.length === 0 && <div style={{ padding: '28px 18px', color: C.faint }}>{search ? 'No add-ons match this search.' : 'No add-ons yet. Use “Add add-on” to create one.'}</div>}
              {rows.map((a, i) => {
                const active = a.status === 'active'
                return (
                  <div key={a._id} className='pmc-row pma-adrow' style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) 110px 100px 150px', gap: '14px', alignItems: 'center', padding: '14px 18px', borderBottom: i === rows.length - 1 ? 'none' : `1px solid ${C.line}`, background: editing?._id === a._id ? '#FCFBFD' : undefined }}>
                    <span style={{ display: 'flex', gap: '12px', alignItems: 'center', minWidth: 0 }} className='pmc-title'>
                      <Thumb src={a.thumbnail} />
                      <span style={{ minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: '15px', fontWeight: 700 }}>{a.title}</span>
                        {a.subtitle && <span style={{ display: 'block', fontSize: '13px', color: C.muted }}>{a.subtitle}</span>}
                        <span style={{ display: 'block', fontSize: '12px', color: C.faint, marginTop: '2px' }}>
                          Gives: {a.course_id?.title || 'Delivered by hand'} · Order {a.sort_order || 0}
                        </span>
                      </span>
                    </span>
                    <span style={{ fontSize: '15px', fontWeight: 800 }}>
                      ৳{formatPrice(a.price)}
                      {a.old_price > a.price && <span style={{ marginLeft: '6px', fontSize: '13px', fontWeight: 500, color: C.faint, textDecoration: 'line-through' }}>৳{formatPrice(a.old_price)}</span>}
                    </span>
                    <span>
                      <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: '999px', background: active ? '#E8F6EF' : '#EEF0F4', color: active ? '#1E8E5A' : C.muted, fontSize: '13px', fontWeight: 700 }}>● {active ? 'Active' : 'Inactive'}</span>
                    </span>
                    <span style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                      <button type='button' onClick={() => setEditing(a)} style={{ height: '36px', padding: '0 16px', borderRadius: '999px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.ink, font: '700 14px Inter, sans-serif', cursor: 'pointer' }}>
                        Edit
                      </button>
                      <button type='button' aria-label={`Delete ${a.title}`} onClick={() => setDeleting(a)} style={{ width: '36px', height: '36px', borderRadius: '10px', border: 'none', background: 'transparent', color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                        <Svg svg={WARN} />
                      </button>
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
          {editing && <AddonForm key={editing._id || 'new'} addon={editing._id ? editing : null} onClose={() => setEditing(null)} />}
        </div>
      </div>
      {deleting && <DeleteDialog addon={deleting} busy={isDeleting} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />}
    </AdminLayout>
  )
}
