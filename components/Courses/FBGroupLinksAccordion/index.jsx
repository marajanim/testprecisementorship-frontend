import styles from '@/components/Courses/FBGroupLinksAccordion/styles.module.css'
import { Accordion } from 'react-bootstrap'

const FBGroupLinksAccordion = ({
  fbGroupLinks,
  className,
  labelProps,
  headerLabelProps,
  ...props
}) => {
  return (
    <>
      <Accordion
        className={`${styles['fb-group-links-wrapper']} ${
          className ? className : ''
        }`}
        {...props}
      >
        <Accordion.Item eventKey='0'>
          <Accordion.Header>
            <span {...headerLabelProps}>Facebook Group Links</span>
          </Accordion.Header>
          <Accordion.Body className={styles['fb-group-links']}>
            {fbGroupLinks?.map((f, idx) => {
              let link = f.link
              if (!link.includes('http')) {
                link = 'https://' + link
              }
              return (
                <div className={styles['fb-group-link']}>
                  <a href={link} target='_blank' {...labelProps}>
                    <span>{idx + 1}. </span>
                    {f.label}
                  </a>
                  <a href={link} target='_blank'>
                    {f.link}
                  </a>
                </div>
              )
            })}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </>
  )
}

export default FBGroupLinksAccordion
