"use client"
import { useFilterStore } from "@/components/store/useFilterStore"

const Manage = ({ category, count }) => {
   const { setOpen } = useFilterStore()
   return (
      <>
         <div className='w-full flex lg:flex-row flex-col gap-[15px] lg:items-center lg:justify-between'>
            <h2 className='text-[20px] font-semibold text-[#141615] leading-[130%] xl:text-[32px] laptop:text-[36px]'>
               {category?.name}
            </h2>

            <div className='flex gap-[15px] items-center'>
               <div onClick={() => setOpen((prev) => !prev)} className='h-[50px] flex items-center justify-between w-full px-[18px] xl:hidden gap-2.5 bg-[#f5f5f5] rounded-[10px]'>
                  <p className='text-[14px] text-[#71829A] leading-[100%]'>Фильтр</p>
                  <svg width={20} height={20} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                     <path d="M5.5 8L10.7 12L15.5 8" stroke="#71829A" strokeWidth={2} strokeLinecap="round" />
                  </svg>
               </div>
               {/* <div className='h-[42px] xl:h-[58px] w-fit px-[18px] flex items-center gap-[10px] bg-white-gray rounded-[10px]'>
                  <p className='text-[13px] text-black leading-[100%]'>Сначала популярные</p>
                  <div>
                     <svg width={10} height={8} viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 7.5L-1.29539e-06 0.5L10 0.500001L5 7.5Z" fill="#121212" />
                     </svg>
                  </div>
               </div> */}
            </div>
         </div>
      </>
   )
}

export default Manage