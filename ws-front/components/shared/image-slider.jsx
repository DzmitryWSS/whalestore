"use client"
import { Swiper, SwiperSlide } from "swiper/react"
import { Pagination, Autoplay } from "swiper/modules"
import "swiper/css"
import "swiper/css/pagination"
import CustomImage from "../shared/image"
import { NEXT_PUBLIC_URL } from "@/http/axios"
import { useRef } from "react"

const ProductImageSwiper = ({ images }) => {
   const swiperRef = useRef(null)

   const handleMouseMove = (e) => {
      if (!swiperRef.current) return
      const container = e.currentTarget
      const { width, left } = container.getBoundingClientRect()
      const x = e.clientX - left
      const third = width / 3

      let index = 0
      if (x < third) index = 0
      else if (x < third * 2) index = 1
      else index = 2

      swiperRef.current.slideToLoop(index)
   }

   return (
      <div className="w-full mx-auto product-image-swiper">
         <Swiper
            modules={[Pagination]}
            spaceBetween={10}
            loop
            pagination={{
               clickable: true,
               renderBullet: (index, className) =>
                  `<span class="${className} image-bullet"></span>`,
            }}
            onSwiper={(swiper) => (swiperRef.current = swiper)}
            className="overflow-hidden relative"
         >
            <div onMouseMove={handleMouseMove} className="w-full h-full absolute top-0 left-0 z-10" />
            
            {images?.slice(0, 3)?.map((c, index) => (
               <SwiperSlide key={index}>
                  <div className="w-full h-[153px] xl:h-[286px] relative bg-white rounded-[10px]">
                     <CustomImage
                        image={`${NEXT_PUBLIC_URL}/${c?.path}`}
                        title="phone"
                        fill
                        className="w-full h-full object-contain rounded-[10px] pointer-events-none select-none py-4"
                     />
                  </div>
               </SwiperSlide>
            ))}
         </Swiper>

         <style jsx global>{`
            .product-image-swiper .swiper-pagination {
               position: absolute !important;
               bottom: 10px;
               display: flex;
               justify-content: center;
               gap: 5px;
               margin-bottom: 5px !important;
            }

            .product-image-swiper .image-bullet {
               width: 15px;
               height: 3px;
               border-radius: 2px;
               background: #71829a;
               transition: all 0.25s ease;
               cursor: pointer;
            }

            .product-image-swiper
               .image-bullet.swiper-pagination-bullet-active {
               background: #ff0b66;
               width: 18px;
            }

            @media (max-width: 768px) {
               .product-image-swiper .image-bullet {
                  width: 13.86px;
                  height: 2.31px;
               }
            }
         `}</style>
      </div>
   )
}

export default ProductImageSwiper
