import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'

export default function AdminPage({ children }) {
	return (
		<>
			<Navbar />
			{children}
			<Footer />
		</>
	)
}
