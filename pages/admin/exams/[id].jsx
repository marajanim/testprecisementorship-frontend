import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import ExamActivity from '@/components/admin/exams/ExamActivity'
import ExamQuestions from '@/components/admin/exams/ExamQuestions'
import ExamResults from '@/components/admin/exams/ExamResults'
import ExamSettings from '@/components/admin/exams/ExamSettings'
import PublishToExamBatch from '@/components/admin/exams/PublishToExamBatch'
import { Btn, C, CardIcon, ConfirmDialog, I, Panel, Pill, Svg, TabBar, errMsg } from '@/components/pm/admin/kit'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'

// Admin: one exam (redesign "AExam", "AExamSet", "AExamRes", "AExamAct" boards).

const TYPE_LABEL = { mock: 'Mock Exam', stopwatch: 'Stopwatch Challenge' }
const STATUS = { draft: ['amber', 'Draft'], published: ['green', 'Published'], archived: ['grey', 'Archived'] }

export default function ExamPage() {
  const router = useRouter()
  const { id } = router.query
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('questions')
  const [confirm, setConfirm] = useState(null) // 'archive' | 'delete'
  const examQuery = useQuery([API.EXAMS.GET_EXAM.name, id], API.EXAMS.GET_EXAM, { enabled: !!id })
  const exam = examQuery.data?.data?.data
  const { mutateAsync: setStatus, isLoading: statusBusy } = useMutation(API.EXAMS.SET_EXAM_STATUS)
  const { mutateAsync: duplicateExam, isLoading: duplicating } = useMutation(API.EXAMS.DUPLICATE_EXAM)
  const { mutateAsync: deleteExam, isLoading: deleting } = useMutation(API.EXAMS.DELETE_EXAM)

  const refresh = () => {
    queryClient.invalidateQueries(API.EXAMS.GET_EXAM.name)
    queryClient.invalidateQueries(API.EXAMS.GET_EXAMS.name)
    queryClient.invalidateQueries(API.EXAMS.GET_AUDIT.name)
  }
  const changeStatus = async (status, msg) => {
    try {
      await setStatus({ id, status })
      toast.success(msg)
      refresh()
    } catch (err) {
      toast.error(errMsg(err))
    }
  }
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(exam.share_url)
      toast.success('Link copied')
    } catch {
      window.prompt('Copy this link', exam.share_url)
    }
  }

  if (!exam) {
    return (
      <AdminLayout redesigned>
        <p style={{ color: examQuery.isError ? C.red : C.faint }}>{examQuery.isError ? errMsg(examQuery.error) || 'Exam not found' : 'Loading the exam…'}</p>
      </AdminLayout>
    )
  }

  const [tone, label] = STATUS[exam.status] || STATUS.draft
  const ebHost = exam.exambatch ? String(exam.exambatch.origin).replace(/^https?:\/\//, '') : ''
  return (
    <AdminLayout redesigned>
      <div style={{ color: C.ink, fontFamily: 'Inter, LiPurno, sans-serif' }}>
        <Link href='/admin/exams'>
          <a style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: C.muted, textDecoration: 'none', marginBottom: '10px' }}>
            <Svg svg={I.back} />
            All exams
          </a>
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap', marginBottom: '18px' }}>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>{exam.title}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
              <Pill tone='red'>{TYPE_LABEL[exam.type]}</Pill>
              <Pill tone={tone}>● {label}</Pill>
              <span style={{ fontSize: '14px', color: C.muted }}>
                {exam.questions.length} question{exam.questions.length === 1 ? '' : 's'}
                {exam.type === 'mock' && ` · ${exam.duration_minutes} min`}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {exam.status !== 'published' && (
              <Btn
                variant='primary'
                icon={I.eye}
                disabled={statusBusy}
                onClick={() => changeStatus('published', exam.audience === 'everyone' ? 'Published - anyone with the link can take it now' : 'Published - assigned students see it in the app now')}
              >
                Publish
              </Btn>
            )}
            {exam.status === 'published' && (
              <Btn icon={I.eyeOff} disabled={statusBusy} onClick={() => changeStatus('draft', 'Unpublished')}>
                Unpublish
              </Btn>
            )}
            <Btn
              icon={I.copy}
              disabled={duplicating}
              onClick={async () => {
                try {
                  const { data } = await duplicateExam(id)
                  toast.success('Copied as a new draft')
                  router.push(`/admin/exams/${data.data._id}`)
                } catch (err) {
                  toast.error(errMsg(err))
                }
              }}
            >
              Duplicate
            </Btn>
            {exam.status !== 'archived' && (
              <Btn variant='danger' icon={I.archive} onClick={() => setConfirm('archive')}>
                Archive
              </Btn>
            )}
            {exam.status === 'draft' && (
              <Btn variant='danger' icon={I.trash} onClick={() => setConfirm('delete')}>
                Delete
              </Btn>
            )}
          </div>
        </div>

        <div className='pme-grid' style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: '14px', marginBottom: '20px' }}>
          {exam.share_url && (
            <Panel style={{ padding: '16px', display: 'flex', gap: '14px', alignItems: 'center' }}>
              <CardIcon svg={I.link} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '15px', fontWeight: 700 }}>Exam link</div>
                <div style={{ fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '12px', color: C.muted, overflowWrap: 'anywhere' }}>{exam.share_url}</div>
                <div style={{ fontSize: '12px', color: C.faint, marginTop: '2px' }}>Opens in the PM Academy app if installed, otherwise on the website. {exam.audience === 'everyone' ? 'Anyone logged in can take it.' : 'Only assigned students can take it.'}</div>
              </div>
              <Btn small onClick={copyLink}>
                Copy link
              </Btn>
            </Panel>
          )}
          {exam.exambatch ? (
            <Panel style={{ padding: '16px', display: 'flex', gap: '14px', alignItems: 'center' }}>
              <CardIcon svg={I.globe} tone='amber' />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '15px', fontWeight: 700 }}>exam.pmacademy.app</div>
                <div style={{ fontSize: '12px', color: C.muted, lineHeight: 1.45 }}>
                  Linked to exam #{exam.exambatch.exam_id}
                  {exam.exambatch.batch_name ? ` (${exam.exambatch.batch_name})` : ''}. Its title, time, open window, marks and questions follow that exam: edit them there. Publishing, results and the leaderboard are managed here.
                </div>
              </div>
              <a href={`https://${ebHost}/exam/detail?id=${exam.exambatch.exam_id}`} target='_blank' rel='noreferrer' style={{ height: '36px', padding: '0 14px', borderRadius: '999px', background: '#FDECEA', color: C.red, font: '700 14px Inter, sans-serif', display: 'inline-flex', alignItems: 'center', textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
                Open there
              </a>
            </Panel>
          ) : (
            <PublishToExamBatch exam={exam} onDone={refresh} />
          )}
        </div>

        <TabBar
          label='Exam sections'
          current={tab}
          onChange={setTab}
          tabs={[
            { value: 'questions', label: 'Questions', count: exam.questions.length },
            { value: 'settings', label: 'Settings' },
            { value: 'results', label: 'Results' },
            { value: 'activity', label: 'Activity' },
          ]}
        />
        {tab === 'questions' && <ExamQuestions exam={exam} onSaved={refresh} />}
        {tab === 'settings' && <ExamSettings exam={exam} onSaved={refresh} />}
        {tab === 'results' && <ExamResults exam={exam} />}
        {tab === 'activity' && <ExamActivity exam={exam} />}
      </div>

      {confirm === 'archive' && (
        <ConfirmDialog
          title='Archive this exam?'
          text="Students won't see it any more. Their results are kept, and you can still open it under Archived."
          rows={[['Exam', exam.title]]}
          confirmLabel='Archive exam'
          busy={statusBusy}
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            await changeStatus('archived', 'Archived')
            setConfirm(null)
          }}
        />
      )}
      {confirm === 'delete' && (
        <ConfirmDialog
          title='Delete this draft?'
          text='The exam is removed for good. Its questions stay in the question bank. This cannot be undone.'
          rows={[
            ['Exam', exam.title],
            ['Questions', String(exam.questions.length)],
          ]}
          confirmLabel='Delete exam'
          busy={deleting}
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            try {
              await deleteExam(id)
              toast.success('Deleted')
              setConfirm(null)
              router.replace('/admin/exams')
            } catch (err) {
              toast.error(errMsg(err))
            }
          }}
        />
      )}
    </AdminLayout>
  )
}
