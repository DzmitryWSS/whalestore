"use client"
import {
   Sheet,
   SheetContent,
   SheetTitle
} from "@/components/ui/sheet"
import { useFilterStore } from "../store/useFilterStore"
import Filter from "@/app/(root)/catalog/[slug]/_components/filter"

const FilterModal = ({ manage, slug, onFilter, onReset, setData, setIsLoading }) => {
   const { open, setOpen } = useFilterStore()
   return (
      <Sheet open={open} onOpenChange={setOpen}>
         <SheetTitle className={'hidden'}>Фильтры</SheetTitle>
         <SheetContent
            side="left"
            className="overflow-y-auto p-5 pt-10 w-[400px] sm:w-[400px] xs:w-full max-sm:w-full bg-[#F5F5F5]"
         >
            <div className="w-full flex items-center justify-between pb-4 border-b border-b-[#D9D9D9] mb-[11px]">
               <p className="text-[22px] leading-[100%] font-medium text-black">Фильтры</p>
               <div onClick={() => setOpen(false)} className="cursor-pointer">
                  <svg width={10} height={10} viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                     <path d="M8.99998 8.99998L5.00001 5.00001M5.00001 5.00001L1 1M5.00001 5.00001L9.00002 1M5.00001 5.00001L1 9.00002" stroke="black" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
               </div>
            </div>
            <Filter setIsLoading={setIsLoading} manage={manage} slug={slug} onFilter={onFilter} onReset={onReset} setData={setData} setOpenModal={setOpen} />
         </SheetContent>
      </Sheet>
   )
}

export default FilterModal