'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';

// Global session cache for loaded image URLs to prevent re-blurring and flickering on sort/re-render
const loadedImagesCache = new Set();

const CustomImage = ({
   image,
   title = 'image',
   fill = false,
   priority = false,
   className = '',
   sizes,
   style = {},
   unoptimized: propUnoptimized,
}) => {
   const isAlreadyLoaded = typeof image === 'string' && loadedImagesCache.has(image);
   const [isLoading, setIsLoading] = useState(!priority && !isAlreadyLoaded);
   const [fallbackMode, setFallbackMode] = useState(null); // null | 'proxy' | 'unoptimized' | 'error'

   useEffect(() => {
      setFallbackMode(null);
      const cached = typeof image === 'string' && loadedImagesCache.has(image);
      setIsLoading(!priority && !cached);
   }, [image, priority]);

   const fallbackImage = '/images/image.webp';
   const isSvg = typeof image === 'string' && image.toLowerCase().endsWith('.svg');

   // Determine the active src and optimization mode
   let activeSrc = image;
   let isUnoptimized = propUnoptimized || isSvg;

   if (fallbackMode === 'error' || !image) {
      activeSrc = fallbackImage;
      isUnoptimized = true;
   } else if (fallbackMode === 'proxy') {
      activeSrc = `/api/image-optimize?url=${encodeURIComponent(image)}&w=600`;
      isUnoptimized = true; // Handled directly as optimized WebP from Sharp disk cache
   } else if (fallbackMode === 'unoptimized') {
      activeSrc = image;
      isUnoptimized = true;
   }

   const handleLoad = () => {
      setIsLoading(false);
      if (typeof image === 'string') {
         loadedImagesCache.add(image);
      }
   };

   const handleError = () => {
      if (!fallbackMode && image && !isSvg) {
         // Next.js optimizer timed out on large image (>7s). Route through our Sharp WebP cache!
         setFallbackMode('proxy');
      } else if (fallbackMode === 'proxy') {
         // Direct fetch fallback
         setFallbackMode('unoptimized');
      } else {
         // Placeholder fallback
         setIsLoading(false);
         setFallbackMode('error');
      }
   };

   return (
      <Image
         src={activeSrc}
         alt={title}
         fill={fill}
         sizes={
            sizes ||
            (fill
               ? '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
               : undefined)
         }
         unoptimized={isUnoptimized}
         className={`object-contain object-center ease-in-out ${
            isLoading && !priority
               ? 'scale-105 transition-transform duration-300 blur-sm grayscale'
               : 'scale-100 transition-transform duration-300 blur-0 grayscale-0'
         } ${className}`}
         style={{ ...style }}
         onLoad={handleLoad}
         onError={handleError}
         priority={priority}
         fetchPriority={priority ? 'high' : 'auto'}
      />
   );
};

export default CustomImage;

