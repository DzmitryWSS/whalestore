"use client"
import { useMemo } from 'react'
import useSiteSetting from '@/lib/use-site-setting'
import { mergeSvc, mergeDlv } from '@/lib/site-services'

// the services / delivery ways of the site: the admin's lists (public settings), or the built-in ones until they are saved
export const useSvcList = () => { const s = useSiteSetting('svc', null); return useMemo(() => mergeSvc(s), [s]) }
export const useDlvMap = () => { const s = useSiteSetting('delivery', null); return useMemo(() => mergeDlv(s), [s]) }
