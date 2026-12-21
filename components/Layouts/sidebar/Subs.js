import React from 'react'
import { Accordion } from 'react-bootstrap'
import { useCourseDetails } from '@/providers/CourseDetails'
import Content from '@/components/Layouts/sidebar/Contents'
export default function Lesson({ subs, id, access }) {
  const activeContent = useCourseDetails()

  return (
    <>
      {subs.length > 0 &&
        subs.map((item, index) => {
          return (
            <Accordion
              key={item?._id}
              className='p-0 my-1'
              style={{ border: 'none', borderRadius: '0px' }}
              // activeKey={activeContent?.activeContent?.module_id}
            >
              <Accordion.Item
                eventKey={item._id}
                style={{
                  borderTop: 'none',
                  borderRight: 'none',
                  borderLeft: 'none',
                  borderRadius: '0px',
                  borderBottom: subs.length - 1 == index && 'none',
                }}
              >
                <Accordion.Header
                  style={{ border: 'none', borderRadius: '0px' }}
                >
                  {item.title}
                </Accordion.Header>
                <Accordion.Body
                  className='p-0'
                  style={{ border: 'none', borderRadius: '0px' }}
                >
                  {item.contents.length > 0 && (
                    <Content access={access} contents={item.contents} id={id} />
                  )}
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          )
        })}
    </>
  )
}
