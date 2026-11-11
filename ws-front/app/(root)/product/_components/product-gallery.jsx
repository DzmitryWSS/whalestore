"use client"
import { useEffect, useState } from 'react'
import CustomImage from '@/components/shared/image'
import { NEXT_PUBLIC_URL } from '@/http/axios'

const ZOOM_ICON = (
   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4M11 8v6M8 11h6" />
   </svg>
)

const src = (img) => (img?.path?.startsWith('http') ? img.path : `${NEXT_PUBLIC_URL}/${(img?.path || '').replace(/^\//, '')}`)

// Gallery markup matches v2.html: .gal-w > .gal (main photo + zoom + caption) + .thumbs
export default function ProductGallery({ images = [], title = '', caption = '', label = '', isNew = false, art = null }) {
   const [idx, setIdx] = useState(0)
   const [open, setOpen] = useState(false)
   const [zoom, setZoom] = useState(false)

   useEffect(() => { setIdx(0) }, [images])

   useEffect(() => {
      if (!open) return
      const onKey = (e) => {
         if (e.key === 'Escape') setOpen(false)
         if (e.key === 'ArrowRight') setIdx((i) => Math.min(i + 1, images.length - 1))
         if (e.key === 'ArrowLeft') setIdx((i) => Math.max(i - 1, 0))
      }
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
   }, [open, images.length])

   const cur = images[idx]

   return (
      <div className="gal-w">
         <div className="gal">
            {label && (
               <span className="lbl" style={{ position: 'absolute', top: 20, left: 20, padding: '6px 14px', borderRadius: 999, background: isNew ? 'var(--accent)' : 'var(--ink)', color: '#fff', fontSize: 13, fontWeight: 600 }}>{label}</span>
            )}
            {cur && (
               <button type="button" className="zoom-b" onClick={() => { setZoom(false); setOpen(true) }} aria-label="Увеличить фото">{ZOOM_ICON}</button>
            )}
            <button type="button" className="gal-main" onClick={() => { setZoom(false); setOpen(true) }} aria-label="Открыть фото крупно" disabled={!cur}>
               {cur ? (
                  <span style={{ position: 'relative', width: '100%', height: '100%', display: 'block' }}>
                     <CustomImage
                        image={src(cur)}
                        title={title}
                        fill
                        priority
                        className="!object-contain !object-center p-2"
                        style={{ mixBlendMode: 'multiply' }}
                        sizes="(max-width: 900px) 100vw, 50vw"
                     />
                  </span>
               ) : (
                  art || <span style={{ color: 'var(--muted)' }}>Нет изображений</span>
               )}
            </button>
            {caption && <span className="gal-cap">{caption}</span>}
         </div>

         {images.length > 1 && (
            <div className="thumbs" role="group" aria-label="Фото товара">
               {images.map((img, i) => (
                  <button
                     key={img.id || i}
                     type="button"
                     className={`th${i === idx ? ' on' : ''}`}
                     onClick={() => setIdx(i)}
                     aria-pressed={i === idx}
                     aria-label={`Фото ${i + 1}`}
                  >
                     <img src={src(img)} alt="" style={{ mixBlendMode: 'multiply' }} />
                  </button>
               ))}
            </div>
         )}

         {open && cur && (
            <div className="lightbox" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
               <div className="lb-in" role="dialog" aria-label="Фото товара">
                  <button type="button" className="lb-x" onClick={() => setOpen(false)} aria-label="Закрыть">×</button>
                  <div className="lb-img" onClick={() => setZoom((z) => !z)} style={{ cursor: zoom ? 'zoom-out' : 'zoom-in' }}>
                     <img src={src(cur)} alt={title} style={{ transform: zoom ? 'scale(2)' : 'none', mixBlendMode: 'multiply' }} />
                  </div>
                  <span className="lb-cap">{caption || title} — нажмите, чтобы приблизить</span>
               </div>
            </div>
         )}
      </div>
   )
}
