import { API } from '@/api'
import FBGroupLinksAccordion from '@/components/Courses/FBGroupLinksAccordion'
import { ContentAccordionItem } from '@/components/Layouts/sidebar/Contents'
import styles from '@/components/Layouts/sidebar/SideBar.module.css'
import { http2 } from '@/lib/axios'
import { ExamAccordionItem } from '@/components/Layouts/sidebar/Contents'
import { useAuth } from '@/providers/AuthProvider'
import { useCourseDetails } from '@/providers/CourseDetails'
import { FullCourseTreeEndNew } from '@/utils/EndPoints'
import { useRouter } from 'next/router'
import PmCourseTree from '@/components/pm/player/PmCourseTree'
import { useOpened } from '@/components/pm/player/progress'
import { C, countContents, FONT, HEAD, SearchIcon } from '@/components/pm/player/ui'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { Accordion, Badge, Spinner } from 'react-bootstrap'
import { useQuery } from 'react-query'
// example course tree
// const defaultCourseTree = {
//   have_full_access: false,
//   module: [
//     {
//       _id: '63b12adead188603f8f1dee9',
//       parent_module_id: null,
//       title: 'Physics',
//       serial: 0,
//       course_id: '63b12adead188603f8f1dee5',
//       __v: 0,
//       contents: [
//         {
//           _id: '63b12adead188603f8f1deef',
//           content_type: 'lecture',
//           public_to_access: false,
//           title: 'টাইপের খাতা  Vector',
//           module_id: '63b12adead188603f8f1deec',
//           serial: 0,
//           time_stamp: [],
//           __v: 0,
//         },
//       ],
//       subs: [
//         {
//           _id: '63b12adead188603f8f1deec',
//           parent_module_id: '63b12adead188603f8f1dee9',
//           title: 'Vector',
//           serial: 0,
//           course_id: '63b12adead188603f8f1dee5',
//           __v: 0,
//           subs: [],
//           contents: [
//             {
//               _id: '63b12adead188603f8f1deef',
//               content_type: 'lecture',
//               public_to_access: false,
//               title: 'টাইপের খাতা  Vector',
//               module_id: '63b12adead188603f8f1deec',
//               serial: 0,
//               time_stamp: [],
//               __v: 0,
//             },
//           ],
//         },
//       ],
//     },
//   ],
// }
function mergeContentsAndModulesThenSortBySerial(contents, subs) {
  return [...contents, ...subs].sort(
    (a, b) => (a.serial || 0) - (b.serial || 0)
  )
}

// recursive function to flatten a module
function flattenModule(module, allContents = []) {
  const contents = module.contents || []
  const subs = module.subs || []
  const contentsAndModulesMergedAndSorted = [...contents, ...subs].sort(
    (a, b) => (a.serial || 0) - (b.serial || 0)
  )
  contentsAndModulesMergedAndSorted.forEach((cm) => {
    // content
    if (cm.module_id !== undefined) {
      allContents.push(cm)
      // module
    } else {
      flattenModule(cm, allContents)
    }
  })
  return allContents
}

// extracts all the contents recursively and maintains serial
function flattenCourseModulesSerialWise(modules, allContents = []) {
  modules.forEach((m) => {
    flattenModule(m, allContents)
  })
  return allContents
}

// extracts all the contents recursively and
// puts into an array without respecting the serial
function flattenCourseModulesWithoutSerial(modules, allContents = []) {
  modules.forEach((m) => {
    allContents.push(...m.contents)
    if (m.subs?.length > 0) {
      flattenCourseModulesWithoutSerial(m.subs, allContents)
    }
  })
  return allContents
}

function filterModule(module, searchText = '') {
  // // handle module title
  // const foundInModuleTitle = module.title
  //   .toLowerCase()
  //   .includes(searchText.toLowerCase())

  // if (!foundInModuleTitle) {

  // // handle contents
  module.contents = module.contents.filter((c) =>
    c.title.toLowerCase().includes(searchText.toLowerCase())
  )
  // // handle submodules
  module.subs = module.subs.filter((m) => {
    return filterModule(m, searchText)
  })

  // }

  return (
    // foundInModuleTitle ||
    module.contents.length > 0 || module.subs.length > 0
  )
}

// ekta module thakbe jodi er children e kono content
// er title er sathe search text match kore
// searchtext diye filter kortesi
function filterCourseModules(modules, searchText) {
  return structuredClone(modules).filter((m) => {
    return filterModule(m, searchText)
  })
}

const fetchCourse = async (id) => {
  const { data } = await http2({
    method: 'GET',
    url: `${FullCourseTreeEndNew}`,
    params: { short_id: id },
  })
  return data
}

export default function SideBar() {
  const [filteredCourseDetails, setFilteredCourseDetails] = useState({})
  const [searchText, setSearchText] = useState('')
  const router = useRouter()
  const id = router?.query?.id

  const {
    courseDetails,
    setCourseDetails,
    setDataForNextAndPrevious,
    dataForNextAndPrevious,
    setAccess,
    setActiveContent,
  } = useCourseDetails()

  const { data, isLoading } = useQuery({
    queryKey: ['courseTree', id],
    queryFn: () => fetchCourse(id),
    refetchOnMount: true,
    enabled: !!id,
    onSuccess: (data) => {
      setCourseDetails(data)
      setAccess(data.have_full_access)
      setFilteredCourseDetails(data)
      setDataForNextAndPrevious(
        flattenCourseModulesSerialWise(data.module || [])
      )
    },
  })

  // The student's exams (assigned through their courses), shown inside the
  // module each one is assigned to, next to its videos and quizzes.
  const auth = useAuth()
  const loggedIn = !auth?.isUserLoading && Object.keys(auth?.user || {}).length > 0
  const { data: myExams } = useQuery({
    queryKey: ['myExams'],
    queryFn: () => API.STUDENT_EXAMS.LIST({}),
    enabled: loggedIn,
    refetchOnWindowFocus: true,
    retry: false,
  })
  const examsByModule = useMemo(() => {
    const map = {}
    for (const e of myExams?.data?.data?.exams || []) {
      if (!e.module_id) continue
      ;(map[e.module_id] = map[e.module_id] || []).push(e)
    }
    return map
  }, [myExams])

  const { data: courseExtraDetails } = useQuery({
    queryKey: [
      API.COURSES.GET_COURSES_2.name,
      {
        short_id: id,
      },
    ],
    enabled: !!id && !!router?.query?.showFBLinks,
    queryFn: API.COURSES.GET_COURSES_2,
  })

  useEffect(() => {
    return () => {
      setActiveContent(null)
      setCourseDetails(null)
      setDataForNextAndPrevious(null)
      setAccess(false)
    }
  }, [])

  // possible optimization:
  // use debounce
  // use startTransition
  // use useDeferredValue
  useEffect(() => {
    if (searchText.length > 0) {
      setFilteredCourseDetails({
        ...courseDetails,
        module: filterCourseModules(courseDetails.module, searchText),
      })
    } else {
      setFilteredCourseDetails(courseDetails)
    }
  }, [searchText])

  const total = useMemo(() => (courseDetails?.module || []).reduce((n, m) => n + countContents(m), 0), [courseDetails])
  // Opened contents that are still in this course (ids from the tree, so a
  // removed content never counts).
  const opened = useOpened(id)
  const openedCount = useMemo(() => (dataForNextAndPrevious || []).filter((c) => opened.has(c?._id)).length, [opened, dataForNextAndPrevious])
  const pct = total > 0 ? Math.round((openedCount / total) * 100) : 0

  const handleContentOnClick = (content) => {
    router.query.contentId = content._id
    router.push({ query: router.query })
  }
  return (
    <>
      {!!router?.query?.showFBLinks && (
        <FBGroupLinksAccordion
          fbGroupLinks={courseExtraDetails?.data?.[0].fb_group_links || []}
          headerLabelProps={{ style: { color: 'hsl(200, 50%, 50%)' } }}
        />
      )}

      <div style={{ fontFamily: FONT, color: C.ink }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', padding: '4px 8px 14px' }}>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700, fontFamily: HEAD, color: C.ink }}>কোর্স কনটেন্ট</h2>
          {total > 0 && <span style={{ fontSize: '14px', fontWeight: 700, color: C.muted, whiteSpace: 'nowrap' }}>{openedCount} / {total}</span>}
        </div>
        {total > 0 && (
          <div title='এই ব্রাউজারে তুমি যতগুলো কনটেন্ট খুলেছ' style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0 8px 16px' }}>
            <div role='progressbar' aria-label='Course progress' aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} style={{ flex: 1, height: '6px', borderRadius: '999px', background: C.soft, overflow: 'hidden' }}>
              <div style={{ width: pct + '%', height: '100%', borderRadius: '999px', background: C.red, transition: 'width .3s' }} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: 700, color: C.ink, minWidth: '38px', textAlign: 'right' }}>{pct}%</span>
          </div>
        )}
        <label style={{ position: 'relative', display: 'block', margin: '0 0 12px' }}>
          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: C.faint, display: 'inline-flex', pointerEvents: 'none' }}>
            <SearchIcon />
          </span>
          <input
            type='search'
            aria-label='Search course content'
            placeholder='কনটেন্ট খোঁজো'
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: '100%', height: '46px', borderRadius: '999px', border: `1px solid ${C.line}`, background: C.page, padding: '0 16px 0 44px', fontSize: '15px', color: C.ink, fontFamily: FONT, outline: 'none', boxShadow: 'none' }}
          />
        </label>
        {isLoading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '16px 12px', color: C.muted, fontSize: '15px' }}>
            <Spinner animation='border' size='sm' /> লোড হচ্ছে…
          </div>
        )}
        {filteredCourseDetails?.module?.length > 0 ? (
          <PmCourseTree
            modules={filteredCourseDetails.module}
            onOpen={handleContentOnClick}
            examsByModule={examsByModule}
            forceOpen={searchText.length > 0}
            opened={opened}
          />
        ) : (
          !isLoading && searchText.length > 0 && (
            <p style={{ margin: 0, padding: '16px 12px', color: C.muted, fontSize: '15px' }}>“{searchText}” নামে কিছু পাওয়া যায়নি।</p>
          )
        )}
      </div>
    </>
  )
}

export const ExpandableCourseDetailsBarContext = createContext({
  handleContentOnClick: () => {},
  examsByModule: {},
})

const NO_EXAMS = {}

export const ExpandableCourseDetailsBar = ({
  modules,
  handleContentOnClick: hcoc = () => {},
  showBadges = false,
  examsByModule = NO_EXAMS,
}) => {
  const handleContentOnClick = useCallback(hcoc, [])
  const contextValue = useMemo(
    () => ({ handleContentOnClick, showBadges, examsByModule }),
    [handleContentOnClick, showBadges, examsByModule]
  )
  return (
    <ExpandableCourseDetailsBarContext.Provider value={contextValue}>
      <div>
        {modules.map((m, i) => {
          if (!m._id) return null
          return (
            <ModuleAccordion
              key={m._id}
              module={m}
              isLast={modules.length == i + 1}
              isFirst={i === 0}
            />
          )
        })}
      </div>
    </ExpandableCourseDetailsBarContext.Provider>
  )
}

// TODO: convert style to class

function ModuleAccordion({ module, isLast = false, isFirst = false }) {
  const contentsAndModulesMergedAndSorted =
    mergeContentsAndModulesThenSortBySerial(module.contents, module.subs)

  const moduleId = module._id
  const { activeKeys, addActiveKey, removeActiveKey } = useCourseDetails()
  const handleAccordionSelect = (key, e) => {
    if (key) {
      addActiveKey(key)
    } else {
      removeActiveKey(moduleId)
    }
  }
  const activeKey = activeKeys && activeKeys.find((k) => k === moduleId)
  const { showBadges, examsByModule } = useContext(ExpandableCourseDetailsBarContext)
  const exams = examsByModule?.[moduleId] || []

  return (
    <Accordion
      key={module?._id}
      className='h-auto w-auto'
      style={{ border: 'none', borderRadius: '0' }}
      defaultActiveKey={activeKey}
      onSelect={handleAccordionSelect}
    >
      <Accordion.Item
        eventKey={moduleId}
        style={{
          border: 'none',
          borderRadius: '0',
        }}
      >
        <Accordion.Header className={styles['custom-header']}>
          <div className={styles['title-badge-wrapper']}>
            <span>{module.title}</span>
            <div className={styles['badge-wrapper']}>
              {showBadges && module.subs?.length > 0 && (
                <Badge pill bg='secondary'>
                  {module.subs?.length} Modules
                </Badge>
              )}
              {showBadges && module.contents?.length > 0 && (
                <Badge pill bg='primary'>
                  {module.contents?.length} Contents
                </Badge>
              )}
            </div>
          </div>
        </Accordion.Header>
        <Accordion.Body
          className='ps-1 pe-0 py-0'
          style={{
            border: 'none',
          }}
        >
          {contentsAndModulesMergedAndSorted.map((contentOrModule, i) => {
            const isContent = contentOrModule.module_id !== undefined
            const cmLength = contentsAndModulesMergedAndSorted.length
            if (isContent) {
              return (
                <ContentAccordionItem
                  key={contentOrModule._id}
                  content={contentOrModule}
                />
              )
            }
            return (
              <ModuleAccordion
                key={contentOrModule._id}
                module={contentOrModule}
                isFirst={i === 0}
                isLast={cmLength === i + 1}
              />
            )
          })}
          {exams.map((exam) => (
            <ExamAccordionItem key={exam.id} exam={exam} />
          ))}
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
  )
}
