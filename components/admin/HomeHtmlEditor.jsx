import Button from '@/components/admin/shared/Button'
import { HOME_SECTIONS } from '@/components/Home/CustomHomeBody'
import { DEFAULT_HOME_HTML } from '@/components/Home/defaultHomeHtml'
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

// Admin > Site: the home page body as HTML. Header, footer and sidebar stay the same.
const HomeHtmlEditor = ({ savedHtml, onSave, isSaving }) => {
  const [html, setHtml] = useState('')

  useEffect(() => {
    setHtml(savedHtml?.trim() ? savedHtml : DEFAULT_HOME_HTML)
  }, [savedHtml])

  const usingDefault = !savedHtml?.trim()

  const save = async (value) => {
    try {
      await onSave(value)
      toast.success(value ? 'Home page saved' : 'Home page set back to the default')
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }

  return (
    <section className='mt-xxl-5'>
      <h3 className='page-title'>
        <span>Home page HTML</span>
      </h3>
      <p className='mb-2'>
        This is the main body of the home page. The header and footer stay the same.
        {usingDefault ? ' The site is showing the default body below.' : ' The site is showing your saved HTML.'}
      </p>
      <p className='mb-1'>Place a live section by adding its tag anywhere in the HTML:</p>
      <ul className='mb-2'>
        {Object.entries(HOME_SECTIONS).map(([name, { label }]) => (
          <li key={name}>
            <code>{`<div data-section="${name}"></div>`}</code> — {label}
          </li>
        ))}
      </ul>
      <p className='mb-2'>
        Class names from the home page styles (for example <code>hero</code>, <code>section</code>,{' '}
        <code>container</code>, <code>heading</code>) and Bootstrap classes both work. Scripts don't run.
      </p>
      <textarea
        aria-label='Home page HTML'
        value={html}
        onChange={(e) => setHtml(e.target.value)}
        spellCheck={false}
        rows={24}
        style={{ width: '100%', fontFamily: 'monospace', fontSize: 13, padding: 12, borderRadius: 8 }}
      />
      <div className='d-flex flex-wrap gap-2 mt-2'>
        <Button type='button' disabled={isSaving || !html.trim()} onClick={() => save(html)}>
          Save home page
        </Button>
        <Button type='button' disabled={isSaving} onClick={() => setHtml(DEFAULT_HOME_HTML)}>
          Load default into editor
        </Button>
        {!usingDefault && (
          <Button type='button' disabled={isSaving} onClick={() => save('')}>
            Use default home page
          </Button>
        )}
        <a href='/' target='_blank' rel='noopener noreferrer' className='align-self-center ms-2'>
          Open home page
        </a>
      </div>
    </section>
  )
}

export default HomeHtmlEditor
