import { useCallback, useEffect, useRef, useState } from 'react'

// Small shared pieces for the redesigned admin pages (inside AdminShell's .pmx,
// where every element is reset, so everything is styled inline here).

export const C = { ink: '#221638', muted: '#5C5668', faint: '#716B7D', line: '#ECE8F1', soft: '#F5F1F9', red: '#C9281E', green: '#1E8E5A', greenBg: '#E8F6EF', amber: '#9A6700', amberBg: '#FFF6DB' }

export const Svg = ({ svg, style }) => <span aria-hidden='true' style={{ display: 'flex', flexShrink: 0, ...style }} dangerouslySetInnerHTML={{ __html: svg }} />

export const I = {
  search: '<svg width="18" height="18" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  dots: '<svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="19" r="1.7" fill="currentColor"/></svg>',
  edit: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  copy: '<svg width="18" height="18" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M16 8V6.5A2.5 2.5 0 0013.5 4h-7A2.5 2.5 0 004 6.5v7A2.5 2.5 0 006.5 16H8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  link: '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M10 14a4 4 0 005.66 0l3-3a4 4 0 00-5.66-5.66l-1 1M14 10a4 4 0 00-5.66 0l-3 3a4 4 0 005.66 5.66l1-1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  globe: '<svg width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  eye: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  eyeOff: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 5.1A10 10 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4.1M6.3 6.3A17 17 0 002 12s3.6 7 10 7a9.6 9.6 0 004.3-1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  archive: '<svg width="18" height="18" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 9v9a2 2 0 002 2h10a2 2 0 002-2V9M10 13h4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  trash: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  warn: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 3l10 18H2L12 3z" fill="currentColor"/><path d="M12 10v5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="18" r="1.1" fill="#fff"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  back: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  up: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  down: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  refresh: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M20 11a8 8 0 00-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0014.3 4.9L20 16M20 20v-4h-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  download: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  book: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM5 17a3 3 0 013-3h11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  layers: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  file: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6V3zM14 3v4h4M9 13h6M9 17h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>',
}

export function useOutside(open, close) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && close()
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])
  return ref
}

const BTN = {
  primary: { background: C.red, color: '#FFFFFF', border: 'none', boxShadow: '0 8px 18px rgba(201,40,30,0.22)' },
  secondary: { background: '#FFFFFF', color: C.ink, border: `1px solid ${C.line}` },
  danger: { background: '#FFFFFF', color: C.red, border: '1px solid #F6D3CF' },
  soft: { background: '#FDECEA', color: C.red, border: 'none' },
}

/** Rounded admin button. `small` = 36 px high. */
export const Btn = ({ variant = 'secondary', small, icon, children, style, className, ...props }) => (
  <button
    type='button'
    className={`${variant === 'primary' ? 'pmc-primary ' : ''}${className || ''}`}
    {...props}
    style={{
      height: small ? '36px' : '44px',
      padding: small ? '0 14px' : '0 18px',
      borderRadius: '999px',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      font: `700 ${small ? 14 : 15}px Inter, sans-serif`,
      cursor: props.disabled ? 'not-allowed' : 'pointer',
      opacity: props.disabled ? 0.55 : 1,
      whiteSpace: 'nowrap',
      flexShrink: 0,
      ...BTN[variant],
      ...style,
      '--pmk-bg': (style && style.background) || BTN[variant].background,
      '--pmk-bd': (style && style.border) || BTN[variant].border,
    }}
  >
    {icon && <Svg svg={icon} />}
    {children}
  </button>
)

export const Pill = ({ tone = 'grey', children, style }) => {
  const t = {
    green: [C.greenBg, C.green],
    red: ['#FDECEA', C.red],
    amber: [C.amberBg, C.amber],
    violet: ['#EFEAF8', '#5B3FA0'],
    grey: ['#EEF0F4', C.muted],
  }[tone]
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '999px', background: t[0], color: t[1], fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap', ...style }}>{children}</span>
}

export const Avatar = ({ name }) => {
  const initials = String(name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
  return <span aria-hidden='true' style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#EFEAF8', color: '#5B3FA0', fontSize: '12px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{initials}</span>
}

export const Panel = ({ children, style, ...props }) => (
  <div {...props} style={{ background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '24px', ...style }}>
    {children}
  </div>
)

export const menuItem = { display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '9px 12px', borderRadius: '10px', border: 'none', background: 'transparent', color: C.ink, font: '600 14px Inter, sans-serif', textAlign: 'left', cursor: 'pointer', textDecoration: 'none', boxSizing: 'border-box' }

/** ⋮ menu. items: [{ label, icon, onClick, danger }] or 'sep'. */
export function KebabMenu({ label, items }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useOutside(open, close)
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type='button' aria-label={label} aria-haspopup='menu' aria-expanded={open} onClick={() => setOpen(!open)} style={{ width: '36px', height: '36px', borderRadius: '10px', border: 'none', background: open ? '#FDECEA' : 'transparent', color: open ? C.red : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        <Svg svg={I.dots} />
      </button>
      {open && (
        <div role='menu' style={{ position: 'absolute', right: 0, top: '42px', zIndex: 30, width: '200px', background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '16px', padding: '6px', boxShadow: '0 18px 40px rgba(34,22,56,0.14)' }}>
          {items.filter(Boolean).map((it, i) =>
            it === 'sep' ? (
              <div key={i} role='separator' style={{ height: '1px', background: C.line, margin: '4px 6px' }} />
            ) : (
              <button
                key={it.label}
                type='button'
                role='menuitem'
                className='pma-mi'
                style={{ ...menuItem, color: it.danger ? C.red : C.ink }}
                onClick={() => {
                  setOpen(false)
                  it.onClick()
                }}
              >
                {it.icon && <Svg svg={it.icon} />}
                {it.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  )
}

/** Centered confirm dialog (design "AM…" boards). rows: [[label, value]]. */
export function ConfirmDialog({ title, text, rows, confirmLabel, danger = true, busy, onConfirm, onCancel, children }) {
  const cancelRef = useRef(null)
  useEffect(() => {
    cancelRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onCancel()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onCancel])
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div role='alertdialog' aria-modal='true' aria-labelledby='pma-cd-title' aria-describedby='pma-cd-desc' style={{ width: '100%', maxWidth: '460px', background: '#FFFFFF', borderRadius: '24px', padding: '26px', textAlign: 'center', boxShadow: '0 24px 60px rgba(15,23,42,0.28)', fontFamily: 'Inter, LiPurno, sans-serif' }}>
        <span aria-hidden='true' style={{ margin: '0 auto 12px', width: '52px', height: '52px', borderRadius: '16px', background: danger ? '#FDECEA' : C.soft, color: danger ? C.red : '#5B3FA0', display: 'flex', alignItems: 'center', justifyContent: 'center' }} dangerouslySetInnerHTML={{ __html: I.warn }} />
        <h2 id='pma-cd-title' style={{ margin: 0, fontSize: '21px', fontWeight: 800, color: C.ink }}>
          {title}
        </h2>
        <p id='pma-cd-desc' style={{ margin: '8px 0 16px', fontSize: '14px', color: C.muted, lineHeight: 1.5 }}>
          {text}
        </p>
        {!!rows?.length && (
          <div style={{ border: `1px solid ${C.line}`, borderRadius: '14px', textAlign: 'left', fontSize: '14px' }}>
            {rows.map(([k, v], i) => (
              <div key={k} style={{ display: 'flex', gap: '12px', padding: '10px 14px', borderTop: i ? `1px solid ${C.line}` : 'none' }}>
                <span style={{ width: '84px', flexShrink: 0, color: C.faint }}>{k}</span>
                <span style={{ fontWeight: 700, color: C.ink, minWidth: 0, overflowWrap: 'anywhere' }}>{v}</span>
              </div>
            ))}
          </div>
        )}
        {children}
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button ref={cancelRef} type='button' onClick={onCancel} style={{ flex: 1, height: '46px', borderRadius: '999px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.ink, font: '700 15px Inter, sans-serif', cursor: 'pointer' }}>
            Cancel
          </button>
          <button type='button' disabled={busy} onClick={onConfirm} style={{ flex: 1, height: '46px', borderRadius: '999px', border: 'none', background: danger ? '#FDECEA' : C.red, color: danger ? C.red : '#FFFFFF', font: '700 15px Inter, sans-serif', cursor: busy ? 'wait' : 'pointer' }}>
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

/** Tab bar with a red underline and optional count chips. */
export function TabBar({ tabs, current, onChange, label }) {
  return (
    <div role='tablist' aria-label={label} style={{ display: 'flex', gap: '4px', boxShadow: `inset 0 -1px 0 ${C.line}`, overflowX: 'auto', overflowY: 'hidden', marginBottom: '18px' }}>
      {tabs.map((t) => {
        const on = t.value === current
        return (
          <button key={t.value} type='button' role='tab' aria-selected={on} onClick={() => onChange(t.value)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 12px', border: 'none', borderBottom: `2px solid ${on ? C.red : 'transparent'}`, background: 'transparent', color: on ? C.red : C.muted, font: '700 15px Inter, sans-serif', cursor: 'pointer', whiteSpace: 'nowrap' }}>
            {t.label}
            {t.count !== undefined && <span style={{ padding: '1px 8px', borderRadius: '999px', background: on ? '#FDECEA' : C.soft, color: on ? C.red : C.muted, fontSize: '12px' }}>{t.count}</span>}
          </button>
        )
      })}
    </div>
  )
}

/** Square tinted icon at the start of a card. */
export const CardIcon = ({ svg, tone = 'red' }) => (
  <span aria-hidden='true' style={{ width: '44px', height: '44px', borderRadius: '14px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: tone === 'amber' ? C.amberBg : '#FDECEA', color: tone === 'amber' ? C.amber : C.red }} dangerouslySetInnerHTML={{ __html: svg }} />
)

export const errMsg = (err) => err?.response?.data?.msg || err?.message || 'Something went wrong'
