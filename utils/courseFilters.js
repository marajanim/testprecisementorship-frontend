// Course page filters. Courses are sorted from their titles and batch tags,
// so new courses appear in the right place when they follow the same naming.
export const BATCHES = [
  { id: '25', label: 'HSC 25' },
  { id: '26', label: 'HSC 26' },
  { id: '27', label: 'HSC 27' },
  { id: '28', label: 'HSC 28' },
  { id: 'other', label: 'Others' },
]

export const GROUPS = [
  { id: 'science', label: 'Science' },
  { id: 'humanities', label: 'Humanities' },
  { id: 'business', label: 'Business Studies' },
  { id: 'all', label: 'All' },
]

// The six targets an admin can choose from. `match` finds the target in the
// title of courses that have no saved target yet.
export const TARGETS = [
  { id: 'varsity', label: 'Varsity', match: /varsity|\bdu\b|triplet/i },
  { id: 'medical', label: 'Medical', match: /medical|dental|dmc|triplet/i },
  { id: 'engineering', label: 'Engineering', match: /engineering|buet|triplet/i },
  { id: 'buet', label: 'BUET', match: /engineering|buet|triplet/i },
  { id: 'du', label: 'DU', match: /varsity|\bdu\b|triplet/i },
  { id: 'dmc', label: 'DMC', match: /medical|dental|dmc|triplet/i },
]

const TARGET_IDS = new Set(TARGETS.map((t) => t.id))
const EQUIVALENT_TARGET = { buet: 'engineering', du: 'varsity', dmc: 'medical', engineering: 'buet', varsity: 'du', medical: 'dmc' }

// HSC 27 and 28 normally use BUET / DU / DMC, the other batches Varsity / Medical / Engineering.
const getDefaultTargets = (batch) => (batch === '27' || batch === '28' ? TARGETS.slice(3) : TARGETS.slice(0, 3))

// Target buttons of a batch: its usual three, plus any other target its courses were given.
export const getBatchTargets = (batch, courses = []) => {
  if (batch === 'other') return []
  const defaults = getDefaultTargets(batch)
  const extras = TARGETS.filter((t) => !defaults.includes(t) && courses.some((c) => getCourseTargets(c).includes(t.id)))
  return [...defaults, ...extras]
}

// Target from a link. When the batch doesn't show it, its equivalent is used (DU = Varsity...).
export const normalizeTarget = (batch, target, courses) => {
  const ids = getBatchTargets(batch, courses).map((t) => t.id)
  return [target, EQUIVALENT_TARGET[target]].find((id) => ids.includes(id)) || null
}

const SCIENCE = /medical|dental|varsity|engineering|dmc|buet|\bdu\b|triplet|biology|physics|agri/i
const GROUP_IDS = new Set(['science', 'business', 'humanities'])

export const getBatch = (course) => {
  const savedBatch = String(course?.catalog_batch || '').toLowerCase()
  if (BATCHES.some((b) => b.id === savedBatch)) return savedBatch

  const fromTitle = course?.title?.match(/HSC\s*(\d{2})/i)?.[1]
  const fromTag = (course?.filter || [])
    .map((tag) => tag.match(/(\d{2})\s*batch/i)?.[1])
    .find(Boolean)
  const batch = fromTitle || fromTag
  return BATCHES.some((b) => b.id === batch) ? batch : 'other'
}

export const getCourseGroups = (course) => {
  const savedGroups = (course?.catalog_groups || [])
    .map((group) => String(group).toLowerCase())
    .filter((group) => GROUP_IDS.has(group))
  if (savedGroups.length) return [...new Set(savedGroups)]

  const title = course?.title || ''
  const groups = []
  if (/business/i.test(title)) groups.push('business')
  if (/humanities/i.test(title)) groups.push('humanities')
  if (groups.length === 0 && SCIENCE.test(title)) groups.push('science')
  return groups
}

export const getCourseTargets = (course) => {
  const savedTargets = (course?.catalog_targets || [])
    .map((target) => String(target).toLowerCase())
    .filter((target) => TARGET_IDS.has(target))
  if (savedTargets.length) return [...new Set(savedTargets)]

  return getDefaultTargets(getBatch(course))
    .filter((item) => item.match.test(course?.title || ''))
    .map((item) => item.id)
}

export const matchesGroup = (course, group) => {
  if (group === 'all') return true
  return getCourseGroups(course).includes(group)
}

export const matchesTarget = (course, target) => !target || getCourseTargets(course).includes(target)

export const formatPrice = (price) => Number(price || 0).toLocaleString('en-US')

// The batch appears as its own tag, so the title doesn't need to repeat it.
export const cleanTitle = (title = '') => title.replace(/^[\[(]?\s*HSC\s*\d{2}\s*[\])]?\s*/i, '')

// Admins write "What's included" highlights one per line.
export const getHighlights = (course) =>
  (course?.curriculum || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

export const getDiscountPercent = (course) => {
  const oldPrice = Number(course?.old_price)
  const price = Number(course?.price)
  if (!oldPrice || oldPrice <= price) return 0
  return Math.round(((oldPrice - price) / oldPrice) * 100)
}

export const getCourseLink = (course) => {
  if (course?.type === 'membership') return `/membership/${course.short_id}`
  return `/${course?.type === 'bundle' ? 'bundle' : 'course'}/${course?.short_id}`
}
