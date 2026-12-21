import { createContext, useContext, useState } from 'react'

const ManageCourseContext = createContext()

export default function ManageCourseProvider({ children }) {
	const [clicked, setClicked] = useState(null)
	const [counter, setCounter] = useState(0)


	return (
		<ManageCourseContext.Provider
			value={{
				clicked,
				setClicked,
				counter,
				setCounter,
			}}
		>
			{children}
		</ManageCourseContext.Provider>
	)
}

export function useManageCourse() {
	const ctx = useContext(ManageCourseContext)
	if (!ctx) throw new Error()
	return ctx
}
