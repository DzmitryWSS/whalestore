"use client"
import { usePathname } from "next/navigation"

export const useIsPath = () => {
    const pathname = usePathname()

    const isPath = (path) => {
        if (!pathname) return false
        return pathname === path || pathname.startsWith(path)
    }

    return { pathname, isPath }
}
