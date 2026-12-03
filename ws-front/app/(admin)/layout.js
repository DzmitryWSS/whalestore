import React from "react"
import AdminProvider from "@/providers/auth-provider"
import Sidebar from "@/components/shared/sidebar"
import AdminNavbar from "@/components/shared/admin-navbar"
import "./admin.css"
import "./admin-legacy.css"
import { Toaster } from "sonner"

export const metadata = {
  title: 'Панель администратора',
  description: 'Панель администратора',
  robots: { index: false, follow: false }, // the admin is not for search engines
}

const AdminLayout = ({ children }) => {
  return (
    <AdminProvider>
      <div className="app">
        <Sidebar />
        <div className="main">
          <AdminNavbar />
          <main className="page" id="page">
            {children}
          </main>
          <Toaster position="bottom-center" toastOptions={{ unstyled: true, classNames: { toast: "adm-toast" } }} />
        </div>
      </div>
    </AdminProvider>
  )
}

export default AdminLayout
