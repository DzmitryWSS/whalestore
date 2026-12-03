"use client"
import { useEffect, useState } from 'react'
import { getStaticAcc } from './static-acc'

// ready-made accessories for client components (upsell sheet, bundle block): loaded once per page view and shared
let cache = null
let pending = null
const load = () => {
  if (cache) return Promise.resolve(cache)
  if (!pending) pending = getStaticAcc().then(l => { if (l.length) cache = l; else pending = null; return l })
  return pending
}

// enabled=false: nothing is requested (the upsell sheet is mounted on every page but only needs the data once it is opened)
export default function useStaticAcc(enabled = true) {
  const [list, setList] = useState(cache || [])
  useEffect(() => { if (!enabled) return; let on = true; load().then(l => on && setList(l)); return () => { on = false } }, [enabled])
  return list
}
