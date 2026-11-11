"use client"
import Cookies from 'js-cookie'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { $axiosAdmin } from '@/http/axios'
import { useAdminUi } from '@/components/store/use-admin-ui'

// Admin area: only for signed-in staff (/admin-login). Loads who I am and which sections I may open.
const AdminProvider = ({ children }) => {
    const [ready, setReady] = useState(false)
    const router = useRouter()
    const setMe = useAdminUi(s => s.setMe)

    useEffect(() => {
        const token = Cookies.get('a-token')
        if (!token || token === 'undefined') { router.push('/admin-login'); return }
        $axiosAdmin.get('/staff/me')
            .then(r => { setMe(r.data); setReady(true) })
            .catch(() => { Cookies.remove('a-token'); router.push('/admin-login') })
    }, [])

    return <>{ready ? children : null}</>
}

export default AdminProvider
