"use client"
import { styles } from '@/components/helpers/helpers'
import Link from 'next/link'
import ImageGallery from '../_components/image-slider'
import { Separator } from '@/components/ui/separator'
import { useProductStore } from '@/components/store/use-product'
import { useCartStore } from '@/components/store/useCartStore'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Help from '@/app/(root)/_components/help'
import { Minus, Plus } from 'lucide-react'
import { toast } from 'sonner'
import Tabs from './tabs'

const Main = ({ data: item }) => {
   const { addProduct, removeProduct, findProductInCart } = useProductStore()
   const { products, toggleProduct: addProductToCart } = useCartStore();
   const [isLoading, setIsLoading] = useState(false);
   const [selectedColor, setSelectedColor] = useState(null)
   const [selectedMemory, setSelectedMemory] = useState(null)
   const [selectedSimTypes, setSelectedSimTypes] = useState([]) // ✅ Yangi: tanlangan simTypes
   const router = useRouter()
   const [open, setOpen] = useState(false)
   const [activeTab, setActiveTab] = useState("Описание")
   const [activeImages, setActiveImages] = useState([])

   const tabs = [
      "Описание",
      "Технические характеристики",
      "Оплата",
      "Доставка",
   ]

   // ✅ Product variantlaridan unique colorlar olish
   const colors = Array.from(
      new Map(
         item.variants
            ?.filter(v => v.color && v.colorId)
            .map(v => [v.color.id, v.color])
      ).values()
   ) || [];

   // ✅ Tanlangan color bo'yicha memory variantlarini olish
   const memoryVariants = item.variants?.filter(v =>
      v.colorId === selectedColor?.id
   ) || [];

   // ✅ Variantdagi barcha simType'larni olish
   const getAllSimTypesFromVariants = () => {
      const allSimTypes = new Map();

      memoryVariants.forEach(variant => {
         variant.simTypes?.forEach(st => {
            if (st.simType && !allSimTypes.has(st.simType.id)) {
               allSimTypes.set(st.simType.id, st.simType);
            }
         });
      });

      return Array.from(allSimTypes.values());
   };

   const availableSimTypes = getAllSimTypesFromVariants();

   // ✅ Tanlangan variant uchun mavjud simType'lar
   const getAvailableSimTypesForSelected = () => {
      if (!selectedMemory) return [];

      return selectedMemory.simTypes?.map(st => st.simType).filter(Boolean) || [];
   };

   // ✅ Tanlangan simType'lar mavjudligini tekshirish
   const checkSimTypeAvailability = (simTypeId) => {
      if (!selectedMemory) return false;

      return selectedMemory.simTypes?.some(st => st.simTypeId === simTypeId);
   };

   // ✅ SimType tanlash
   const toggleSimType = (simType) => {
      if (!checkSimTypeAvailability(simType.id)) {
         toast.error(`Этот вариант не поддерживает ${simType.name}`);
         return;
      }

      setSelectedSimTypes(prev => {
         const exists = prev.find(st => st.id === simType.id);
         if (exists) {
            return prev.filter(st => st.id !== simType.id);
         } else {
            return [...prev, simType];
         }
      });
   };

   // ✅ Images larni tanlangan rang bo'yicha o'zgartirish funksiyasi
   const getImagesForSelectedColor = () => {
      if (!item?.variants || item.variants.length === 0) {
         return [];
      }

      if (selectedColor?.id) {
         const selectedVariant = item.variants.find(v =>
            v.colorId === selectedColor.id
         );
         if (selectedVariant?.images && selectedVariant.images.length > 0) {
            return selectedVariant.images;
         }
      }

      const firstVariant = item.variants[0];
      if (firstVariant?.images && firstVariant.images.length > 0) {
         return firstVariant.images;
      }

      return [];
   };

   // ✅ Dastlabki color, memory va images ni o'rnatish
   useEffect(() => {
      if (colors.length > 0) {
         const firstColor = colors[0];
         setSelectedColor(firstColor);

         const firstMemoryVariant = item.variants?.find(v => v.colorId === firstColor.id);
         if (firstMemoryVariant) {
            setSelectedMemory(firstMemoryVariant);
         }
      }

      setActiveImages(getImagesForSelectedColor());
   }, [item])

   // ✅ Tanlangan rang o'zgarganda images larni yangilash
   useEffect(() => {
      setActiveImages(getImagesForSelectedColor());

      if (selectedColor?.id) {
         const firstAvailableMemory = item.variants?.find(v =>
            v.colorId === selectedColor.id && isVariantAvailable(v)
         );

         if (firstAvailableMemory) {
            setSelectedMemory(firstAvailableMemory);
            // Yangi variant tanlanganda simType'lar tozalansin
            setSelectedSimTypes([]);
         } else {
            setSelectedMemory(null);
            setSelectedSimTypes([]);
         }
      }
   }, [selectedColor])

   // ✅ Memory tanlanganda simType'lar tozalansin
   useEffect(() => {
      if (selectedMemory) {
         setSelectedSimTypes([]);
      }
   }, [selectedMemory])

   // ✅ Tanlangan variantga mos productni topish
   const productInCart = findProductInCart(item.id, selectedMemory?.memoryId)
   const count = productInCart?.count ?? 0

   // ✅ Narxlarni hisoblash (simType tanlangan bo'lsa narxni oshirish mumkin)
   const calculatePrice = () => {
      let basePrice = selectedMemory?.price ?? 0;

      // Agar simType tanlangan bo'lsa, narxga qo'shimcha qo'shish
      // Bu logikani server tomondan ham qilish kerak
      // Misol uchun: har bir tanlangan simType uchun +1000₽
      const simTypePremium = selectedSimTypes.length * 0; // Hozircha qo'shimcha yo'q

      return basePrice + simTypePremium;
   };

   const currentPrice = calculatePrice();
   const currentOldPrice = selectedMemory?.oldPrice;
   const totalWithVat = Math.round(currentPrice * 1.05);

   // ✅ Cartga qo'shish
   const handleAddToCart = () => {
      if (!selectedColor || !selectedMemory) {
         toast.error("Пожалуйста, выберите цвет и память")
         return
      }

      if (!isVariantAvailable(selectedMemory)) {
         toast.error("Этот вариант временно недоступен")
         return
      }

      // ✅ Cartga simTypes bilan birga saqlash
      const productWithSimTypes = {
         ...selectedMemory,
         selectedSimTypes: selectedSimTypes // Tanlangan simType'larni qo'shamiz
      };

      addProduct(item, productWithSimTypes)
      toast.success("Товар добавлен в корзину!")
   }

   // ✅ Cartdan olib tashlash
   const handleRemoveFromCart = () => {
      if (!selectedMemory) return
      removeProduct(item.id, selectedMemory.memoryId)
   }

   // ✅ Favorites ga qo'shish
   const handleAddToFavorites = () => {
      addProductToCart(item)
      toast.success(productInCart ? "Товар успешно удален из избранного" : "Товар успешно добавлен в избранное!")
   }

   // ✅ Variant mavjudligini tekshirish
   const isVariantAvailable = (variant) => {
      return variant?.isAvailable !== false
   }

   // ✅ Color tanlash
   const handleColorSelect = (color) => {
      setSelectedColor(color);
   }

   // ✅ Memory tanlash
   const handleMemorySelect = (variant) => {
      if (!isVariantAvailable(variant)) {
         toast.error("Этот вариант временно недоступен")
         return
      }
      setSelectedMemory(variant);
   }

   const sendOrder = async (fio, phone, email) => {
      try {
         if (!selectedMemory) {
            toast.error("Вы не выбрали вариант памяти!")
            return
         }

         setIsLoading(true);
         const data = {
            product: {
               product: item,
               count: count,
               selectedVariant: selectedMemory,
               selectedSimTypes: selectedSimTypes // ✅ SimTypes ni ham yuborish
            },
            totalPrice: totalWithVat,
            fio,
            phone,
            email,
            memory: selectedMemory.memory?.name,
            color: selectedColor?.name
         };
         await axiosClient.post(`/product/quick-order`, data);
         setIsLoading(false);
         toast.success("Заказ успешно отправлен!");
         router.push("/");
      } catch (error) {
         setIsLoading(false);
         console.log(error);
         toast.error("Ошибка при отправке заказа");
      }
   };

   const sortedMemoryVariants = memoryVariants.sort((a, b) => {
      const toGB = (memoryName) => {
         const [numStr, unit] = memoryName.split(" ");
         const num = parseFloat(numStr);
         if (unit === "Тб") return num * 1024;
         return num;
      };

      const aSize = toGB(a.memory.name);
      const bSize = toGB(b.memory.name);

      return aSize - bSize;
   });

   // ✅ SimType tanlash UI komponenti
   const SimTypeSelector = () => {
      if (!selectedMemory || availableSimTypes.length === 0) {
         return null;
      }

      return (
         <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between mb-3">
               <h3 className="text-sm font-semibold text-gray-900">Выберите тип SIM карты</h3>
               {selectedSimTypes.length > 0 && (
                  <span className="text-xs text-green-600 font-medium">
                     Выбрано: {selectedSimTypes.length}
                  </span>
               )}
            </div>

            <p className="text-xs text-gray-500 mb-3">
               Некоторые модели поддерживают несколько типов SIM карт
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
               {availableSimTypes.map((simType) => {
                  const isAvailable = checkSimTypeAvailability(simType.id);
                  const isSelected = selectedSimTypes.some(st => st.id === simType.id);

                  return (
                     <button
                        key={simType.id}
                        type="button"
                        onClick={() => toggleSimType(simType)}
                        disabled={!isAvailable}
                        className={`
                           relative rounded-lg sm:rounded-xl p-3 sm:p-4 border transition-all duration-200
                           ${isSelected
                              ? 'border-blue-500 bg-blue-50 shadow-sm'
                              : isAvailable
                                 ? 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md cursor-pointer'
                                 : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                           }
                           ${!isAvailable && 'opacity-50'}
                        `}
                     >
                        <div className="text-center space-y-1.5 sm:space-y-2">
                           {/* SimType name */}
                           <div className={`
                              text-sm sm:text-base font-medium
                              ${isSelected ? 'text-blue-600' : 'text-gray-900'}
                           `}>
                              {simType.name}
                           </div>

                           {/* Availability indicator */}
                           {!isAvailable && (
                              <div className="pt-1">
                                 <span className="text-[10px] sm:text-xs text-gray-500 font-medium">
                                    Не поддерживается
                                 </span>
                              </div>
                           )}
                        </div>

                        {/* Selected check */}
                        {isSelected && (
                           <div className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2">
                              <div className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                 <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                 </svg>
                              </div>
                           </div>
                        )}
                     </button>
                  )
               })}
            </div>

            {selectedSimTypes.length > 0 && (
               <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  <div className="flex flex-wrap gap-2">
                     {selectedSimTypes.map(simType => (
                        <span key={simType.id} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                           {simType.name}
                           <button
                              type="button"
                              onClick={() => toggleSimType(simType)}
                              className="text-blue-600 hover:text-blue-800"
                           >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                           </button>
                        </span>
                     ))}
                  </div>
               </div>
            )}
         </div>
      );
   };

   // ✅ Narx uchun simType xabari
   const getSimTypeText = () => {
      if (selectedSimTypes.length === 0) {
         return null;
      }

      const simTypeNames = selectedSimTypes.map(st => st.name);

      if (simTypeNames.length === 1) {
         return `Цена указана за модель c ${simTypeNames[0]}`;
      }

      if (simTypeNames.length === 2) {
         return `Цена указана за модель c ${simTypeNames.join(' и ')}`;
      }

      const last = simTypeNames.pop();
      return `Цена указана за модель c ${simTypeNames.join(', ')} и ${last}`;
   };

   const simTypeText = getSimTypeText();

   return (
      <div className='w-full pb-16 laptop:pb-20 space-y-5 xl:space-y-10'>
         <div className='laptop:w-[1400px] w-[94%] mx-auto space-y-5 xl:space-y-10 overflow-hidden mt-5 xl:mt-[30px]'>
            {/* Links */}
            <div className='flex items-center flex-wrap gap-2.5'>
               <Link href={`/`} className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] underline hover:text-[#26486C]`}>Главная</Link>
               <div className='min-w-[5px] h-[5px] rounded-full bg-[#71829A]'></div>
               <Link href={`/catalog`} className={`${styles.active} text-[13px] underline xl:text-[14px] leading-[100%] text-[#71829A] hover:text-[#26486C]`}>Каталог</Link>
               <div className='min-w-[5px] h-[5px] rounded-full bg-[#71829A]'></div>
               <div className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] hover:text-[#26486C]`}>{item?.category?.name}</div>
               <div className='min-w-[5px] h-[5px] rounded-full bg-[#71829A]'></div>
               <div className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] hover:text-[#26486C]`}>{item?.title}</div>
            </div>

            <div className='w-full grid xl:grid-cols-2 gap-2.5 xl:gap-6'>
               <div className='w-full'>
                  <ImageGallery images={activeImages} />
               </div>

               <div className='w-full flex flex-col p-2.5 xl:p-6 border rounded-[15px] border-[#F5F5F5] gap-[15px] shadow-sm'>
                  <h2 className='text-[20px] xl:text-[26px] text-[#141615] font-semibold leading-[140%]'>{item?.title}</h2>

                  <div className='flex flex-wrap gap-2.5'>
                     <div className='h-[31px] bg-[#F5F5F5] rounded-[10px] flex items-center justify-center p-[5px]'>
                        <p className='text-[#979797] text-[14px] leading-[100%]'>Оригинал</p>
                     </div>
                     <div className='h-[31px] bg-[#F5F5F5] rounded-[10px] flex items-center justify-center p-[5px]'>
                        <p className='text-[#979797] text-[14px] leading-[100%]'>Гарантия</p>
                     </div>
                     <div className='h-[31px] bg-[#F5F5F5] rounded-[10px] flex items-center justify-center p-[5px]'>
                        <p className='text-[#979797] text-[14px] leading-[100%]'>В наличии</p>
                     </div>
                     <div className='h-[31px] bg-[#F5F5F5] rounded-[10px] flex items-center justify-center p-[5px]'>
                        <p className='text-[#979797] text-[14px] leading-[100%]'>Доставка сегодня / самовывоз</p>
                     </div>
                  </div>

                  <Separator className='bg-[#F5F5F5]' />
                  <h2 className='text-[16px] xl:text-[20px] text-[#141615] font-semibold leading-[140%]'>Краткие характеристики:</h2>

                  {/* Краткие характеристики */}
                  <div className="w-full flex flex-col gap-[15px]">
                     <p className="text-[14px] xl:text-[16px] font-medium text-main_dark">Характеристики:</p>

                     {/* Tanlangan SIM типы */}
                     {selectedSimTypes.length > 0 && (
                        <div className="flex justify-between items-center text-[14px] sm:text-[16px]">
                           <span className="text-gray relative w-full after:content-[''] after:absolute after:bottom-1.5 after:left-0 after:w-full after:border-b after:border-dashed after:border-gray-300">
                              <span className="relative z-10 bg-white pr-2 text-[14px] xl:text-[16px] text-[#71829A] min-w-fit">Выбранные SIM</span>
                           </span>
                           <span className="pl-2 whitespace-nowrap text-[14px] xl:text-[16px] text-[#141615] min-w-fit">
                              {selectedSimTypes.map(st => st.name).join(', ')}
                           </span>
                        </div>
                     )}

                     {item?.category?.id < 4 && (
                        <div className="flex justify-between items-center text-[14px] sm:text-[16px]">
                           <span className="text-gray relative w-full after:content-[''] after:absolute after:bottom-1.5 after:left-0 after:w-full after:border-b after:border-dashed after:border-gray-300">
                              <span className="relative z-10 bg-white pr-2 text-[14px] xl:text-[16px] text-[#71829A] min-w-fit">Память</span>
                           </span>
                           <span className="pl-2 whitespace-nowrap text-[14px] xl:text-[16px] text-[#141615] min-w-fit">
                              {selectedMemory?.memory?.name || "Не выбрано"}
                           </span>
                        </div>
                     )}

                     <div className="flex justify-between items-center text-[14px] sm:text-[16px]">
                        <span className="text-gray relative w-full after:content-[''] after:absolute after:bottom-1.5 after:left-0 after:w-full after:border-b after:border-dashed after:border-gray-300">
                           <span className="relative z-10 bg-white pr-2 text-[14px] xl:text-[16px] text-[#71829A] min-w-fit">Цвет</span>
                        </span>
                        <span className="pl-2 whitespace-nowrap text-[14px] xl:text-[16px] text-[#141615] min-w-fit">
                           {selectedColor?.name || "Не выбрано"}
                        </span>
                     </div>

                     {item?.category?.id < 4 && (
                        <div className="flex justify-between items-center text-[14px] sm:text-[16px]">
                           <span className="text-gray relative w-full after:content-[''] after:absolute after:bottom-1.5 after:left-0 after:w-full after:border-b after:border-dashed after:border-gray-300">
                              <span className="relative z-10 bg-white pr-2 text-[14px] xl:text-[16px] text-[#71829A] min-w-fit">Дисплей:</span>
                           </span>
                           <span className="pl-2 whitespace-nowrap text-[14px] xl:text-[16px] text-[#141615] min-w-fit">{item?.screenType || "Не указано"}</span>
                        </div>
                     )}

                     {item?.category?.id < 4 && (
                        <div className="flex justify-between items-center text-[14px] sm:text-[16px]">
                           <span className="text-gray relative w-full after:content-[''] after:absolute after:bottom-1.5 after:left-0 after:w-full after:border-b after:border-dashed after:border-gray-300">
                              <span className="relative z-10 bg-white pr-2 text-[14px] xl:text-[16px] text-[#71829A] min-w-fit">Процессор:</span>
                           </span>
                           <span className="pl-2 whitespace-nowrap text-[14px] xl:text-[16px] text-[#141615] min-w-fit">{item?.processor || "Не указано"}</span>
                        </div>
                     )}

                     <div className="flex xl:flex-row flex-col xl:justify-between items-center text-[14px] sm:text-[16px]">
                        <span className="text-gray relative w-full after:content-[''] after:absolute after:bottom-1.5 after:left-0 after:w-full after:border-b after:border-dashed after:border-gray-300">
                           <span className="relative z-10 bg-white pr-2 text-[14px] xl:text-[16px] text-[#71829A] min-w-fit">Гарантия:</span>
                        </span>
                        <span className="pl-2 xl:whitespace-nowrap text-[14px] xl:text-[16px] text-[#141615] min-w-fit">магазинная / возможна расширенная</span>
                     </div>

                     <div className="flex justify-between items-center text-[14px] sm:text-[16px]">
                        <span className="text-gray relative w-full after:content-[''] after:absolute after:bottom-1.5 after:left-0 after:w-full after:border-b after:border-dashed after:border-gray-300">
                           <span className="relative z-10 bg-white pr-2 text-[14px] xl:text-[16px] text-[#71829A] min-w-fit">Модель</span>
                        </span>
                        <span className="pl-2 whitespace-nowrap text-[14px] xl:text-[16px] text-[#141615] min-w-fit">{item?.model?.name}</span>
                     </div>
                  </div>

                  {/* Color variantlari */}
                  <div className="grid gap-4 md:gap-6">
                     {/* Color selection */}
                     <div>
                        <div className="flex items-center justify-between mb-3">
                           <h3 className="text-sm font-semibold text-gray-900">Выберите цвет</h3>
                           {selectedColor && (
                              <span className="text-xs text-blue-600 font-medium">
                                 Выбран: {selectedColor.name}
                              </span>
                           )}
                        </div>

                        <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-2 sm:gap-3">
                           {colors.map((color) => {
                              const isSelected = selectedColor?.id === color.id

                              return (
                                 <div
                                    key={color.id}
                                    onClick={() => handleColorSelect(color)}
                                    className={`
                                       relative cursor-pointer rounded-lg sm:rounded-xl p-2 sm:p-3
                                       transition-all duration-200
                                       ${isSelected
                                          ? 'ring-2 ring-blue-500 ring-offset-1 sm:ring-offset-2 bg-white'
                                          : 'hover:ring-1 hover:ring-gray-300 bg-gray-50'
                                       }
                                    `}
                                 >
                                    <div className="flex flex-col items-center space-y-1 sm:space-y-2">
                                       <div className="relative">
                                          <div
                                             className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-white shadow-sm"
                                             style={{ backgroundColor: color.hex }}
                                          />
                                          {isSelected && (
                                             <div className="absolute -top-1 -right-1">
                                                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-600 rounded-full flex items-center justify-center shadow-sm">
                                                   <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                   </svg>
                                                </div>
                                             </div>
                                          )}
                                       </div>

                                       <span className={`
                                          text-xs sm:text-sm font-medium text-center truncate w-full px-1
                                          ${isSelected ? 'text-blue-700' : 'text-gray-700'}
                                       `}>
                                          {color.name}
                                       </span>
                                    </div>
                                 </div>
                              )
                           })}
                        </div>
                     </div>

                     {/* diagonal and size */}
                     {item?.category?.id == 6 && (
                        <div className='flex flex-col w-full gap-2'>
                           <div className='flex items-center gap-2 w-full'>
                              <span className="text-gray relative w-full ">
                                 <span className="relative z-10 bg-white pr-2 text-[14px] xl:text-[16px] text-[#141615] min-w-fit">Экран:</span>
                              </span>
                              {item?.variants?.map((c) => selectedColor?.id === c?.colorId && (
                                 <div key={c?.id} className="flex items-center gap-1">
                                    <span className="pl-2 whitespace-nowrap text-[14px] font-medium text-blue-600">
                                       {c?.diagonal || "Не указан"}
                                    </span>
                                 </div>
                              ))}
                           </div>
                           <div className='flex items-center gap-2 w-full'>
                              <span className="text-gray relative w-full ">
                                 <span className="relative z-10 bg-white pr-2 text-[14px] xl:text-[16px] text-[#141615] min-w-fit">Размер:</span>
                              </span>
                              {item?.variants?.map((c) => selectedColor?.id === c?.colorId && (
                                 <div key={c?.id} className="flex items-center gap-1">
                                    <span className="pl-2 whitespace-nowrap text-[14px] font-medium text-blue-600">
                                       {c?.size || "Не указан"}
                                    </span>
                                 </div>
                              ))}
                           </div>
                        </div>
                     )}

                     {/* Memory selection */}
                     {item?.category?.id < 4 && selectedColor && (
                        <div className="pt-4 border-t border-gray-200">
                           <div className="flex items-center justify-between mb-3">
                              <h3 className="text-sm font-semibold text-gray-900">Выберите объем памяти</h3>
                              {selectedMemory && (
                                 <span className="text-xs text-green-600 font-medium">
                                    Выбран: {selectedMemory.memory?.name}
                                 </span>
                              )}
                           </div>

                           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
                              {sortedMemoryVariants?.map((variant) => {
                                 const isSelected = selectedMemory?.id === variant.id
                                 const isAvailable = isVariantAvailable(variant)
                                 const variantSimTypes = variant.simTypes || [];

                                 return (
                                    <div
                                       key={variant.id}
                                       onClick={() => isAvailable && handleMemorySelect(variant)}
                                       className={`
                                          relative rounded-lg sm:rounded-xl p-3 sm:p-4 border transition-all duration-200
                                          ${isSelected
                                             ? 'border-blue-500 bg-blue-50 shadow-sm'
                                             : isAvailable
                                                ? 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md cursor-pointer'
                                                : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                                          }
                                          ${!isAvailable && 'opacity-70'}
                                       `}
                                    >


                                       {variant.discount > 0 && (
                                          <div className="absolute -top-1.5 sm:-top-2 left-1/2 transform -translate-x-1/2">
                                             <span className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-red-500 text-white text-[10px] sm:text-xs font-bold rounded-full">
                                                -{variant.discount}%
                                             </span>
                                          </div>
                                       )}

                                       <div className="text-center space-y-1.5 sm:space-y-2">
                                          <div className={`
                                             text-base sm:text-lg font-bold
                                             ${isSelected ? 'text-blue-600' : 'text-gray-900'}
                                          `}>
                                             {variant.memory?.name}
                                          </div>
                                          <div className="space-y-0.5 sm:space-y-1">
                                             <div className={`
                                                text-sm sm:text-sm font-semibold
                                                ${variant.oldPrice ? 'text-red-600' : 'text-gray-700'}
                                             `}>
                                                {variant.price.toLocaleString()} ₽
                                             </div>

                                             {variant.oldPrice > 0 && variant.oldPrice > variant.price && (
                                                <div className="text-[10px] sm:text-xs text-gray-500 line-through">
                                                   {variant.oldPrice.toLocaleString()} ₽
                                                </div>
                                             )}
                                          </div>

                                          {!isAvailable && (
                                             <div className="pt-1 sm:pt-2">
                                                <span className="text-[10px] sm:text-xs text-gray-500 font-medium">
                                                   Нет в наличии
                                                </span>
                                             </div>
                                          )}
                                       </div>

                                       {isSelected && isAvailable && (
                                          <div className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2">
                                             <div className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                                <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                </svg>
                                             </div>
                                          </div>
                                       )}
                                    </div>
                                 )
                              })}
                           </div>
                        </div>
                     )}
                  </div>

                  {/* ✅ SimType tanlash uchun yangi seksiya */}
                  <SimTypeSelector />

                  {/* Narx va cart controls */}
                  {simTypeText && (
                     <p className='text-[13px] leading-[120%] xl:text-[16px] text-[#141615] py-2 xl:pt-2 pb-4'>
                        {simTypeText}
                     </p>
                  )}

                  <div className='w-full flex flex-wrap items-center justify-between'>
                     <div className='w-full flex justify-end'>
                        <h2 className='text-[20px] font-semibold text-[#141615] leading-[130%] xl:text-[32px] laptop:text-[36px]'>
                           {currentPrice > 0 ? `${currentPrice.toLocaleString()} ₽` : "Цена не указана"}
                        </h2>
                     </div>

                     <Separator className='w-full my-2' />

                     <div className='w-full flex items-center gap-[5px] xl:gap-2.5'>
                        <div
                           className={`w-full flex bg-[#F5F5F5] h-[60px] rounded-[10px] xl:rounded-[15px] items-center justify-center gap-2 ${styles.active} cursor-pointer hover:bg-gray-200`}
                           onClick={handleAddToFavorites}
                        >
                           {/* ... (favorites icon) ... */}
                           <p className='text-[13px] xl:text-[16px] text-[#71829A]'>В избранное</p>
                        </div>

                        {/* + / - control */}
                        {count > 0 ? (
                           <div className="flex items-center justify-between w-full bg-[#106FFF] duration-300 hover:bg-[#106FFF] rounded-[10px] sm:rounded-[15px] px-2 h-[59px] xl:h-[65px] laptop:h-[75px]">
                              <button
                                 onClick={handleRemoveFromCart}
                                 className="p-1 rounded-full hover:bg-gray-200 group transition cursor-pointer"
                              >
                                 <Minus className="w-4 h-4 text-white group-hover:text-black" />
                              </button>
                              <span className="font-semibold text-[14px] text-white">{count}</span>
                              <button
                                 onClick={handleAddToCart}
                                 className="p-1 hover:bg-gray-200 rounded-full group transition cursor-pointer"
                              >
                                 <Plus className="w-4 h-4 text-white group-hover:text-black" />
                              </button>
                           </div>
                        ) : (
                           <button
                              className={`
                                 w-full h-[50px] xl:h-[60px]
                                 rounded-[10px] xl:rounded-[15px]
                                 flex items-center justify-center
                                 text-white text-[14px] laptop:text-[16px]
                                 backdrop-blur-md
                                 bg-[#106FFF]
                                 border border-white/20
                                 hover:border-white/40
                                 transition-all duration-300
                                 shadow-[0_0_20px_rgba(255,255,255,0.15)_inset] 
                                 ${styles.active} 
                                 hover:bg-[#106FFF] 
                                 hover:border-none 
                                 hover:backdrop-blur-none 
                                 hover:shadow-none
                                 ${!selectedMemory ? 'opacity-50 cursor-not-allowed' : ''}
                              `}
                              onClick={handleAddToCart}
                              disabled={!selectedMemory}
                           >
                              <svg width={57} height={57} viewBox="0 0 57 57" fill="none" xmlns="http://www.w3.org/2000/svg">
                                 {/* ... (cart icon) ... */}
                              </svg>
                              В корзину
                           </button>
                        )}
                     </div>
                  </div>
               </div>
            </div>

            <Tabs id="tabs" item={item} activeTab={activeTab} setActiveTab={setActiveTab} tabs={tabs} />
         </div>

         <Help />
      </div>
   )
}

export default Main