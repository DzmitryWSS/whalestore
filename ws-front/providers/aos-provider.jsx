'use client'

import { useEffect } from 'react'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { Toaster } from 'sonner'

export default function AOSProvider({ children }) {
  useEffect(() => {
    AOS.init({
      duration: 2000,
      once: false,
    })
  }, [])

  return (
    <>
      <main>
        {children}
      </main>
      <Toaster
        position="top-right"
        richColors
        expand
        theme="light"
        toastOptions={{
          classNames: {
            toast: "rounded-none shadow-2xl border border-gray-200 p-4 flex items-center gap-4 bg-white",
            title: "text-base font-bold text-gray-900", // aniqlik va zamonaviy
            description: "text-sm text-gray-600 opacity-95", // yumshoq va o‘qilishi oson
            actionButton: "bg-blue-600 text-white px-4 py-2 text-sm hover:bg-blue-700 transition-all duration-200", // yumaloq va smooth hover
            cancelButton: "bg-gray-200 text-gray-800 px-4 py-2 text-sm hover:bg-gray-300 transition-all duration-200", // fashion style
          },
        }}
      />
    </>
  )
}
