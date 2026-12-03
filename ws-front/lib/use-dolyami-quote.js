"use client"
// The «Долями» price comes from the server (POST /lead/dolyami-quote): the markup depends on the product category,
// and the percentages are not sent to the site. Returns { total, error, refresh }; total is null while loading / on error.
import { useEffect, useState } from 'react'
import { axiosClient } from '@/http/axios'

/** a cart / checkout line reduced to what the server needs */
export function dolyamiQuoteLine({ product, selectedVariant, selectedSimtype, count }) {
  return {
    count,
    product: { id: product?.id },
    selectedVariant: { id: selectedVariant?.id },
    selectedSimtype: selectedSimtype?.id != null ? { id: selectedSimtype.id } : undefined,
  }
}

/** @param priceVersion anything that changes when the cash prices change (asks again) */
export default function useDolyamiQuote(products, enabled, priceVersion) {
  const body = enabled && products.length ? JSON.stringify({ products }) : null
  const key = body ? JSON.stringify([body, priceVersion]) : null
  const [result, setResult] = useState(null)

  const load = async (signal) => {
    try {
      const { data } = await axiosClient.post('/lead/dolyami-quote', JSON.parse(body), { signal })
      if (!Number.isFinite(data?.total) || data.total <= 0) throw new Error('bad quote')
      if (!signal?.aborted) setResult({ key, total: data.total })
      return data.total
    } catch {
      if (!signal?.aborted) setResult({ key, error: true })
      return null
    }
  }

  useEffect(() => {
    if (!key) return
    const ctrl = new AbortController()
    load(ctrl.signal)
    return () => ctrl.abort()
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  const active = result?.key === key ? result : null
  return { total: active?.total ?? null, error: active?.error ?? false, refresh: () => (key ? load() : Promise.resolve(null)) }
}
