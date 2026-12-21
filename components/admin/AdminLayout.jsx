import router from 'next/router'
import { useEffect } from 'react'
import { useAuth } from '@/providers/AuthProvider'
import AdminShell from '@/components/pm/admin/AdminShell'

// Every admin page: checks the admin session, then renders inside the
// redesigned admin frame. Old page content keeps its own styles (.pmx-keep)
// until that page is redesigned.
export default function AdminLayout({ children, redesigned = false }) {
	const auth = useAuth()

	useEffect(() => {
		if (!auth.isAdminLoading && !auth.admin?._id) {
			router.replace('/admin')
		}
	}, [auth])

	if (auth.isAdminLoading || !auth.admin?._id) return <p style={{ padding: '40px', fontFamily: 'Inter, sans-serif' }}>Loading...</p>

	return (
		<AdminShell admin={auth.admin}>
			{redesigned ? children : <div className='pmx-keep' style={{ minWidth: 0, overflowX: 'auto' }}>{children}</div>}
		</AdminShell>
	)
}
