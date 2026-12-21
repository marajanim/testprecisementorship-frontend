// Shared look for the class player (redesign "Lesson" board).
export const C = { ink: '#221638', muted: '#5C5668', faint: '#8A8494', line: '#ECE8F1', soft: '#F5F1F9', red: '#C9281E', redSoft: '#FDECEA', green: '#1E8E5A', greenSoft: '#E8F6EF', page: '#F8F6FA' }
export const FONT = 'Inter, LiPurno, sans-serif'
export const HEAD = 'Inter, LiShamim, LiPurno, sans-serif'
export const card = { background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '24px', padding: '24px' }
export const pill = (primary, disabled) => ({
  border: primary ? 'none' : `1px solid ${C.line}`,
  background: primary ? C.red : '#FFFFFF',
  color: primary ? '#FFFFFF' : C.red,
  height: '48px',
  padding: '0 22px',
  borderRadius: '999px',
  fontSize: '15px',
  fontWeight: 700,
  cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? 0.45 : 1,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  fontFamily: FONT,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  boxShadow: 'none',
})
export const h2 = { margin: '0 0 12px', fontSize: '18px', fontWeight: 700, color: C.ink, fontFamily: HEAD, lineHeight: 1.3 }
export const rich = { color: C.muted, fontSize: '16px', lineHeight: 1.7, overflowWrap: 'anywhere', fontFamily: FONT }

const P = { width: 20, height: 20, viewBox: '0 0 24 24', 'aria-hidden': 'true' }
export const PlayFill = ({ size = 20 }) => (
  <svg {...P} width={size} height={size}><path fill='currentColor' d='M21.409 9.353a2.998 2.998 0 0 1 0 5.294L8.597 21.614C6.534 22.736 4 21.276 4 18.968V5.033c0-2.31 2.534-3.769 4.597-2.648z' /></svg>
)
export const PlayCircle = ({ size = 20 }) => (
  <svg {...P} width={size} height={size}><path fill='currentColor' opacity='.35' d='M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10Z' /><path fill='currentColor' d='M15.414 13.059c.781-.468.781-1.65 0-2.118l-4.72-2.83C9.934 7.656 9 8.244 9 9.17v5.66c0 .926.935 1.514 1.694 1.059z' /></svg>
)
export const DocIcon = ({ size = 20 }) => (
  <svg {...P} width={size} height={size}><path fill='currentColor' opacity='.4' d='M3 10c0-3.771 0-5.657 1.172-6.828C5.343 2 7.229 2 11 2h2c3.771 0 5.657 0 6.828 1.172C21 4.343 21 6.229 21 10v4c0 3.771 0 5.657-1.172 6.828C18.657 22 16.771 22 13 22h-2c-3.771 0-5.657 0-6.828-1.172C3 19.657 3 17.771 3 14z' /><path fill='currentColor' d='M7.25 8A.75.75 0 0 1 8 7.25h8a.75.75 0 0 1 0 1.5H8A.75.75 0 0 1 7.25 8m0 4a.75.75 0 0 1 .75-.75h8a.75.75 0 0 1 0 1.5H8a.75.75 0 0 1-.75-.75M8 15.25a.75.75 0 0 0 0 1.5h5a.75.75 0 0 0 0-1.5z' /></svg>
)
export const QuizIcon = ({ size = 20 }) => (
  <svg {...P} width={size} height={size}><path fill='currentColor' opacity='.4' d='M21 15.998v-6c0-2.828 0-4.242-.879-5.121C19.353 4.109 18.175 4.012 16 4H8c-2.175.012-3.353.109-4.121.877C3 5.756 3 7.17 3 9.998v6c0 2.829 0 4.243.879 5.122.878.878 2.293.878 5.121.878h6c2.828 0 4.243 0 5.121-.878.879-.88.879-2.293.879-5.122' /><path fill='currentColor' d='M8 3.5A1.5 1.5 0 0 1 9.5 2h5A1.5 1.5 0 0 1 16 3.5v1A1.5 1.5 0 0 1 14.5 6h-5A1.5 1.5 0 0 1 8 4.5zm7.53 7.53a.75.75 0 0 0-1.06-1.06L10.5 13.94l-.97-.97a.75.75 0 0 0-1.06 1.06l1.5 1.5a.75.75 0 0 0 1.06 0z' /></svg>
)
export const LockIcon = ({ size = 16 }) => (
  <svg {...P} width={size} height={size}><path fill='currentColor' opacity='.4' d='M2 16c0-2.828 0-4.243.879-5.121C3.757 10 5.172 10 8 10h8c2.828 0 4.243 0 5.121.879C22 11.757 22 13.172 22 16s0 4.243-.879 5.121C20.243 22 18.828 22 16 22H8c-2.828 0-4.243 0-5.121-.879C2 20.243 2 18.828 2 16' /><path fill='currentColor' d='M6.75 8a5.25 5.25 0 0 1 10.5 0v2.004c.567.005 1.064.018 1.5.05V8a6.75 6.75 0 0 0-13.5 0v2.055a24 24 0 0 1 1.5-.051z' /></svg>
)
export const Chevron = ({ open, size = 18 }) => (
  <svg {...P} width={size} height={size} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}><path fill='none' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth='1.8' d='m6 9 6 6 6-6' /></svg>
)
export const SearchIcon = ({ size = 18 }) => (
  <svg {...P} width={size} height={size}><circle cx='11.5' cy='11.5' r='7.5' fill='none' stroke='currentColor' strokeWidth='1.6' /><path fill='none' stroke='currentColor' strokeLinecap='round' strokeWidth='1.6' d='m20 20-3-3' /></svg>
)
export const DownloadIcon = ({ size = 18 }) => (
  <svg {...P} width={size} height={size}><path fill='none' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth='1.6' d='M12 4v11m0 0 4-4m-4 4-4-4M5 20h14' /></svg>
)

export const typeIcon = (t) => (t === 'lecture' ? PlayCircle : t === 'resource' ? DocIcon : QuizIcon)
export const typeLabel = (t) => (t === 'lecture' ? 'ভিডিও ক্লাস' : t === 'resource' ? 'লেকচার শিট' : t === 'quiz' || t === 'quiz_attempt' ? 'কুইজ' : 'কনটেন্ট')

// Walks the course tree: module id -> list of module titles from the top.
export function modulePaths(modules, parent = [], out = {}) {
  for (const m of modules || []) {
    const path = [...parent, m.title]
    out[m._id] = path
    modulePaths(m.subs, path, out)
  }
  return out
}
// Number of contents inside a module, sub-modules included.
export function countContents(m) {
  return (m.contents?.length || 0) + (m.subs || []).reduce((n, s) => n + countContents(s), 0)
}
export const CheckCircle = ({ size = 20 }) => (
  <svg {...P} width={size} height={size}><path fill='currentColor' d='M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2m4.53 7.53-5.5 5.5a.75.75 0 0 1-1.06 0l-2.5-2.5a.75.75 0 1 1 1.06-1.06l1.97 1.97 4.97-4.97a.75.75 0 1 1 1.06 1.06' /></svg>
)
export const Ring = ({ size = 20 }) => (
  <svg {...P} width={size} height={size}><circle cx='12' cy='12' r='8.5' fill='none' stroke='currentColor' strokeWidth='1.6' /><circle cx='12' cy='12' r='3' fill='currentColor' /></svg>
)
