import axios from 'axios'
import Cookies from 'js-cookie'


export const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL
export const NEXT_PUBLIC_URL = process.env.NEXT_PUBLIC_URL

export const axiosClient = axios.create({
	baseURL: SERVER_URL,
	withCredentials: true, // 🍪 cookie yuborilishi uchun
	headers: { 'Content-Type': 'application/json' },
})

export const $axiosAdmin = axios.create({
	withCredentials: true,
	baseURL: `${SERVER_URL}`,
	headers: {
		'Content-Type': 'application/json',
	},
})

// 🔑 Response interceptor → 401 bo‘lsa refresh qilamiz
axiosClient.interceptors.response.use(
	(response) => response,
	async (error) => {
		const originalRequest = error.config

		// refresh endpoint o'zi 401 bo'lsa → qayta urunmaymiz
		if (originalRequest.url.includes('/auth/refresh')) {
			return Promise.reject(error)
		}

		if (error.response?.status === 401 && !originalRequest._retry) {
			originalRequest._retry = true
			try {
				// refresh orqali access tokenni yangilaymiz
				await axios.post(`${SERVER_URL}/auth/refresh`, {}, { withCredentials: true })

				// eski requestni qayta yuboramiz
				return axiosClient(originalRequest)
			} catch (refreshError) {
				console.error('Refresh token expired or invalid')
				if (typeof window === "undefined" || typeof document === "undefined") return;
				window.location.href = '/login'
				localStorage.clear()
			}
		}

		return Promise.reject(error)
	}
)

// ADMIN token interceptor
if (typeof window !== "undefined") {
	// token yo'q/bekor qilingan (hisob o'chirilgan) → qayta login
	$axiosAdmin.interceptors.response.use(
		(response) => response,
		(error) => {
			if (error.response?.status === 401 && !String(error.config?.url || '').includes('/auth/login-admin')) {
				Cookies.remove('a-token')
				if (!window.location.pathname.startsWith('/admin-login')) window.location.href = '/admin-login'
			}
			return Promise.reject(error)
		}
	)
	$axiosAdmin.interceptors.request.use((config) => {
		const token = Cookies.get('a-token')
		if (token) {
			config.headers['Authorization'] = `Bearer ${token}`
		}
		return config
	})
}
