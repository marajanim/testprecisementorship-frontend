import { API } from '@/api'
import EarningLayout from '@/components/Layouts/EarningLayout/EarningLayout'
import Button from '@/components/ui/Button'
import Table from '@/components/ui/Table'
import styles from '@/pages/earning/my-team/ViewTeam.module.css'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { useQuery } from 'react-query'
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs'
import 'react-tabs/style/react-tabs.css'
import { useDebounce } from 'use-debounce'

const getBdDay = (date = new Date()) => {
  let day = date.getDay() + 3
  if (day >= 8) day = day - 7
  return day
}

const ViewTeam = () => {
  const router = useRouter()
  const team_id = router?.query?.id
  const [day, setDay] = useState(getBdDay())
  const [debouncedDay] = useDebounce(day, 500)

  const { data, status, error } = useQuery({
    queryFn: API.TEAM.GET_TEAM_DETAILS,
    queryKey: [
      API.TEAM.GET_MY_TEAMS.name,
      {
        day: debouncedDay || 1,
        team_id,
      },
    ],
    enabled: !!team_id,
    retry: false,
  })

  const teamDetails = data?.data?.data
  if (teamDetails) console.log(teamDetails)
  return (
    <EarningLayout>
      <h3>Details of Contest</h3>
      <div className='pb-4'>
        <div className={styles['cards-wrapper']}>
          <div className={styles['card']}>
            <span>Required Success Today:</span>
            <span>{teamDetails?.required_success_today}</span>
          </div>
          <div className={styles['card']}>
            <span>Done Success Today:</span>{' '}
            <span>{teamDetails?.done_success_today}</span>
          </div>
        </div>
        <div className={styles['btn-days-label-wrapper']}>
          <label>Select Day</label>
          <div className={styles['btn-days-wrapper']}>
            {[1, 2, 3, 4, 5, 6, 7].map((d) => {
              return (
                <Button
                  onClick={() => setDay(d)}
                  variant='outlined'
                  className={`${d == day ? styles['selected'] : ''} ${
                    styles['btn-days']
                  }`}
                >
                  {d}
                </Button>
              )
            })}
          </div>
        </div>
        <div className={styles['custom-tab']}>
          <Tabs>
            <TabList>
              <Tab>Contest Earning Ranking</Tab>
              <Tab>Done Success Ranking</Tab>
            </TabList>

            <TabPanel>
              <Table
                naturalHeight
                query={{ status, error }}
                data={teamDetails?.team_ranking}
                headers={[
                  { name: 'Name', key: 'name' },
                  { name: 'Target', key: 'target' },
                  { name: 'Total Earnings', key: 'totalEarnings' },
                  { name: 'Success Ratio', key: 'success_ratio' },
                ]}
              />
            </TabPanel>
            <TabPanel>
              <Table
                naturalHeight
                query={{ status, error }}
                data={teamDetails?.success_matched_ranking}
                headers={[
                  { name: 'Name', key: 'name' },
                  { name: 'Target', key: 'target' },
                  { name: 'Total Earnings', key: 'totalEarnings' },
                  { name: 'Success Ratio', key: 'success_ratio' },
                ]}
              />
            </TabPanel>
          </Tabs>
        </div>
      </div>
    </EarningLayout>
  )
}

export default ViewTeam
