// hooks/useInView.js
'use client'

import { useEffect, useRef, useState } from 'react'

export function useInView(options = {}) {
  const [isInView, setIsInView] = useState(false)
  const ref = useRef(null)
  
  const defaultOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1,
    triggerOnce: false,
    ...options
  }

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry.isIntersecting)
      
      if (entry.isIntersecting && defaultOptions.triggerOnce) {
        observer.unobserve(ref.current)
      }
    }, {
      root: defaultOptions.root,
      rootMargin: defaultOptions.rootMargin,
      threshold: defaultOptions.threshold
    })

    const currentRef = ref.current
    
    if (currentRef) {
      observer.observe(currentRef)
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef)
      }
    }
  }, [ref, defaultOptions.root, defaultOptions.rootMargin, defaultOptions.threshold, defaultOptions.triggerOnce])

  return [ref, isInView]
}