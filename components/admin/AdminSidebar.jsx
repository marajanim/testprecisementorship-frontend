import { useRouter } from 'next/dist/client/router'
import Link from 'next/link'

export const ADMIN_SIDEBAR = {
	courses: {
		name: 'Courses',
		path: '/admin/courses',
	},
	addons: {
		name: 'Add-ons',
		path: '/admin/addons',
	},
	exams: {
		name: 'Exams',
		path: '/admin/exams',
	},
	orders: {
		name: 'Orders',
		path: '/admin/orders',
	},
	students: {
		name: 'Students',
		path: '/admin/students',
	},
	site: {
		name: 'Site',
		path: '/admin/site',
	},
	promotion: {
		name: 'Promotion',
		path: '/admin/promotion',
	},
	paymentReqs: {
		name: 'Payment Requests',
		path: '/admin/payment-requests',
	},
	affiliateEarning: {
		name: 'Affiliate Earning',
		path: '/admin/affiliate-earning',
	},
	affiliateBalance: {
		name: 'Affiliate Balance',
		path: '/admin/affiliate-balance',
	},
}

export default function AdminSidebar() {
	const { pathname } = useRouter()

	return (
		<div className='adminSidebar'>
			{Object.values(ADMIN_SIDEBAR).map((item) => (
				<Link href={item.path} key={item.name}>
					<a
						className={`adminSidebar__item ${
							String(item.path) === String(pathname) ||
							(item.path === '/admin/exams' && pathname.startsWith('/admin/exams')) ? 'active' : ''
						}`}
					>
						{item.name}
					</a>
				</Link>
			))}
		</div>
	)
}
