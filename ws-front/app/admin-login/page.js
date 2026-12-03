"use client"
import './login.css'
import { useRef, useState } from "react"
import Cookies from 'js-cookie'
import { useRouter } from 'next/navigation'
import { Circle } from 'lucide-react'
import { toast } from 'sonner'
import { $axiosAdmin } from '@/http/axios'

const Login = () => {
    const ref = useRef(null)
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const submitHandler = async (e) => {
        e.preventDefault()

        // Form input qiymatlarini olish
        const username = e.target.username.value
        const password = e.target.password.value

        const data1 = { username, password } // Obyekt shaklida qiymatlar

        try {
            setLoading(true)
            const { data } = await $axiosAdmin.post(`/auth/login-admin`, data1)
            Cookies.set('a-token', data.access_token, { expires: 3650 })
            if (data?.access_token) {
                router.push('/admin')
            }
            setLoading(false)
        } catch (error) {
            setLoading(false)
            toast.error(error?.response?.data?.message || "Error")
        }
    }

    return (
        <div className='flex w-full h-screen bg-[#0b0303] items-center justify-center'>
            <div className="form-container">
                <form onSubmit={submitHandler} ref={ref} className="form">
                    <div className="form-group">
                        <label>Имя администратора</label>
                        <input required name="username" type="text" />
                    </div>
                    <div className="form-group">
                        <label htmlFor="textarea">Пароль</label>
                        <input required type='password' name="password" />
                    </div>
                    <button type="submit" className="form-submit-btn">
                        {loading ? (
                            <div className="flex items-center justify-center">
                                <Circle className="animate-spin text-black" />
                            </div>
                        ) : "Войти"}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default Login
