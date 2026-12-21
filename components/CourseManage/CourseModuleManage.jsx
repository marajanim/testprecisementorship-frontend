import { API } from '@/api'
import AddEditModule from '@/components/admin/modals/AddEditModule'
import QueryState from '@/components/admin/shared/QueryState'
import { deleteConfirmation } from '@/lib/sweetAlert'
import { useManageCourse } from '@/providers/ManageCourseProvider'
import styles from '@/styles/CourseModuleManage.module.css'
import { useCallback, useState } from 'react'
import { Spinner } from 'react-bootstrap'
import {
  FiChevronDown,
  FiChevronRight,
  FiEdit,
  FiTrash,
  FiTrash2,
} from 'react-icons/fi'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import Button from '../ui/Button'

const CourseModuleManage = ({ id }) => {
  const { data, status, error, isRefetching } = useQuery(
    ['GET_FULL_COURSE_TREE', { course_id: id, all_modules: true }],
    API.MODULES.GET_FULL_COURSE_TREE,
    { enabled: !!id }
  )
  const modules = data?.data.module
  return (
    <div className={styles['moduleTreeWrapper']}>
      <div className={styles['addButtons']}>
        <AddEditModule course_id={id}>
          <Button>Add Module</Button>
        </AddEditModule>
      </div>
      {isRefetching && (
        <div className='mb-3'>
          Updating <Spinner animation='border' size='sm' />
        </div>
      )}
      <QueryState error={error} status={status}>
        {modules?.length > 0 && (
          <div>
            {modules.map((m, i) => {
              return <CourseModuleManageTree key={i} module={m} />
            })}
          </div>
        )}
      </QueryState>
    </div>
  )
}

const CourseModuleManageTree = ({ module, ancestors = [], depth = 0 }) => {
  const contents = module.contents || []
  const subs = module.subs || []
  const parent_id = ancestors[ancestors.length - 1]?.id
  const is_parent_demo = ancestors[ancestors.length - 1]?.is_demo
  const { setClicked } = useManageCourse()
  const [show, setShow] = useState(false)

  const handleModuleOnClick = () => {
    setShow(!show)
  }

  const handleNewContentForModule = () => {
    setClicked({
      module: {
        ancestors: ancestors,
        ...module,
      },
    })
  }

  const handleContentOnClick = (con) => {
    setClicked({
      ...con,
      module: {
        ancestors: ancestors,
        ...module,
      },
    })
  }

  const subsAndContentsMerged = [...subs, ...contents].sort(
    (a, b) => (a.serial || 0) - (b.serial || 0)
  )

  return (
    <div data-expanded={show} className={styles['moduleWrapper']}>
      <Module
        handleModuleOnClick={handleModuleOnClick}
        show={show}
        module={module}
        parent_id={parent_id}
        is_parent_demo={is_parent_demo}
      />
      {/* show sub modules and contents */}
      {show && (
        <div className={styles['contentsAndSubsWrapper']}>
          <AddButtons
            handleNewContentForModule={handleNewContentForModule}
            module={module}
          />
          {subsAndContentsMerged.map((conOrMod, idx) => {
            // checking if content or module
            const isContent = conOrMod.module_id != undefined

            return isContent ? (
              <Content
                key={idx}
                con={conOrMod}
                course_id={module.course_id}
                handleContentOnClick={handleContentOnClick}
              />
            ) : (
              <CourseModuleManageTree
                depth={depth + 1}
                ancestors={[
                  ...ancestors,
                  { id: module._id, title: module.title, is_demo: module.is_demo },
                ]}
                key={idx}
                module={conOrMod}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

function AddButtons({ module, handleNewContentForModule }) {
  return (
    <div className={styles['addButtons']}>
      <AddEditModule
        data={{
          title: module.title,
          serial: module.serial,
          is_demo: module.is_demo ?? false,
        }}
        is_parent_demo={module.is_demo ?? false}
        parent_module_id={module._id}
        course_id={module.course_id}
      >
        <Button>+ Module</Button>
      </AddEditModule>
      <button onClick={handleNewContentForModule}>+ Content</button>
    </div>
  )
}

function Module({
  handleModuleOnClick,
  show,
  module,
  parent_id,
  is_parent_demo,
}) {
  const queryClient = useQueryClient()
  const { mutateAsync: deleteModule } = useMutation(API.MODULES.DELETE_MODULE)

  const handleDeleteModule = useCallback(async () => {
    try {
      const { isConfirmed } = await deleteConfirmation()
      if (!isConfirmed) return
      await deleteModule(module._id)
      toast.success('Successfully deleted module')
      await queryClient.invalidateQueries([
        'GET_FULL_COURSE_TREE',
        { course_id: module.course_id, all_modules: true },
      ])
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }, [])

  return (
    <div className={styles['module']}>
      <button onClick={handleModuleOnClick}>
        {show ? <FiChevronDown /> : <FiChevronRight />}
        {module.title}
      </button>
      <div className={styles['moduleActionsWrapper']}>
        <AddEditModule
          parent_module_id={parent_id}
          data={{ ...module, contents: undefined, subs: undefined }}
          course_id={module.course_id}
          is_parent_demo={is_parent_demo}
        >
          <Button>
            <FiEdit />
          </Button>
        </AddEditModule>

        <button
          onClick={(e) => {
            e.stopPropagation()
            handleDeleteModule()
          }}
        >
          <FiTrash />
        </button>
      </div>
    </div>
  )
}

function Content({ con, course_id, handleContentOnClick }) {
  const queryClient = useQueryClient()
  const { mutateAsync: deleteContent } = useMutation(
    API.CONTENTS.DELETE_CONTENT
  )
  const handleDeleteContent = async () => {
    try {
      const { isConfirmed } = await deleteConfirmation()
      if (!isConfirmed) return
      await deleteContent({
        _id: con._id,
        type: con.content_type,
      })
      toast.success('Successfully deleted content')
      await queryClient.invalidateQueries([
        'GET_FULL_COURSE_TREE',
        { course_id: course_id, all_modules: true },
      ])
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }

  return (
    <div className={styles['content']}>
      <button onClick={() => handleContentOnClick(con)}>{con.title}</button>
      <button onClick={handleDeleteContent}>
        <FiTrash2 />
      </button>
    </div>
  )
}

export default CourseModuleManage
