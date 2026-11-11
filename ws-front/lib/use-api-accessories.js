"use client"
import { useEffect, useState } from 'react'
import { axiosClient } from '@/http/axios'

// real "Аксессуары" + "Наушники" products, loaded once per page view and shared
let cache = null
let pending = null
const load = () => {
  if (cache) return Promise.resolve(cache)
  if (!pending) {
    const get = (slug, tag) => axiosClient.get(`/product/category/slug/${slug}/1/1000`)
      .then(r => (r.data?.data || []).map(p => (tag ? { ...p, _sub: tag } : p)))
      .catch(() => [])
    pending = Promise.all([get('aksessuary'), get('naushniki', 'audio')]).then(([a, h]) => (cache = [...a, ...h]))
  }
  return pending
}

// enabled=false: nothing is requested (the upsell sheet is mounted on every page but only needs the data once it is opened)
export default function useApiAccessories(enabled = true) {
  const [list, setList] = useState(cache || [])
  useEffect(() => { if (!enabled) return; let on = true; load().then(l => on && setList(l)); return () => { on = false } }, [enabled])
  return list
}
