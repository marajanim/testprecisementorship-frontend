import { API } from '@/api'
import styles from '@/components/admin/exams/Exams.module.css'
import Button from '@/components/admin/shared/Button'
import Input from '@/components/admin/shared/Input'
import { copyText, formatExamDate } from '@/utils/examUtils'
import { useEffect, useState } from 'react'
import { Spinner } from 'react-bootstrap'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import Link from 'next/link'

const LIMIT = 20

/**
 * Exams made on the ExamBatch organization site (exam.pmacademy.app), read
 * from ExamBatch. Each one is edited there; here you get its own link.
 */
export default function OrgExamsList() {
  const [search, setSearch] = useState('')
  const [typed, setTyped] = useState('')
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()
  const { mutateAsync: linkExam } = useMutation(API.EXAMS.LINK_ORG_EXAM)
  const [linking, setLinking] = useState(null)
  const runOnPm = async (e) => {
    setLinking(e.id)
    try {
      const { data } = await linkExam(e.id)
      const pm = data.data.exam
      toast.success(pm.status === 'published' ? 'Ready — the link works on the website and in the app' : 'Added as a draft — publish it to open the link')
      await copyText(pm.share_url)
      queryClient.invalidateQueries(API.EXAMS.GET_ORG_EXAMS.name)
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
    setLinking(null)
  }
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(typed.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(t)
  }, [typed])

  const params = { page, limit: LIMIT, ...(search ? { search } : {}) }
  const q = useQuery([API.EXAMS.GET_ORG_EXAMS.name, params], API.EXAMS.GET_ORG_EXAMS, {
    keepPreviousData: true,
    retry: false,
  })
  const data = q.data?.data?.data
  const exams = data?.exams || []
  const pages = Math.max(1, Math.ceil((data?.total || 0) / LIMIT))

  return (
    <div>
      <p className='text-muted'>
        Exams made on{' '}
        <a href={data?.site || 'https://exam.pmacademy.app'} target='_blank' rel='noreferrer'>
          {data?.site?.replace(/^https?:\/\//, '') || 'exam.pmacademy.app'}
        </a>{' '}
        (ExamBatch). Create and edit them on that site. <strong>Run on PM Academy</strong> gives an exam a PM Academy link:
        anyone logged in can take it on this website or natively in the PM Academy app (share it in an announcement or a push
        notification). Questions, time and marks keep following exam.pmacademy.app; results and the leaderboard are kept here.
      </p>
      <div className='d-flex flex-wrap gap-2 align-items-center mb-3'>
        <Input placeholder='Search by exam name' value={typed} onChange={(e) => setTyped(e.target.value)} />
        {q.isFetching && <Spinner animation='border' size='sm' />}
        {data && <span className={styles.meta}>{data.total} exams</span>}
      </div>
      {q.isError && <p className={styles.error}>{q.error?.response?.data?.msg || q.error?.message}</p>}
      {q.isLoading && <Spinner animation='border' />}
      {data && !exams.length && <p className='text-muted'>No exams found.</p>}
      {!!exams.length && (
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Exam</th>
                <th>Batch</th>
                <th>Status</th>
                <th>Questions</th>
                <th>Time</th>
                <th>ExamBatch link</th>
                <th>PM Academy</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((e) => (
                <tr key={e.id}>
                  <td>
                    {e.name}
                    {e.isQuiz && <span className={styles.meta}> · Quiz</span>}
                  </td>
                  <td>{e.batchName || '—'}</td>
                  <td>{e.status === 'published' ? 'Published' : 'Draft'}</td>
                  <td>{e.questionCount}</td>
                  <td>
                    {e.startTime ? formatExamDate(e.startTime) : 'Any time'}
                    {e.endTime ? ` → ${formatExamDate(e.endTime)}` : ''}
                    {e.examTimeMin ? ` · ${e.examTimeMin} min` : ''}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <a href={e.link} target='_blank' rel='noreferrer' className='me-2'>
                      Open
                    </a>
                    <button type='button' className={styles.iconBtn} onClick={() => copyText(e.link)}>
                      Copy link
                    </button>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {e.pm_exam ? (
                      <>
                        <button type='button' className={styles.iconBtn} onClick={() => copyText(e.pm_exam.share_url)}>
                          Copy PM link
                        </button>{' '}
                        <Link href={`/admin/exams/${e.pm_exam.id}`}>
                          <a className='ms-1'>{e.pm_exam.status === 'published' ? 'Results' : 'Draft — open'}</a>
                        </Link>
                      </>
                    ) : (
                      <Button disabled={linking === e.id || !e.questionCount} onClick={() => runOnPm(e)}>
                        {linking === e.id ? <Spinner animation='border' size='sm' /> : 'Run on PM Academy'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <div className='d-flex gap-2 align-items-center mt-3'>
          <Button variant='secondary' disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ← Previous
          </Button>
          <span className={styles.meta}>
            Page {page} of {pages}
          </span>
          <Button variant='secondary' disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next →
          </Button>
        </div>
      )}
    </div>
  )
}
