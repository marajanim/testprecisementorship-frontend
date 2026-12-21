import adminProtomotionStyles from '@/styles/admin/components/adminPromotion.module.scss'
import { addDays, differenceInDays, getDay, subDays } from 'date-fns'
import { Button } from 'react-bootstrap'
import ReactDatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import styles from './DateRangeFilter.module.css'

export function getNextThursday(today = new Date()) {
  const dayOfWeek = getDay(today)
  // Calculate the number of days until next Thursday
  const daysUntilThursday = (4 - dayOfWeek + 7) % 7
  // If today is Thursday, daysUntilThursday will be 0, otherwise it calculates the days remaining
  return addDays(today, daysUntilThursday)
}

export function getLastFriday(today = new Date()) {
  const dayOfWeek = getDay(today)
  // If today is Friday, return today, otherwise calculate the previous Friday
  return dayOfWeek === 5 ? today : subDays(today, (2 + dayOfWeek) % 7)
}

const DateRangeFilter = ({
  fromDate,
  setFromDate,
  tillDate,
  setTillDate,
  currentWeekBtn = true,
  previousWeekBtn = true,
  nextWeekBtn = true,
}) => {
  const handleWeekCalc = (op = 'prev') => {
    let updatedFrom = fromDate
    let updatedTill = tillDate
    // if invalid or random dates selected, reset to current week and then perform
    if (
      !fromDate instanceof Date ||
      !tillDate instanceof Date ||
      differenceInDays(tillDate, fromDate) != 6
    ) {
      updatedFrom = getLastFriday()
      updatedTill = getNextThursday()
    }

    switch (op) {
      case 'next':
        updatedFrom = addDays(updatedFrom, 7)
        updatedTill = addDays(updatedTill, 7)
        break
      case 'prev':
        updatedFrom = subDays(updatedFrom, 7)
        updatedTill = subDays(updatedTill, 7)
        break
      default:
        break
    }
    setFromDate(updatedFrom)
    setTillDate(updatedTill)
  }

  const handlePreviousWeek = () => {
    handleWeekCalc('prev')
  }

  const handleNextWeek = () => {
    handleWeekCalc('next')
  }

  const handleCurrentWeek = () => {
    setFromDate(getLastFriday())
    setTillDate(getNextThursday())
  }
  return (
    <>
      <div className={styles['date-title']}>
        <span>From </span>
        <ReactDatePicker
          wrapperClassName={`${adminProtomotionStyles['date-picker-wrapper']}  ${styles['date-picker']}`}
          ariaLabelledBy='From'
          onChange={setFromDate}
          selected={fromDate}
          placeholderText='select from date'
        />
      </div>
      <div className={styles['date-title']}>
        <span>Till </span>
        <ReactDatePicker
          wrapperClassName={`${adminProtomotionStyles['date-picker-wrapper']} ${styles['date-picker']}`}
          ariaLabelledBy='Till'
          onChange={setTillDate}
          selected={tillDate}
          placeholderText='select till Date'
        />
      </div>
      {currentWeekBtn && (
        <Button
          className={styles['filter-button']}
          onClick={handleCurrentWeek}
          variant='danger'
        >
          Current Week
        </Button>
      )}
      {previousWeekBtn && (
        <Button
          className={styles['filter-button']}
          onClick={handlePreviousWeek}
          variant='danger'
        >
          Previous Week
        </Button>
      )}
      {nextWeekBtn && (
        <Button
          className={styles['filter-button']}
          onClick={handleNextWeek}
          variant='danger'
        >
          Next Week
        </Button>
      )}
    </>
  )
}

export default DateRangeFilter
