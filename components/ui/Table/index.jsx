import Dropdown from '@/components/admin/shared/Dropdown'
import Input from '@/components/admin/shared/Input'
import QueryState from '@/components/admin/shared/QueryState'
import styles from '@/components/ui/Table/Table.module.scss'
import conditionMatched from '@/utils/conditionMatched'
import getProperty from '@/utils/getProperty'
import { Fragment } from 'react'
import { Badge } from 'react-bootstrap'
import { BiDotsVertical } from 'react-icons/bi'
import Pagination from 'react-paginate'
import Select from 'react-select'

export default function Table({
  query,
  headers,
  data = [],
  actions = [],
  searchPlaceholder,
  onSearch,
  pagination,
  onRowClick,
  sort = [],
  naturalHeight,
  customFilterElement,
  highlightId = 'id',
}) {
  return (
    <>
      {
        <div className={styles['adminTable__query']}>
          {(onSearch || !!sort.length) && (
            <div>
              <Input
                full
                placeholder={searchPlaceholder || 'Search'}
                onChange={onSearch}
              />
            </div>
          )}
          {!!sort.length &&
            sort.map((item, ind) => (
              <div key={ind}>
                <Select
                  theme={(theme) => {
                    const bodyStyles = window?.getComputedStyle(document?.body)
                    const primary =
                      bodyStyles?.getPropertyValue('--primaryColor') ||
                      '#ec3c31'
                    const primary50 =
                      bodyStyles?.getPropertyValue('--primaryColor50') ||
                      '#ff9380'
                    const primary25 =
                      bodyStyles?.getPropertyValue('--primaryColor25') ||
                      '#fdebe8'
                    const borderRadius =
                      bodyStyles?.getPropertyValue('--borderRadius') || 12
                    return {
                      ...theme,
                      borderRadius: borderRadius,
                      colors: {
                        ...theme.colors,
                        primary,
                        primary50,
                        primary25,
                      },
                    }
                  }}
                  styles={{
                    control: (base) => ({
                      ...base,
                      height: 45,
                      minHeight: 45,
                    }),
                  }}
                  options={item.options}
                  onChange={item.onSort}
                  {...item.props}
                  isClearable
                />
              </div>
            ))}
          {customFilterElement}
        </div>
      }
      <QueryState status={query?.status} error={query?.error}>
        <div
          data-natural-height={naturalHeight}
          className={styles['adminTable']}
        >
          <table>
            <thead>
              <tr>
                {headers.map((header) => (
                  <th key={header.name}>{header.name}</th>
                ))}
                {!!actions.length && <th></th>}
              </tr>
            </thead>
            <tbody>
              {data.map((item, idx) => (
                <tr
                  onClick={(e) => onRowClick?.(item, e)}
                  key={item._id}
                  className={`${
                    highlightId == item._id ? styles['highlighted_row'] : ''
                  }
                  ${
                    typeof onRowClick == 'function' ? styles['clickable'] : ''
                  }`}
                >
                  {headers.map((header) => {
                    if (!header) return null;
                    // following code can be taken to the caller side, see Orders
                    if (header.key === 'title') {
                      return item.type === 'bundle' ? (
                        <td key={header.name}>
                          <Badge>Bundle</Badge>{' '}
                          {getProperty(item, header.key, '-')}
                        </td>
                      ) : (
                        <td key={header.name}>
                          {getProperty(item, header.key, '-')}
                        </td>
                      )
                    }
                    if (header.key.toLowerCase().includes('link')) {
                      let link = getProperty(item, header.key, '')
                      if (typeof link === 'string' && !link.includes('http')) {
                        link = 'https://' + link
                      }
                      return (
                        <td key={header.name}>
                          <a href={link} target='_blank'>
                            {getProperty(item, header.key, '-')}
                          </a>
                        </td>
                      )
                    }
                    return (
                      <td key={header.name}>
                        {getProperty(item, header.key, '-')}
                      </td>
                    )
                  })}
                  {!!actions.length && (
                    <td>
                      <Dropdown
                        key={`Dropdown_${idx}`}
                        optionsElement={
                          <TableOptions data={item} actions={actions} />
                        }
                      >
                        <BiDotsVertical />
                      </Dropdown>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pagination && (
          <div className={styles['adminTable__pagination']}>
            <Pagination
              forcePage={pagination.page - 1}
              breakLabel='...'
              nextLabel='>'
              onPageChange={(page) => pagination.setPage(page.selected + 1)}
              pageRangeDisplayed={5}
              pageCount={pagination.totalPage}
              previousLabel='<'
              renderOnZeroPageCount={null}
            />
          </div>
        )}
      </QueryState>
    </>
  )
}

function TableOptions({ data, actions = [] }) {
  const element = actions
    .map(({ wrapper: Wrapper, show, wrapperProps, ...ac }) =>
      show ? (
        conditionMatched(data, show) ? (
          <Fragment key={ac.name}>
            {Wrapper ? (
              <Wrapper data={data} {...wrapperProps}>
                <span>{ac.name}</span>
              </Wrapper>
            ) : (
              <span
                key={ac.name}
                onClick={(e) => {
                  e.stopPropagation()
                  ac.onClick?.(data)
                }}
              >
                {ac.name}
              </span>
            )}
          </Fragment>
        ) : null
      ) : Wrapper ? (
        <Wrapper key={ac.name} data={data} {...wrapperProps}>
          <span>{ac.name}</span>
        </Wrapper>
      ) : (
        <span
          key={ac.name}
          onClick={(e) => {
            e.stopPropagation()
            ac.onClick?.(data)
          }}
        >
          {ac.name}
        </span>
      )
    )
    .filter(Boolean)

  return !!element.length ? (
    <div className={styles['adminTable__options']}>{element}</div>
  ) : null
}
