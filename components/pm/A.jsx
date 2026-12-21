import Link from 'next/link'

// A link that stays inside the app for local paths and opens other sites normally.
const A = ({ href, children, ...rest }) => {
  if (typeof href === 'string' && href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link href={href}>
        <a {...rest}>{children}</a>
      </Link>
    )
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  )
}

export default A
