import NextErrorComponent from 'next/error'

const MyError = ({ statusCode }) => <NextErrorComponent statusCode={statusCode} />

MyError.getInitialProps = NextErrorComponent.getInitialProps

export default MyError
