"use client"
import { styles, toggleFunction, toggleFunction2 } from "@/components/helpers/helpers"
import { useBt } from "@/components/store/bt"
import { useBrandStrore } from "@/components/store/use-brand"
import { useModelStrore } from "@/components/store/use-model"
import { useFilterStore } from "@/components/store/useFilterStore"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { axiosClient } from "@/http/axios"
import { useCallback, useEffect, useState, useRef, useMemo } from "react"

const MIN = 0
const MAX = 200000

const Filter = ({ slug, onFilter, onReset, setData, setOpenModal, setIsLoading }) => {
   const { id: brandId, setId: setBrandId } = useBrandStrore()
   const { id: modelId, setId: setModelId } = useModelStrore()
   const { open, setOpen } = useFilterStore()
   const [manage, setManage] = useState(null)
   const isFilteringRef = useRef(false) // ✅ cheksiz aylanishni oldini olish
   const prevFiltersRef = useRef()

   // State'lar
   const [categories, setCategories] = useState(manage?.category || [])
   const [brands, setBrands] = useState(manage?.brand || [])
   const [conditions, setConditions] = useState(manage?.condition || [])
   const [colors, setColors] = useState(manage?.color || [])
   const [models, setModels] = useState(manage?.model || [])
   const [simTypes, setSimTypes] = useState(manage?.simType || []);

   const [minPrice, setMinPrice] = useState(0)
   const [maxPrice, setMaxPrice] = useState(170000)
   const [inStock, setInStock] = useState(false)
   const [isAll, setIsAll] = useState(false)
   const { isBt, setIsBt } = useBt()

   const getManageData = async () => {
      try {
         const { data: manage } = await axiosClient.get(`/filtr/filter-data/${slug}?modelId=${modelId}&brandId=${brandId}`)
         setManage(manage)

      } catch (error) {
         console.log(error)
      }
   }

   useEffect(() => {
      getManageData()
   }, [slug, modelId, brandId])

   // ✅ IDs state - initial qiymatlari
   const ids = useMemo(() => {
      if (isAll) return { isAll: true }  // ✅ isAll true bo'lsa

      const activeCategory = categories?.find(c => c.isActive)

      return {
         slug,
         brands: brands.filter(b => b.isActive).map(b => b.id),
         conditions: conditions.filter(c => c.isActive).map(c => c.id),
         models: models.filter(m => m.isActive).map(m => m.id),
         colors: colors.filter(c => c.isActive).map(c => c.id),
         simTypes: simTypes.filter(s => s.isActive).map(s => s.id),
         categoryId: activeCategory?.id || 0,
         isBt: isBt,
         isAll: false,
      }
   }, [slug, brands, conditions, models, colors, simTypes, categories, isAll, isBt])


   // ✅ useRef yordamida infinite loop'ni oldini olish

   const [isOpen, setIsOpen] = useState({
      brands: true,
      price: true,
      models: false,
      simTypes: false
   })


   // ✅ TO'G'RILANGAN: brandId o'zgarganda
   useEffect(() => {
      if (!brandId || brandId === 0) return;

      const timer = setTimeout(() => {
         const currentBrand = brands.find((b) => b.id === brandId);
         if (currentBrand && !currentBrand.isActive) {
            toggItems("brands", brandId);
         }
      }, 500); // ⏱ 300ms — xohlasang 200/400 qilib o‘zgartir

      return () => clearTimeout(timer); // ✅ brandId o‘zgarsa eski timeout bekor bo‘ladi
   }, [brandId, brands]);




   // ✅ filterFunc ni to'g'rilangan versiya
   const filterFunc = useCallback(async () => {
      // Cheksiz aylanishni oldini olish
      if (isFilteringRef.current) return

      try {
         isFilteringRef.current = true
         setIsLoading?.(true)

         const payload = {
            isAll: isAll,
            isBt: isBt,
         }

         if (!isAll) {
            const activeCategory = categories?.find(c => c.isActive)

            payload.slug = slug
            payload.brands = brands.filter(b => b.isActive).map(b => b.id)
            payload.conditions = conditions.filter(c => c.isActive).map(c => c.id)
            payload.models = models.filter(m => m.isActive).map(m => m.id)
            payload.colors = colors.filter(c => c.isActive).map(c => c.id)
            payload.simTypes = simTypes.filter(s => s.isActive).map(s => s.id)
            payload.categoryId = activeCategory?.id || 0
            payload.minPrice = minPrice
            payload.maxPrice = maxPrice
            payload.inStock = inStock
         }

         // Oldingi filter bilan solishtirish (agar bir xil bo'lsa - qaytish)
         const currentFilterKey = JSON.stringify(payload)
         if (prevFiltersRef.current === currentFilterKey) {
            isFilteringRef.current = false
            setIsLoading?.(false)
            return
         }
         prevFiltersRef.current = currentFilterKey

         const { data } = await axiosClient.post("/filtr", payload)
         onFilter({ data })
      } catch (e) {
         console.error(e)
      } finally {
         isFilteringRef.current = false
         setIsLoading?.(false)
      }
   }, [isAll, isBt, slug, brands, conditions, models, colors, simTypes, categories, minPrice, maxPrice, inStock, onFilter, setIsLoading])

   // ✅ useEffect ni to'g'rilash - faqat filterFunc o'zgarganda ishlasin
   useEffect(() => {
      const timer = setTimeout(() => {
         filterFunc()
      }, 500)

      return () => clearTimeout(timer)
   }, [filterFunc]) // ✅ faqat filterFunc o'zgarganda



   // ✅ TO'G'RILANGAN: Reset qilish
   const resetFunc = useCallback(() => {
      setIsLoading?.(true)
      setIsAll(false)
      setBrands(manage?.brand?.map(b => ({ ...b, isActive: false })) || [])
      setConditions(manage?.condition?.map(c => ({ ...c, isActive: false })) || [])
      setColors(manage?.color?.map(c => ({ ...c, isActive: false })) || [])
      setModels(manage?.model?.map(m => ({ ...m, isActive: false })) || [])
      setSimTypes(manage?.simType?.map(s => ({ ...s, isActive: false })) || [])
      setMinPrice(5600)
      setMaxPrice(170000)
      setInStock(false)

      onReset();

      setTimeout(() => setIsLoading?.(false), 300) // ✅ Reset tugadi

      if (typeof window !== 'undefined') {
         window.scrollTo(0, 0)
      }
   }, [manage, slug, onReset]);

   // ✅ TO'G'RILANGAN: Manage o'zgarganda reset
   useEffect(() => {
      if (manage) {
         setCategories(manage?.category || [])
         setBrands(manage?.brand || [])
         setConditions(manage?.condition || [])
         setColors(manage?.color || [])
         setModels(manage?.model || [])
         setSimTypes(manage?.simType || [])
      }
   }, [manage])


   // Toggle funksiyalari
   const toggleSection = (section) => {
      setIsOpen(prev => ({
         ...prev,
         [section]: !prev[section]
      }))
   }


   // ✅ TO'G'RILANGAN: simTypes uchun alohida toggle function
   const toggItems = (model, id) => {
      setIsAll(false)
      switch (model) {
         case "categories":

            toggleFunction(setCategories, id)
            let slug = categories.find(item => item.id === id)?.slug

            break
         case "brands":
            toggleFunction(setBrands, id)
            break
         case "conditions":
            toggleFunction2(setConditions, id)
            break
         case "colors":
            toggleFunction2(setColors, id)
            break
         case "models":
            toggleFunction2(setModels, id)
            break
         case "simTypes":
            setSimTypes(prev =>
               prev.map(item =>
                  item.id === id
                     ? { ...item, isActive: !item.isActive }
                     : item
               )
            )
            break
         default:
            break
      }
      setTimeout(() => {
         setOpenModal(false)
      }, 500)
   }

   // Input handlerlar
   const handleMinInput = (e) => {
      const value = parseInt(e.target.value.replace(/\D/g, ""), 10)
      if (!isNaN(value) && value <= maxPrice && value >= MIN) {
         setMinPrice(value)
      }
   }

   const handleMaxInput = (e) => {
      const value = parseInt(e.target.value.replace(/\D/g, ""), 10)
      if (!isNaN(value) && value >= minPrice && value <= MAX) {
         setMaxPrice(value)
      }
   }

   // ✅ modelId o'zgarganda (setTimeout bilan)
   useEffect(() => {
      if (!modelId || modelId === 0) return;

      const timer = setTimeout(() => {
         const currentModel = models.find(m => m.id === modelId);

         if (!currentModel?.isActive) {
            toggItems("models", modelId);
         }
      }, 0); // xohlasang 100–300 ms qilsa ham bo‘ladi

      return () => clearTimeout(timer);
   }, [modelId, models]);

   // Filter komponentida
   const handleIsAllChange = () => {
      const value = !isAll
      setIsAll(value)

      if (value) {
         setIsBt(false)  // ✅ "Все товары" tanlansa, B/U ni o'chiramiz
      }
      setOpen(false)
   }

   const handleIsBtChange = () => {
      const value = !isBt
      setIsBt(value)

      if (value) {
         setIsAll(false)  // ✅ B/U tanlansa, "Все товары" ni o'chiramiz
      }
      setOpen(false)
   }


   return (
      <div className="w-full flex flex-col p-[15px] xl:p-5 gap-[15px] bg-white border border-[#F5F5F5] rounded-[10px]">

         <div className="w-full flex flex-col gap-1 mb-3">
            {/* Все товары */}
            <div
               onClick={() => {
                  const value = !isAll
                  setIsAll(value)
                  if (value) {
                     onReset()
                  }
                  setOpen(false)
               }}
               className={`w-full rounded-lg cursor-pointer flex items-center gap-3 p-3 transition-all duration-200 ${isAll ? 'bg-blue-50' : 'hover:bg-gray-50'
                  }`}
            >
               <Checkbox
                  checked={isAll}
                  className="w-5 h-5 border-gray-400 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
               />
               <span className={`text-sm font-medium ${isAll ? 'text-blue-600' : 'text-gray-700'}`}>
                  Все товары
               </span>
            </div>

            {/* B/U texnikalar */}
            <div
               onClick={() => {
                  const value = !isBt
                  setIsBt(value)
                  if (value) {
                     setIsAll(false)
                  }
                  setOpen(false)
               }}
               className={`w-full rounded-lg cursor-pointer flex items-center gap-3 p-3 transition-all duration-200 ${isBt ? 'bg-blue-50' : 'hover:bg-gray-50'
                  }`}
            >
               <Checkbox
                  checked={isBt}
                  className="w-5 h-5 border-gray-400 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
               />
               <span className={`text-sm font-medium ${isBt ? 'text-blue-600' : 'text-gray-700'}`}>
                  Б/У товары
               </span>
            </div>
         </div>


         {/* Бренды */}
         <>
            <div
               onClick={() => toggleSection("brands")}
               className={`w-full cursor-pointer flex items-center justify-between ${!isOpen?.brands ? "mb-2.5" : ""}`}
            >
               <p className="text-[14px] leading-[100%] font-semibold text-[#141615]">Бренды</p>
               <svg className={`transition-transform duration-200 ${!isOpen?.brands ? "rotate-180" : ""}`} width={24} height={24} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 15L12.5 9L18.5 15" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
               </svg>
            </div>
            {isOpen.brands && (
               <div className="w-full flex flex-col">
                  {brands?.map(c => (
                     <div
                        key={c?.id}
                        onClick={() => {
                           toggItems("brands", c?.id)
                           setBrandId(c?.id)
                           setModelId(null)
                           setOpenModal(false)
                        }}
                        className={`w-full h-[41px] rounded-[10px] px-[15px] cursor-pointer flex items-center gap-2.5 transition-colors ${styles.active} ${c?.isActive ? "bg-[#F5F5F5]" : ""}`}
                     >
                        <p className={`text-[14px] ${c?.isActive ? "text-[#141615]" : "text-[#71829A]"}`}>{c?.name}</p>
                        {/* {c?.count > 0 && (
                           <p className={`text-[14px] ${c?.isActive ? "text-[#141615]" : "text-[#71829A]"}`}>{c?.count}</p>
                        )} */}
                     </div>
                  ))}
               </div>
            )}
         </>

         <Separator className={"bg-[#71829A]/50 h-px"} />

         {/* Цена */}
         <>
            <div
               onClick={() => toggleSection("price")}
               className={`w-full cursor-pointer flex items-center justify-between ${!isOpen?.price ? "my-2.5" : "mt-2.5"}`}
            >
               <p className="text-[14px] leading-[100%] font-semibold text-[#141615]">Цена</p>
               <svg className={`transition-transform duration-200 ${!isOpen?.price ? "rotate-180" : ""}`} width={24} height={24} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 15L12.5 9L18.5 15" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
               </svg>
            </div>

            {isOpen.price && (
               <>
                  {/* Inputs */}
                  <div className="w-full flex gap-2.5">
                     <div className="flex flex-col w-full">
                        <input
                           type="text"
                           value={minPrice.toLocaleString("ru-RU")}
                           onChange={handleMinInput}
                           className="w-full h-[59px] rounded-[10px] bg-[#F5F5F5] px-[15px] text-[14px] font-medium text-[#121212] outline-none focus:ring-2 focus:ring-[#121212] focus:border-transparent"
                        />
                     </div>
                     <div className="flex flex-col w-full">
                        <input
                           type="text"
                           value={maxPrice.toLocaleString("ru-RU")}
                           onChange={handleMaxInput}
                           className="w-full h-[59px] rounded-[10px] bg-[#F5F5F5] px-[15px] text-[14px] font-medium text-[#121212] outline-none focus:ring-2 focus:ring-[#121212] focus:border-transparent"
                        />
                     </div>
                  </div>
               </>
            )}
         </>

         <Separator className={"bg-[#71829A]/50 h-px"} />

         {/* Модель телефона */}
         <>
            <div
               onClick={() => toggleSection("models")}
               className={`w-full cursor-pointer flex items-center justify-between ${!isOpen?.models ? "my-2.5" : "mt-2.5"}`}
            >
               <p className="text-[14px] leading-[100%] font-semibold text-[#141615]">Модель</p>
               <svg className={`transition-transform duration-200 ${!isOpen?.models ? "rotate-180" : ""}`} width={24} height={24} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 15L12.5 9L18.5 15" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
               </svg>
            </div>

            {isOpen.models && (
               <div className="w-full flex flex-col">
                  {models?.map((c) => (
                     <div
                        key={c?.id}
                        onClick={() => {
                           toggItems("models", c?.id)
                           setBrandId(null)
                        }}
                        className="w-full h-[41px] rounded-[10px] px-[15px] cursor-pointer flex items-center gap-[15px] hover:bg-[#F5F5F5] transition-colors"
                     >
                        <Checkbox
                           id={`mod${c?.id}`}
                           checked={c?.isActive}

                           className="w-6 h-6 border-[#71829A] data-[state=checked]:bg-white data-[state=checked]:border-[#71829A]"
                        />
                        <label className="text-[14px] cursor-pointer select-none text-[#121212]">
                           {c?.name}
                           {c?.count > 0 && ` (${c?.count})`}
                        </label>
                     </div>
                  ))}
               </div>
            )}
         </>


         {/* SIM Type */}
         {(slug === "smartfony" || slug === "planshety") && (
            <>
               <Separator className={"bg-[#71829A]/50 h-px"} />
               <div
                  onClick={() => toggleSection("simTypes")}
                  className={`w-full cursor-pointer flex items-center justify-between ${!isOpen?.simTypes ? "my-2.5" : "mt-2.5"}`}
               >
                  <p className="text-[14px] leading-[100%] font-semibold text-[#141615]">Тип SIM</p>
                  <svg className={`transition-transform duration-200 ${!isOpen?.simTypes ? "rotate-180" : ""}`} width={24} height={24} viewBox="0 0 24 24" fill="none">
                     <path d="M6 15L12.5 9L18.5 15" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                  </svg>
               </div>

               {isOpen.simTypes && (
                  <div className="w-full flex flex-col">
                     {simTypes?.map((c) => (
                        <div
                           key={c?.id || `null-sim-${c?.name}`}
                           onClick={() => {
                              toggItems("simTypes", c?.id)
                           }}
                           className="w-full h-[41px] rounded-[10px] px-[15px] cursor-pointer flex items-center gap-[15px] hover:bg-[#F5F5F5] transition-colors"
                        >
                           <Checkbox
                              id={`sim${c?.id || c?.name}`}
                              checked={c?.isActive || false}
                              className="w-6 h-6 border-[#71829A] data-[state=checked]:bg-white data-[state=checked]:border-[#71829A]"
                           />
                           <label className="text-[14px] cursor-pointer select-none text-[#121212]">
                              {c?.name}
                           </label>
                        </div>
                     ))}
                  </div>
               )}
            </>
         )}


         <Separator className={"bg-[#71829A]/50 h-px"} />

         {/* Action buttons */}
         <div className="w-full grid grid-cols-2 gap-1.5 mt-2.5">
            <button
               onClick={() => {
                  resetFunc()
                  setOpenModal(false)
               }}
               className={`${styles.active} rounded-[15px] flex items-center justify-center text-[14px] leading-[100%] text-[#71829A] h-16 bg-[#F5F5F5] transition-colors hover:bg-gray-200 active:scale-95`}
            >
               Сбросить
            </button>
            <button
               onClick={() => {
                  filterFunc()
                  setOpenModal(false)
               }}
               className={`${styles.active} rounded-[15px] flex items-center justify-center text-[14px] leading-[100%] text-white h-16 bg-[#106FFF] transition-colors active:scale-95`}
            >
               Применить
            </button>
         </div>
      </div>
   )
}

export default Filter