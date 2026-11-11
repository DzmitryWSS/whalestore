// components/LazyLoadComponent.jsx
'use client'

import React, { useEffect, useState } from 'react'
import { useInView } from '../hooks/useInView'

const LazyLoadComponent = ({ children, placeholderHeight = 'h-[400px]' }) => {
    const [ref, isInView] = useInView({
        triggerOnce: true,
        threshold: 0.05
    })

    const [shouldRender, setShouldRender] = useState(false)

    useEffect(() => {
        if (isInView) {
            setShouldRender(true)
        }
    }, [isInView])

    return (
        // <div ref={ref} className="w-full">
        //     {shouldRender ? children : <div className={`${placeholderHeight} bg-gray-100 animate-pulse rounded-lg`} />}
        // </div>
        <>
            {children}
        </>
    )
}

export default LazyLoadComponent