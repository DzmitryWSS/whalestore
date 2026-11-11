'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { toast } from 'sonner'

const handleQueryError = (error) => {
	if ((error).response?.data?.message) {
		return toast.error((error).response.data.message)
	}
	return toast.error("Something went wrong")
}

const queryClient = new QueryClient({
	defaultOptions: {
		mutations: { onError: handleQueryError },
	},
})

const QueryProvider = ({ children }) => {
	return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

export default QueryProvider