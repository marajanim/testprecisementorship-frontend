import React from 'react'
import { createMarkup, isStringNotEmpty } from '@/lib/utils'
import { useCourseDetails } from '@/providers/CourseDetails'
import { C, card, DocIcon, DownloadIcon, FONT, h2, rich } from '@/components/pm/player/ui'

function convertToPreview(link) {
  let convertedLink = link.replace(/\/view$/, '/preview')
  if (!/\/(view|preview)$/.test(convertedLink)) {
    convertedLink += '/preview'
  }
  return convertedLink
}

// Lecture sheet / resource in the class player: description, PDFs, files.
// The title is shown by ContentView above this.
export default function Resource() {
  const { activeContent: resources } = useCourseDetails()
  const pdfs = resources?.pdf_links || []
  const files = resources?.link || []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontFamily: FONT }}>
      {isStringNotEmpty(resources?.description) && (
        <section style={card}>
          <h2 style={h2}>বিবরণ</h2>
          <div className='pm-desc' style={rich} dangerouslySetInnerHTML={createMarkup(resources.description)} />
        </section>
      )}
      {pdfs.length > 0 && (
        <section style={{ ...card, padding: '20px' }}>
          <h2 style={{ ...h2, padding: '0 4px' }}>লেকচার শিট (PDF)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {pdfs.map((link, i) => (
              <div key={i}>
                <iframe
                  title={`PDF ${i + 1}`}
                  src={convertToPreview(link)}
                  width='100%'
                  style={{ height: 'min(75vh, 720px)', border: `1px solid ${C.line}`, borderRadius: '16px', background: C.soft, display: 'block' }}
                />
              </div>
            ))}
          </div>
        </section>
      )}
      {files.length > 0 && (
        <section style={card}>
          <h2 style={h2}>ফাইল</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {files.map((r, idx) => (
              <a
                key={idx}
                href={r?.link}
                target='_blank'
                rel='noreferrer'
                style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', minHeight: '48px', padding: '0 18px', borderRadius: '16px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.ink, fontWeight: 600, fontSize: '15px', textDecoration: 'none' }}
              >
                <span style={{ color: C.red, display: 'inline-flex' }}><DocIcon /></span>
                {r?.name || `File ${idx + 1}`}
                <span style={{ color: C.faint, display: 'inline-flex' }}><DownloadIcon /></span>
              </a>
            ))}
          </div>
        </section>
      )}
      {!isStringNotEmpty(resources?.description) && pdfs.length === 0 && files.length === 0 && (
        <section style={{ ...card, color: C.muted }}>এই কনটেন্টে এখনো কিছু যোগ করা হয়নি।</section>
      )}
    </div>
  )
}
