'use client'
import { useState } from 'react'
import PList from './_components/p-list'
import FilterModal from '@/components/shared/filter-modal'
import Filter from './_components/filter'
import { useFilterStore } from '@/components/store/useFilterStore'
import { Loader2 } from 'lucide-react'
import { useMediaQuery } from 'usehooks-ts'

export default function ClientCatalog({ initialData, manage, slug }) {
   const [data, setData] = useState(initialData)
   const [resetKey, setResetKey] = useState(0)
   const { open, setOpen } = useFilterStore()
   const [isLoading, setIsLoading] = useState(false)
   const isDesktop = useMediaQuery('(min-width: 1280px)')

   const handleFilter = (filteredData) => {
      setData(filteredData)
      setIsLoading(false)
   }

   const handleReset = () => {
      setIsLoading(true) // ✅
      setData(initialData)  // PList initialData holatiga qaytadi
      setResetKey(prev => prev + 1) // Filterni reset qilamiz
      setTimeout(() => setIsLoading(false), 500) // ✅ Reset tugagach loader yopiladi
   }

   return (
      <div className="flex items-start gap-6">
         <div className="xl:block hidden w-full xl:max-w-[306px]">
            {isDesktop ? (
               <Filter setIsLoading={setIsLoading} manage={manage} slug={slug} onFilter={handleFilter} onReset={handleReset} setData={setData} setOpenModal={setOpen} />
            ) : (
               <FilterModal setIsLoading={setIsLoading} manage={manage} slug={slug} onFilter={handleFilter} onReset={handleReset} setData={setData} />
            )}
         </div>
         {isLoading ? (
            <div className="flex-1 flex items-center justify-center min-h-[400px]">
               <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-[#106FFF]" />
                  <p className="text-sm text-[#71829A]">Загрузка...</p>
               </div>
            </div>
         ) : (
            <PList data={data} />
         )}
      </div>
   )
}
