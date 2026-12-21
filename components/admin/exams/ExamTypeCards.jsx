import { C } from '@/components/pm/admin/kit'

/** A big radio card: round dot, bold title, one-line explanation. */
export const RadioCard = ({ on, title, text, onClick }) => (
  <button type='button' role='radio' aria-checked={on} onClick={onClick} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', textAlign: 'left', padding: '14px', borderRadius: '16px', border: `1.5px solid ${on ? C.red : C.line}`, background: on ? '#FFF7F6' : '#FFFFFF', cursor: 'pointer', font: 'inherit', color: C.ink, width: '100%', boxSizing: 'border-box' }}>
    <span aria-hidden='true' style={{ flexShrink: 0, marginTop: '2px', width: '18px', height: '18px', borderRadius: '50%', border: `2px solid ${on ? C.red : '#CFC8DA'}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {on && <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: C.red }} />}
    </span>
    <span>
      <span style={{ display: 'block', fontSize: '15px', fontWeight: 700 }}>{title}</span>
      <span style={{ display: 'block', marginTop: '2px', fontSize: '13px', color: C.muted, lineHeight: 1.45 }}>{text}</span>
    </span>
  </button>
)

const TYPES = [
  ['mock', 'Mock Exam', 'Timed. Answers can change until submit; submitted automatically when time is up'],
  ['stopwatch', 'Stopwatch Challenge', 'One question at a time; each answer locks and is marked at once. Ranked by score, then speed'],
]

/** Mock Exam / Stopwatch Challenge picker. */
export default function ExamTypeCards({ value, onChange }) {
  return (
    <div role='radiogroup' aria-label='Exam type' className='pmf-row' style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: '10px' }}>
      {TYPES.map(([v, t, d]) => (
        <RadioCard key={v} on={value === v} title={t} text={d} onClick={() => onChange(v)} />
      ))}
    </div>
  )
}
