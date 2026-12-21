import { useEffect, useRef, useState } from 'react'

// The same renderer is used in the editor preview and on public course pages.
// Scripts are removed and CSS is isolated in a sandboxed document.
export default function CourseDescription({ course, className }) {
  const custom = course?.description_mode === 'html'
  const html = custom ? course?.description_html || '' : course?.description || ''
  const css = custom ? course?.description_css || '' : ''
  const [documentHtml, setDocumentHtml] = useState('')
  const [safeHtml, setSafeHtml] = useState('')
  const frame = useRef(null)
  const observer = useRef(null)
  const [height, setHeight] = useState(160)

  useEffect(() => {
    let active = true
    import('dompurify').then(({ default: purify }) => {
      const clean = purify.sanitize(html, {
        USE_PROFILES: { html: true },
        FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select'],
        FORBID_ATTR: ['autofocus'],
      })
      // Escaping '<' prevents CSS from closing the style element.
      const safeCss = css.replace(/</g, '\\3c ')
      if (active) setSafeHtml(clean)
      if (active) setDocumentHtml(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src https: http: data:; font-src https: data:; base-uri 'none'; form-action 'none'"><style>html,body{margin:0;padding:0;background:transparent}body{font:16px/1.65 Arial,sans-serif;color:#4b5263;overflow-wrap:anywhere}#description-content{display:flow-root}img,video{max-width:100%;height:auto}table{max-width:100%}a{color:#f43b31}h1,h2,h3,h4{color:#211638;line-height:1.3}*{box-sizing:border-box}${safeCss}</style></head><body><div id="description-content">${clean}</div></body></html>`)
    })
    return () => { active = false }
  }, [html, css])

  useEffect(() => () => observer.current?.disconnect(), [])

  const resize = () => {
    observer.current?.disconnect()
    const content = frame.current?.contentDocument?.getElementById('description-content')
    if (!content) return
    const update = () => setHeight(Math.max(40, Math.ceil(Math.max(content.scrollHeight, content.getBoundingClientRect().height)) + 4))
    update()
    observer.current = new ResizeObserver(update)
    observer.current.observe(content)
  }

  if (!custom) return <div className={className} dangerouslySetInnerHTML={{ __html: safeHtml }} />

  return <iframe ref={frame} title='Course description' className={className}
    sandbox='allow-same-origin' referrerPolicy='no-referrer' srcDoc={documentHtml}
    onLoad={resize} style={{ display: 'block', width: '100%', height, border: 0 }} />
}
