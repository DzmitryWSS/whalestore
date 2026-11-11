"use client"
import React, { useState, useEffect } from 'react';
import { useIntersectionObserver } from 'usehooks-ts';

export default function LazySection({ children, minHeight = "500px" }) {
    const { isIntersecting, ref } = useIntersectionObserver({
        threshold: 0.1,
        rootMargin: '400px',
    });
    
    const [hasIntersected, setHasIntersected] = useState(false);

    useEffect(() => {
        if (isIntersecting && !hasIntersected) {
            setHasIntersected(true);
        }
    }, [isIntersecting, hasIntersected]);

    return (
        <div ref={ref} style={{ minHeight: hasIntersected ? 'auto' : minHeight }} className="w-full">
            {hasIntersected ? children : null}
        </div>
    );
}
