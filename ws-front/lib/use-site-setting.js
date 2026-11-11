"use client"
import { useEffect, useState } from 'react'
import { axiosClient } from '@/http/axios'

// Public site settings from ws-b (/settings/public/:key, edited in the admin). Falls back to the defaults until / unless the API answers.
const cache = {}
const pending = {}

export default function useSiteSetting(key, fallback) {
  const [value, setValue] = useState(cache[key] ?? fallback)
  useEffect(() => {
    if (cache[key] !== undefined) { setValue(cache[key]); return }
    let on = true
    pending[key] = pending[key] || axiosClient.get(`/settings/public/${key}`).then(r => (cache[key] = r.data || fallback)).catch(() => (cache[key] = fallback))
    pending[key].then(v => on && setValue(v))
    return () => { on = false }
  }, [key]) // eslint-disable-line
  return value
}

export const SO_DEFAULT = { days: '3–4 дня', prepay: 2000, on: true }
