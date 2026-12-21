import Textarea from './Textarea'
import CourseDescription from '@/components/SingleCourses/CourseDescription'

export default function CourseDescriptionEditor({ watch, setValue }) {
  const mode = watch('description_mode') || 'rich'
  const update = (name, value) => setValue(name, value, { shouldDirty: true })
  const course = {
    description_mode: mode,
    description: watch('description') || '',
    description_html: watch('description_html') || '',
    description_css: watch('description_css') || '',
  }
  return <section style={{ width: '100%' }}>
    <label htmlFor='description-mode'><strong>Description (Overview tab)</strong></label>
    <select id='description-mode' className='form-control' value={mode}
      onChange={(e) => update('description_mode', e.target.value)}>
      <option value='rich'>Text editor</option>
      <option value='html'>Custom HTML + CSS</option>
    </select>
    <p style={{ fontSize: 13, marginTop: 8 }}>Both versions are saved. The selected mode is shown to students.</p>
    {mode === 'rich' ? <Textarea type='editor' width='100%' label='Description'
      defaultEditorValue={course.description}
      onEditorChange={(_, content) => update('description', content)} /> : <>
      <label htmlFor='description-html'>Custom HTML</label>
      <textarea id='description-html' className='form-control' rows={10} spellCheck={false}
        style={{ fontFamily: 'monospace' }} value={course.description_html}
        placeholder={'<section class="course-intro">\n  <h2>Your journey starts here</h2>\n  <p>What students will learn...</p>\n</section>'}
        onChange={(e) => update('description_html', e.target.value)} />
      <label htmlFor='description-css' style={{ marginTop: 16 }}>Custom CSS</label>
      <textarea id='description-css' className='form-control' rows={7} spellCheck={false}
        style={{ fontFamily: 'monospace' }} value={course.description_css}
        placeholder={'.course-intro {\n  padding: 24px;\n  border-radius: 16px;\n  background: #f4f0ff;\n}'}
        onChange={(e) => update('description_css', e.target.value)} />
      <p style={{ fontSize: 13 }}>Use HTML and CSS only. Styles apply inside the description; JavaScript and forms are disabled.</p>
    </>}
    <details style={{ marginTop: 16 }} open={mode === 'html'}>
      <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Live preview</summary>
      <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, marginTop: 8 }}>
        <CourseDescription course={course} />
      </div>
    </details>
  </section>
}
