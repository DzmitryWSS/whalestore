"use client"
import { useEffect, useState } from 'react'
import { axiosClient } from '@/http/axios'

// Visible sections with their tabs for client components (menu, sidebar, filters). One request per page load; null until it arrives.
let cache = null
let pending = null

export default function useSections() {
  const [tree, setTree] = useState(cache)
  useEffect(() => {
    if (cache) return // already in the initial state
    let on = true
    pending = pending || axiosClient.get('/sections/public').then(r => (cache = Array.isArray(r.data) ? r.data : null)).catch(() => null)
    pending.then(v => { pending = null; if (on && v) setTree(v) })
    return () => { on = false }
  }, [])
  return tree
}
