import DOMPurify from 'dompurify'
import { useEffect, useMemo, useRef } from 'react'

// Question text for students. ExamBatch questions are HTML with AsciiMath in
// <span class="mathy">; website questions are plain text. Math is drawn by
// MathJax (loaded once, from the CDN, only on pages that show questions).
const MATHJAX_SRC = 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-mml-chtml.js'
let mathJaxReady = null

const loadMathJax = () => {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (mathJaxReady) return mathJaxReady
  mathJaxReady = new Promise((resolve) => {
    window.MathJax = {
      loader: { load: ['input/asciimath'] },
      asciimath: { delimiters: [['`', '`']] },
      tex: { inlineMath: [['\\(', '\\)']] },
      startup: { typeset: false, ready: () => (window.MathJax.startup.defaultReady(), resolve(window.MathJax)) },
    }
    const s = document.createElement('script')
    s.src = MATHJAX_SRC
    s.async = true
    s.onerror = () => resolve(null)
    document.head.appendChild(s)
  })
  return mathJaxReady
}

const clean = (html) =>
  DOMPurify.sanitize(String(html || ''), { FORBID_TAGS: ['style', 'script'], FORBID_ATTR: ['style'] })

export default function ExamHtml({ html, format, className, as: Tag = 'div' }) {
  const ref = useRef(null)
  const isHtml = format === 'html'
  const safe = useMemo(() => (isHtml && typeof window !== 'undefined' ? clean(html) : ''), [html, isHtml])

  useEffect(() => {
    const el = ref.current
    if (!isHtml || !el) return
    const maths = el.querySelectorAll('.mathy')
    if (!maths.length) return
    maths.forEach((m) => {
      if (!m.dataset.done) {
        m.textContent = '`' + m.textContent + '`'
        m.dataset.done = '1'
      }
    })
    let cancelled = false
    loadMathJax().then((mj) => {
      if (!cancelled && mj && mj.typesetPromise) mj.typesetPromise([el]).catch(() => {})
    })
    return () => {
      cancelled = true
    }
  }, [safe, isHtml])

  if (!isHtml) return <Tag className={className}>{html}</Tag>
  return <Tag ref={ref} className={className} dangerouslySetInnerHTML={{ __html: safe }} />
}
