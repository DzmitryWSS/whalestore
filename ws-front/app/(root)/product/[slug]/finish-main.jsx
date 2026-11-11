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
import { useModelStrore } from '@/components/store/use-model'
import { useBrandStrore } from '@/components/store/use-brand'

const Main = ({ data: item }) => {
   const { addProduct, removeProduct, findProductInCart, selectedProducts } = useProductStore()
   const { products, toggleProduct: addProductToCart } = useCartStore();
   const [isLoading, setIsLoading] = useState(false);
   const [selectedColor, setSelectedColor] = useState(null)
   const [selectedMemory, setSelectedMemory] = useState(null)
   const [selectedSimType, setSelectedSimType] = useState(null) // ✅ YANGI: Tanlangan simType
   const router = useRouter()
   const [open, setOpen] = useState(false)
   const [activeTab, setActiveTab] = useState("Описание")
   const [activeImages, setActiveImages] = useState([])
   const [selectedDiagonal, setSelectedDiagonal] = useState(null)
   const [selectedSize, setSelectedSize] = useState(null)
   const [selectedVariant, setSelectedVariant] = useState(null); // ✅ yangi

   const { id, setId: setModelId } = useModelStrore()
   const { id: brandId, setId: setBrandId } = useBrandStrore()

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
            ?.filter(v => v.color && v.colorId) // faqat color mavjud bo'lgan variantlar
            .map(v => [v.color.id, v.color])   // id bo'yicha unikal qilish
      ).values()
   ) || [];

   // ✅ Tanlangan color bo'yicha memory variantlarini olish
   const memoryVariants = item.variants?.filter(v =>
      v.colorId === selectedColor?.id
   ) || [];

   // ✅ Tanlangan memory uchun available simTypes'ni olish
   const availableSimTypes = selectedMemory?.simTypes || [];

   // ✅ Images larni tanlangan rang bo'yicha o'zgartirish funksiyasi
   const getImagesForSelectedColor = () => {
      if (!item?.variants || item.variants.length === 0) {
         return [];
      }

      // Agar rang tanlangan bo'lsa, o'sha rangdagi variantning rasmlarini olish
      if (selectedColor?.id) {
         const selectedVariant = item.variants.find(v =>
            v.colorId === selectedColor.id
         );
         if (selectedVariant?.images && selectedVariant.images.length > 0) {
            return selectedVariant.images;
         }
      }

      // Agar rang tanlanmagan bo'lsa yoki tanlangan rangda rasmlar bo'lmasa,
      // birinchi variantning rasmlarini olish
      const firstVariant = item.variants[0];
      if (firstVariant?.images && firstVariant.images.length > 0) {
         return firstVariant.images;
      }

      return [];
   };

   // ✅ Dastlabki color, memory, simType va images ni o'rnatish
   useEffect(() => {
      if (colors.length > 0) {
         const firstColor = colors[0];
         setSelectedColor(firstColor);

         // Tanlangan rang uchun birinchi memory variantini olish
         const firstMemoryVariant = item.variants?.find(v => v.colorId === firstColor.id);
         if (firstMemoryVariant) {
            setSelectedMemory(firstMemoryVariant);

            // Agar simTypes bo'lsa, birinchisini tanlash
            if (firstMemoryVariant.simTypes?.length > 0) {
               setSelectedSimType(firstMemoryVariant.simTypes[0]);
            }
         }
      }

      // Dastlabki images larni o'rnatish
      setActiveImages(getImagesForSelectedColor());
   }, [item])

   // ✅ Tanlangan rang o'zgarganda images larni yangilash
   useEffect(() => {
      setActiveImages(getImagesForSelectedColor());

      // Tanlangan rang uchun birinchi mavjud memory variantini topish
      if (selectedColor?.id) {
         const firstAvailableMemory = item.variants?.find(v =>
            v.colorId === selectedColor.id && isVariantAvailable(v)
         );

         if (firstAvailableMemory) {
            setSelectedMemory(firstAvailableMemory);

            // Yangi memory uchun simType'ni qayta o'rnatish
            if (firstAvailableMemory.simTypes?.length > 0) {
               setSelectedSimType(firstAvailableMemory.simTypes[0]);
            } else {
               setSelectedSimType(null);
            }
         } else {
            // Agar mavjud variant bo'lmasa, null qilish
            setSelectedMemory(null);
            setSelectedSimType(null);
         }
      }
   }, [selectedColor])

   // ✅ Tanlangan memory o'zgarganda simType ni qayta o'rnatish
   useEffect(() => {
      if (selectedMemory?.simTypes?.length > 0) {
         setSelectedSimType(selectedMemory.simTypes[0]);
      } else {
         setSelectedSimType(null);
      }
   }, [selectedMemory])

   // ✅ Tanlangan variantga mos productni topish (simType bilan)
   const getSelectedVariant = () => {
      if (!selectedMemory) return null;

      return {
         ...selectedMemory,
         selectedSimType: selectedSimType,
         finalPrice: getPriceForSelectedVariant()
      };
   };

   const isSmartwatch = item?.category?.id == 6;

   // ✅ Smartwatch uchun: Diagonal bo'yicha count olish
   const productInCart = findProductInCart(
      item.id,
      isSmartwatch ? null : selectedMemory?.memoryId,
      isSmartwatch ? null : selectedSimType?.simTypeId,
      isSmartwatch ? selectedMemory?.diagonal : null
   );
   const count = productInCart?.count ?? 0;

   // ✅ Tanlangan simType bo'yicha narxni olish
   const getPriceForSelectedVariant = () => {
      if (!selectedMemory) return 0;

      if (selectedSimType && selectedSimType.price) {
         // Agar simType uchun maxsus narx bo'lsa
         return selectedSimType.price;
      }

      // Aks holda asosiy variant narxi
      return selectedMemory.price || 0;
   };

   // ✅ Narxlarni hisoblash
   const currentPrice = getPriceForSelectedVariant();
   const currentOldPrice = selectedMemory?.oldPrice;
   const totalWithVat = Math.round(currentPrice * 1.05);

   // ✅ Cartga qo'shish
   const handleAddToCart = () => {
      if (!selectedColor || !selectedMemory) {
         toast.error("Пожалуйста, выберите цвет и память");
         return;
      }

      if (!isVariantAvailable(selectedMemory)) {
         toast.error("Этот вариант временно недоступен");
         return;
      }

      const variantToAdd = getSelectedVariant();
      if (selectedSimType) {
         addProduct(item, variantToAdd, selectedColor, selectedSimType);
      } else {
         addProduct(item, variantToAdd);

      }
      toast.success("Товар добавлен в корзину!");
   };

   // ✅ Cartdan olib tashlash// ✅ Remove from cart - smartwatch uchun
   const handleRemoveUniversal = () => {
      const catId = item?.category?.id;

      if (catId == 6) {
         return removeProduct(item.id, null, null, selectedMemory?.diagonal);
      }

      if (catId == 1 || catId == 2) {
         return removeProduct(item.id, selectedMemory?.id, selectedSimType?.simTypeId, null);
      }

      if (catId == 3) {
         return removeProduct(item.id, selectedMemory?.id, null, null);
      }

      // ✅ oddiy category
      return removeProduct(item.id);
   };

   // ✅ Favorites ga qo'shish
   const handleAddToFavorites = () => {
      addProductToCart(item);
      toast.success(productInCart ? "Товар успешно удален из избранного" : "Товар успешно добавлен в избранное!");
   };

   // ✅ Variant mavjudligini tekshirish
   const isVariantAvailable = (variant) => {
      return variant?.isAvailable !== false;
   };

   // ✅ Color tanlash
   const handleColorSelect = (color) => {
      setSelectedColor(color);
   };

   // ✅ Memory tanlash
   const handleMemorySelect = (variant) => {
      if (!isVariantAvailable(variant)) {
         toast.error("Этот вариант временно недоступен");
         return;
      }
      setSelectedMemory(variant);
   };

   // ✅ SimType tanlash
   const handleSimTypeSelect = (simType) => {
      setSelectedSimType(simType);
   };

   // Memory variantlarini kichikdan kattaga tartiblash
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

   // const getCount = (selectedProducts, productId, variantId, simTypeId, diagonal = null) => {
   //    if (!Array.isArray(selectedProducts)) return 0;

   //    const found = selectedProducts.find(p => {
   //       if (p.product.id !== productId) return false;

   //       const isSmartwatch = p.product.category?.id == 6;
   //       if (isSmartwatch) return p.selectedVariant?.diagonal === diagonal;

   //       const variantMatch = variantId ? p.selectedVariant?.id === variantId : true;

   //       // MUHIM: store’da sen p.selectedSimtype ishlatyapsan (lowercase t)
   //       // simTypeId ni esa qaysi field bilan saqlayotganingga mos qil:
   //       const simMatch = simTypeId ? (p.selectedSimtype?.simTypeId === simTypeId) : true;

   //       return variantMatch && simMatch;
   //    });

   //    return found?.count ?? 0;
   // };

   const getCount = (
      selectedProducts,
      productId,
      variantId = null,      // ✅ selectedVariant.id (rang+memory)
      simTypeId = null,      // ✅ faqat smartphone/planshet
      diagonal = null        // ✅ faqat smartwatch
   ) => {
      if (!Array.isArray(selectedProducts)) return 0;

      const found = selectedProducts.find(p => {
         if (String(p.product?.id) !== String(productId)) return false;

         const catId = p.product?.category?.id;

         // ✅ Smartwatch: diagonal bilan
         if (catId == 6) {
            return variantId
               ? String(p.selectedVariant?.id) === String(variantId)
               : false;
         }

         // ✅ Oddiy category (aksessuar, naushnik, dyson, audio, kamera...)
         // Agar variant umuman yo‘q bo‘lsa — faqat productId yetadi
         if (!p.selectedVariant?.id) return true;

         // ✅ Variant bor category (smartphone/planshet/laptop...)
         const variantMatch = variantId
            ? String(p.selectedVariant?.id) === String(variantId)
            : true;

         // simType faqat 1-2 kategoriyalarda kerak
         if (catId == 1 || catId == 2) {
            const storedSimTypeId = p.selectedSimtype?.simTypeId ?? p.selectedSimtype?.simType?.id;
            const simMatch = simTypeId
               ? String(storedSimTypeId) === String(simTypeId)
               : true;

            return variantMatch && simMatch;
         }

         // laptop (3) va boshqa variantli categorylarda simType shart emas
         return variantMatch;
      });

      return found?.count ?? 0;
   };

   // const getProductCount = () => {
   //    if (isSmartwatch) {
   //       return getCount(
   //          selectedProducts,
   //          item.id,
   //          null, // memoryId
   //          null, // simTypeId
   //          selectedMemory?.diagonal // ✅ diagonal parametri
   //       );
   //    } else {
   //       return getCount(
   //          selectedProducts,
   //          item.id,
   //          selectedMemory?.memoryId,
   //          selectedSimType?.simTypeId,
   //          null // diagonal
   //       );
   //    }
   // };

   const getProductCount = () => {
      const catId = item?.category?.id;

      // smartwatch
      if (catId == 6) {
         return getCount(selectedProducts, item.id, null, null, selectedMemory?.diagonal);
      }

      // smartphone/planshet
      if (catId == 1 || catId == 2) {
         return getCount(selectedProducts, item.id, selectedMemory?.id, selectedSimType?.simTypeId, null);
      }

      // laptop (3): variant bor, sim yo‘q
      if (catId == 3) {
         return getCount(selectedProducts, item.id, selectedMemory?.id, null, null);
      }

      // ✅ aksessuar va boshqa oddiy category: faqat productId
      return getCount(selectedProducts, item.id);
   };


   useEffect(() => {
      if (item?.category?.id == 6 && item?.variants?.length > 0) {
         // Birinchi variantni tanlash
         const firstVariant = item.variants[0];

         // Diyagonal va size ni o'rnatish
         setSelectedDiagonal(firstVariant?.diagonal);
         setSelectedSize(firstVariant?.size);

         // Memory variantini o'rnatish
         setSelectedMemory(firstVariant);
      }
   }, [item]);

   const buildSelectedVariant = (variant, simType) => {
      if (!variant) return null;

      const finalPrice =
         simType?.price !== undefined && simType?.price !== null
            ? Number(simType.price) || 0
            : Number(variant.price) || 0;

      return {
         ...variant,
         selectedSimType: simType || null,
         finalPrice,
      };
   };

   useEffect(() => {
      // smartwatch bo‘lsa ham, oddiy product bo‘lsa ham — asosiy "variant" bu selectedMemory
      setSelectedVariant(buildSelectedVariant(selectedMemory, selectedSimType));
   }, [selectedMemory, selectedSimType]);


   console.log(selectedVariant)

   // const isNullPriceOfSelectedVariantSimtypes = selectedVariant?.



   return (
      <div className='w-full pb-16 laptop:pb-20 space-y-5 xl:space-y-10'>
         <div className='laptop:w-[1400px] w-[94%] mx-auto space-y-5 xl:space-y-10  overflow-hidden mt-5 xl:mt-[30px]'>
            {/* Links */}
            <div className='flex items-center flex-wrap gap-2.5'>
               <Link href={`/`} className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] underline hover:text-[#26486C]`}>Главная</Link>
               <div className='min-w-[5px] h-[5px] rounded-full bg-[#71829A]'></div>
               <Link href={`/catalog`} className={`${styles.active} text-[13px] underline xl:text-[14px] leading-[100%] text-[#71829A] hover:text-[#26486C]`}>Каталог</Link>
               <div className='min-w-[5px] h-[5px] rounded-full bg-[#71829A]'></div>
               <Link href={`/catalog/${item?.category?.slug}`} onClick={() => {
                  setBrandId(null)
                  setModelId(null)
               }} className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] underline hover:text-[#26486C]`}>{item?.category?.name}</Link>
               <div className='min-w-[5px] h-[5px] rounded-full bg-[#71829A]'></div>
               <div className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] hover:text-[#26486C]`}>{item?.title}</div>
            </div>

            <div className='w-full grid xl:grid-cols-2 gap-2.5 xl:gap-6'>
               <div className='w-full'>
                  {/* ✅ Tanlangan rangdagi rasmlarni yuborish */}
                  <ImageGallery images={activeImages} />
               </div>

               <div className='w-full flex flex-col p-2.5 xl:p-6 border rounded-[15px] border-[#F5F5F5] gap-[15px] shadow-sm'>
                  <h2 className='text-[20px] xl:text-[26px] text-[#141615] font-semibold leading-[140%]'>{item?.title}</h2>

                  {/* Status badges */}
                  <div className='flex flex-wrap gap-2.5'>
                     <div className='h-[31px] bg-[#F5F5F5] rounded-[10px] flex items-center justify-center p-[5px]'>
                        <p className='text-[#979797] text-[14px] leading-[100%]'>Оригинал</p>
                     </div>
                     <div className='h-[31px] bg-[#F5F5F5] rounded-[10px] flex items-center justify-center p-[5px]'>
                        <p className='text-[#979797] text-[14px] leading-[100%]'>Гарантия</p>
                     </div>
                     {/* <div className='h-[31px] bg-[#F5F5F5] rounded-[10px] flex items-center justify-center p-[5px]'>
                        <p className='text-[#979797] text-[14px] leading-[100%]'>В наличии</p>
                     </div> */}
                     <div className='h-[31px] bg-[#F5F5F5] rounded-[10px] flex items-center justify-center p-[5px]'>
                        <p className='text-[#979797] text-[14px] leading-[100%]'>Доставка сегодня / самовывоз</p>
                     </div>
                  </div>

                  <Separator className='bg-[#F5F5F5]' />

                  <h2 className='text-[16px] xl:text-[20px] text-[#141615] font-semibold leading-[140%]'>Краткие характеристики:</h2>

                  {/* Краткие характеристики */}
                  <div className="w-full flex flex-col gap-[15px]">
                     <p className="text-[14px] xl:text-[16px] font-medium text-main_dark">Характеристики:</p>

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

                     {/* SimType xarakteristikasi */}
                     {availableSimTypes.length > 0 && (
                        <div className="flex justify-between items-center text-[14px] sm:text-[16px]">
                           <span className="text-gray relative w-full after:content-[''] after:absolute after:bottom-1.5 after:left-0 after:w-full after:border-b after:border-dashed after:border-gray-300">
                              <span className="relative z-10 bg-white pr-2 text-[14px] xl:text-[16px] text-[#71829A] min-w-fit">Тип SIM</span>
                           </span>
                           <span className="pl-2 whitespace-nowrap text-[14px] xl:text-[16px] text-[#141615] min-w-fit">
                              {selectedSimType?.simType?.name || "Не выбрано"}
                           </span>
                        </div>
                     )}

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
                  {(selectedVariant?.isAvailable && (selectedVariant?.price > 0 ? true : (selectedVariant?.selectedSimType && selectedVariant?.selectedSimType?.price > 0))) ? (
                     <div className="text-sm text-green-600 font-medium">
                        В наличии
                     </div>
                  ) : (
                     <div className="text-sm text-red-600 font-medium">
                        Нет в наличии
                     </div>
                  )}

                  {/* Variant tanlash */}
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

                        <div className="flex items-center flex-wrap w-fit xs:grid-cols-4 gap-2 xl:gap-4 lg:grid-cols-7">
                           {colors.map((color) => {
                              const isSelected = selectedColor?.id === color.id

                              return (
                                 <div
                                    key={color.id}
                                    onClick={() => handleColorSelect(color)}
                                    className={`
    relative cursor-pointer w-8 h-8 sm:w-10 sm:h-10 rounded-full
    transition-all duration-200
    ${isSelected
                                          ? 'ring-2 ring-blue-500 ring-offset-2 bg-white shadow-md'
                                          : 'hover:ring-1 hover:ring-gray-300 bg-gray-50 shadow-sm hover:shadow-md'
                                       }
  `}
                                 >
                                    <div
                                       className="
      w-8 h-8 sm:w-10 sm:h-10 rounded-full
      border border-gray-300
      shadow-[0_2px_8px_rgba(0,0,0,0.18)]
    "
                                       style={{ backgroundColor: color.hex }}
                                    />
                                 </div>

                              )
                           })}
                        </div>
                     </div>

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

                                 return (
                                    <div
                                       key={variant.id}
                                       onClick={() => isAvailable && handleMemorySelect(variant)}
                                       className={`
                                          relative rounded-lg sm:rounded-xl px-2 py-2 border transition-all duration-200
                                          ${isSelected
                                             ? 'border-blue-500 bg-blue-50 shadow-sm'
                                             : isAvailable
                                                ? 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md cursor-pointer'
                                                : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                                          }
                                          ${!isAvailable && 'opacity-70'}
                                       `}
                                    >
                                       <div className="text-center space-y-1.5 sm:space-y-2">
                                          {/* Memory size */}
                                          <div className={`
                                             text-base sm:text-lg font-bold
                                             ${isSelected ? 'text-blue-600' : 'text-gray-900'}
                                          `}>
                                             {variant.memory?.name}
                                          </div>

                                          {/* Availability */}
                                          {/* {!isAvailable && (
                                             <div className="pt-1 sm:pt-2">
                                                <span className="text-[10px] sm:text-xs text-gray-500 font-medium">
                                                   Нет в наличии
                                                </span>
                                             </div>
                                          )} */}
                                       </div>
                                    </div>
                                 )
                              })}
                           </div>
                        </div>
                     )}

                     {/* SimType selection - faqat smartphone va tabletlar uchun */}
                     {(item?.category?.id == 1 || item?.category?.id == 2) &&
                        availableSimTypes.length > 0 && selectedMemory && (
                           <div className="pt-4 border-t border-gray-200">
                              <div className="flex items-center justify-between mb-3">
                                 <h3 className="text-sm font-semibold text-gray-900">
                                    Выберите тип SIM карты
                                 </h3>
                                 {selectedSimType && (
                                    <span className="text-xs text-blue-600 font-medium">
                                       Выбран: {selectedSimType.simType?.name}
                                    </span>
                                 )}
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                                 {availableSimTypes.map((simType) => {
                                    const isSelected = selectedSimType?.simTypeId === simType.simTypeId
                                    const hasCustomPrice = simType.price !== selectedMemory?.price

                                    return (
                                       <div
                                          key={simType.simTypeId}
                                          onClick={() => handleSimTypeSelect(simType)}
                                          className={`
                                          relative rounded-lg sm:rounded-xl px-2 py-2 border transition-all duration-200
                                          ${isSelected
                                                ? 'border-blue-500 bg-blue-50 shadow-sm'
                                                : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md cursor-pointer'
                                             }
                                       `}
                                       >
                                          <div className="text-center space-y-1.5 sm:space-y-2">
                                             {/* SimType name */}
                                             <div className={`
                                             text-base sm:text-lg font-bold
                                             ${isSelected ? 'text-blue-600' : 'text-gray-900'}
                                          `}>
                                                {simType.simType?.name}
                                             </div>

                                             {/* Narx farqi */}
                                             {simType.price > 0 ? (
                                                <div className="text-xs text-green-600 font-medium">
                                                   {simType.price > 0 ? simType.price.toLocaleString() : selectedMemory} ₽
                                                </div>
                                             ) : (
                                                <div className="text-xs text-gray-500 font-medium">
                                                   нет в наличии
                                                </div>
                                             )}

                                          </div>
                                       </div>
                                    )
                                 })}
                              </div>
                           </div>
                        )}

                     {/* diagonal and size - smartwatchlar uchun */}
                     {/* ✅ Smartwatch uchun tanlash UI */}
                     {item?.category?.id == 6 && selectedColor && (
                        <div className="pt-4 border-t border-gray-200">
                           <div className="flex items-center justify-between mb-3">
                              <h3 className="text-sm font-semibold text-gray-900">
                                 Выберите вариант
                              </h3>
                              {selectedMemory && (
                                 <span className="text-xs text-blue-600 font-medium">
                                    Выбран: {selectedMemory?.diagonal} ({selectedMemory?.size})
                                 </span>
                              )}
                           </div>

                           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
                              {memoryVariants.map((variant) => {
                                 const isSelected = selectedMemory?.id === variant.id
                                 const isAvailable = isVariantAvailable(variant)

                                 return (
                                    <div
                                       key={variant.id}
                                       onClick={() => isAvailable && handleMemorySelect(variant)}
                                       className={`
                              relative rounded-lg sm:rounded-xl px-2 py-2 border transition-all duration-200
                              ${isSelected
                                             ? 'border-blue-500 bg-blue-50 shadow-sm'
                                             : isAvailable
                                                ? 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md cursor-pointer'
                                                : 'border-gray-100 bg-gray-50 cursor-not-allowed'
                                          }
                              ${!isAvailable && 'opacity-70'}
                           `}
                                    >
                                       <div className="text-center space-y-1.5 sm:space-y-2">
                                          <div className={`
                                 text-base sm:text-lg font-bold
                                 ${isSelected ? 'text-blue-600' : 'text-gray-900'}
                              `}>
                                             {variant?.diagonal}
                                          </div>

                                          <div className="text-xs sm:text-sm text-gray-600">
                                             Размер: {variant?.size}
                                          </div>

                                          <div className="text-sm font-semibold text-green-600">
                                             {variant?.price?.toLocaleString()} ₽
                                          </div>
                                       </div>
                                    </div>
                                 )
                              })}
                           </div>
                        </div>
                     )}

                  </div>

                  {/* Narx va cart controls */}
                  <div className='w-full flex flex-wrap items-center justify-between'>
                     <div className='w-full flex justify-end'>
                        <h2 className='text-[20px] font-semibold text-[#141615] leading-[130%] xl:text-[32px] laptop:text-[36px]'>
                           {currentPrice > 0 ? `${currentPrice?.toLocaleString()} ₽` : "Цена не указана"}
                        </h2>
                     </div>

                     <Separator className='w-full my-2' />

                     {/* ✅ Narx haqida ma'lumot */}
                     {selectedSimType && selectedSimType.price !== selectedMemory?.price && (
                        <div className="w-full mb-3">
                           <div className="text-sm text-gray-600 bg-blue-50 p-2 rounded-lg">
                              <div className="flex items-center justify-between">
                                 <span>Цена за {selectedSimType.simType?.name}:</span>
                                 <span className="font-bold text-blue-700">
                                    {selectedSimType.price} ₽
                                 </span>
                              </div>
                              {/* {selectedMemory?.price && (
                                 <div className="text-xs text-gray-500 mt-1">
                                    Основная цена: {selectedMemory.price.toLocaleString()} ₽
                                 </div>
                              )} */}
                           </div>
                        </div>
                     )}

                     <div className='w-full flex items-center gap-[5px] xl:gap-2.5'>
                        <div
                           className={`w-full flex bg-[#F5F5F5] h-[60px] rounded-[10px] xl:rounded-[15px] items-center justify-center gap-2 ${styles.active} cursor-pointer hover:bg-gray-200`}
                           onClick={handleAddToFavorites}
                        >
                           <svg width={26} height={35} viewBox="0 0 26 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M24.1131 20.8489L19.2873 17.3489C18.9371 17.0949 18.4633 17.0949 18.1131 17.3489L13.2873 20.8489C12.6262 21.3284 11.7002 20.8561 11.7002 20.0394L11.7002 0.999999C11.7002 0.447715 12.1479 -5.92389e-07 12.7002 -5.68248e-07L24.7002 -4.37114e-08C25.2525 -1.95703e-08 25.7002 0.447716 25.7002 1L25.7002 20.0394C25.7002 20.8561 24.7742 21.3284 24.1131 20.8489Z" fill="#26486C" />
                              <foreignObject x={-1} y="-0.699951" width="25.4004" height="35.4424"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2.5px)', clipPath: 'url(#bgblur_0_181_2144_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter0_d_181_2144)" data-figma-bg-blur-radius={5}>
                                 <path d="M17.1131 25.8489L12.2873 22.3489C11.9371 22.0949 11.4633 22.0949 11.1131 22.3489L6.28731 25.8489C5.6262 26.3284 4.7002 25.8561 4.7002 25.0394L4.7002 6C4.7002 5.44771 5.14791 5 5.7002 5L17.7002 5C18.2525 5 18.7002 5.44772 18.7002 6L18.7002 25.0394C18.7002 25.8561 17.7742 26.3284 17.1131 25.8489Z" fill="url(#paint0_linear_181_2144)" shapeRendering="crispEdges" />
                                 <path d="M19.0498 25.0391C19.0498 26.1416 17.7997 26.7791 16.9072 26.1318L12.082 22.6318C11.8544 22.4668 11.546 22.4668 11.3184 22.6318L6.49316 26.1318C5.60066 26.7791 4.35059 26.1416 4.35059 25.0391L4.35059 6C4.35059 5.25442 4.95461 4.65039 5.7002 4.65039L17.7002 4.65039C18.4458 4.65039 19.0498 5.25442 19.0498 6L19.0498 25.0391Z" stroke="url(#paint1_linear_181_2144)" strokeWidth="0.7" shapeRendering="crispEdges" />
                              </g>
                              <g filter="url(#filter1_di_181_2144)">
                                 <path d="M12.2002 10.2941C12.2002 10.4046 12.2897 10.4941 12.4002 10.4941H14.5002C14.6107 10.4941 14.7002 10.5837 14.7002 10.6941V11.2941C14.7002 11.4046 14.6107 11.4941 14.5002 11.4941H12.4002C12.2897 11.4941 12.2002 11.5837 12.2002 11.6941V13.8C12.2002 13.9105 12.1107 14 12.0002 14H11.4002C11.2897 14 11.2002 13.9105 11.2002 13.8V11.6941C11.2002 11.5837 11.1107 11.4941 11.0002 11.4941H8.9002C8.78974 11.4941 8.7002 11.4046 8.7002 11.2941V10.6941C8.7002 10.5837 8.78974 10.4941 8.9002 10.4941H11.0002C11.1107 10.4941 11.2002 10.4046 11.2002 10.2941V8.2C11.2002 8.08954 11.2897 8 11.4002 8H12.0002C12.1107 8 12.2002 8.08954 12.2002 8.2V10.2941Z" fill="url(#paint2_linear_181_2144)" shapeRendering="crispEdges" />
                              </g>
                              <defs>
                                 <filter id="filter0_d_181_2144" x={-1} y="-0.699951" width="25.4004" height="35.4424" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                    <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                    <feOffset dy={4} />
                                    <feGaussianBlur stdDeviation={2} />
                                    <feComposite in2="hardAlpha" operator="out" />
                                    <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2144" />
                                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2144" result="shape" />
                                 </filter>
                                 <clipPath id="bgblur_0_181_2144_clip_path" transform="translate(1 0.699951)"><path d="M17.1131 25.8489L12.2873 22.3489C11.9371 22.0949 11.4633 22.0949 11.1131 22.3489L6.28731 25.8489C5.6262 26.3284 4.7002 25.8561 4.7002 25.0394L4.7002 6C4.7002 5.44771 5.14791 5 5.7002 5L17.7002 5C18.2525 5 18.7002 5.44772 18.7002 6L18.7002 25.0394C18.7002 25.8561 17.7742 26.3284 17.1131 25.8489Z" />
                                 </clipPath><filter id="filter1_di_181_2144" x="7.2002" y="7.5" width={9} height="10.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                    <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                    <feOffset dy={1} />
                                    <feGaussianBlur stdDeviation="0.75" />
                                    <feComposite in2="hardAlpha" operator="out" />
                                    <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2144" />
                                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2144" result="shape" />
                                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                    <feOffset dy={8} />
                                    <feGaussianBlur stdDeviation={2} />
                                    <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                    <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                    <feBlend mode="normal" in2="shape" result="effect2_innerShadow_181_2144" />
                                 </filter>
                                 <linearGradient id="paint0_linear_181_2144" x1="3.3002" y1="1.7" x2="25.6429" y2="16.5644" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="white" stopOpacity="0.2" />
                                    <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                 </linearGradient>
                                 <linearGradient id="paint1_linear_181_2144" x1="3.3002" y1="24.8" x2="23.2394" y2="14.177" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="white" stopOpacity={0} />
                                    <stop offset={1} stopColor="white" />
                                 </linearGradient>
                                 <linearGradient id="paint2_linear_181_2144" x1="7.8002" y1="14.6" x2="14.7002" y2={8} gradientUnits="userSpaceOnUse">
                                    <stop stopColor="white" stopOpacity="0.2" />
                                    <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                 </linearGradient>
                              </defs>
                           </svg>
                           <p className='text-[13px] xl:text-[16px] text-[#71829A]'>В избранное</p>
                        </div>

                        {/* + / - control */}
                        {(item?.category?.id == 6 && (
                           <>
                              {count > 0 ? (
                                 <div className="flex items-center justify-between w-full bg-[#106FFF] duration-300 hover:bg-[#106FFF] rounded-[10px] sm:rounded-[15px] px-2 h-[59px] xl:h-[65px] laptop:h-[75px]">
                                    <button
                                       onClick={() => removeProduct(item.id, selectedMemory?.id, null, null)}
                                       className="p-1 rounded-full hover:bg-gray-200 group transition cursor-pointer"
                                    >
                                       <Minus className="w-4 h-4 text-white group-hover:text-black" />
                                    </button>
                                    <span className="font-semibold text-[14px] text-white">
                                       {getCount(selectedProducts, item.id, selectedMemory?.id)}
                                    </span>
                                    <button
                                       onClick={() => addProduct(item, selectedMemory, selectedColor, selectedSimType)}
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
                                       <g filter="url(#filter0_f_181_2153)">
                                          <path d="M18.5157 18.5C23.0593 18.5 11.8765 20.261 15.0894 22.1364C18.3022 24.0117 15.0894 24.5751 15.0894 27.2273C15.0894 29.8794 33.8424 33.6957 30.6296 35.5711C27.4168 37.4464 23.0593 38.5 18.5157 38.5L15.0894 38.5L15.0894 42.5L18.5157 42.5C24.8767 42.5 30.9772 41.025 35.4752 38.3995C39.9731 35.774 42.5 32.213 42.5 28.5C42.5 24.787 39.9731 21.226 35.4752 18.6005C30.9772 15.975 24.8767 14.5 18.5157 14.5L15.0894 14.5L15.0894 18.5L18.5157 18.5Z" stroke="#26486C" />
                                       </g>
                                       <path d="M23.25 22.375C23.25 21.2147 23.7109 20.1019 24.5314 19.2814C25.3519 18.4609 26.4647 18 27.625 18C28.7853 18 29.8981 18.4609 30.7186 19.2814C31.5391 20.1019 32 21.2147 32 22.375V23.25H33.75V22.375C33.75 20.7505 33.1047 19.1926 31.956 18.044C30.8074 16.8953 29.2495 16.25 27.625 16.25C26.0005 16.25 24.4426 16.8953 23.294 18.044C22.1453 19.1926 21.5 20.7505 21.5 22.375V23.25H23.25V22.375Z" stroke="#26486C" strokeWidth={2} />
                                       <foreignObject x="12.25" y="17.5" width="30.3398" height="29.5"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_181_2153_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter1_d_181_2153)" data-figma-bg-blur-radius={4}>
                                          <path d="M17.6259 23.8345C17.6974 23.1925 18.003 22.5994 18.4845 22.1687C18.9659 21.738 19.5892 21.4999 20.2351 21.5H34.6026C35.2483 21.5003 35.8712 21.7386 36.3522 22.1693C36.8332 22.6 37.1387 23.1928 37.2101 23.8345L38.5734 36.0845C38.6142 36.4515 38.5772 36.823 38.4647 37.1747C38.3522 37.5264 38.1668 37.8504 37.9205 38.1256C37.6743 38.4007 37.3727 38.6208 37.0356 38.7715C36.6985 38.9222 36.3334 39.0001 35.9641 39H18.8736C18.5045 38.9998 18.1396 38.9218 17.8027 38.771C17.4658 38.6202 17.1644 38.4001 16.9184 38.1249C16.6723 37.8498 16.487 37.5259 16.3746 37.1743C16.2623 36.8227 16.2253 36.4513 16.2661 36.0845L17.6259 23.8345Z" fill="url(#paint0_linear_181_2153)" shapeRendering="crispEdges" />
                                          <path d="M20.2354 22H34.6025C35.1251 22.0003 35.6292 22.1934 36.0186 22.542C36.4079 22.8906 36.655 23.3703 36.7129 23.8896L38.0762 36.1396C38.1093 36.4367 38.0793 36.7377 37.9883 37.0225C37.8972 37.3071 37.7472 37.5693 37.5479 37.792C37.3486 38.0147 37.1049 38.1935 36.832 38.3154C36.5591 38.4374 36.2628 38.5 35.9639 38.5H18.874C18.5752 38.4998 18.2796 38.4365 18.0068 38.3145C17.7342 38.1924 17.4901 38.0146 17.291 37.792C17.0919 37.5693 16.9416 37.307 16.8506 37.0225C16.7596 36.7378 16.7296 36.4366 16.7627 36.1396L18.123 23.8896C18.181 23.3701 18.4278 22.8896 18.8174 22.541C19.2071 22.1923 19.7124 21.9999 20.2354 22Z" stroke="url(#paint1_linear_181_2153)" shapeRendering="crispEdges" />
                                       </g>
                                       <g filter="url(#filter2_di_181_2153)">
                                          <circle cx="23.25" cy="26.75" r="1.75" fill="url(#paint2_linear_181_2153)" shapeRendering="crispEdges" />
                                       </g>
                                       <g filter="url(#filter3_di_181_2153)">
                                          <circle cx={32} cy="26.75" r="1.75" fill="url(#paint3_linear_181_2153)" shapeRendering="crispEdges" />
                                       </g>
                                       <defs>
                                          <filter id="filter0_f_181_2153" x={0} y={0} width={57} height={57} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                                             <feGaussianBlur stdDeviation={7} result="effect1_foregroundBlur_181_2153" />
                                          </filter>
                                          <filter id="filter1_d_181_2153" x="12.25" y="17.5" width="30.3398" height="29.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={4} />
                                             <feGaussianBlur stdDeviation={2} />
                                             <feComposite in2="hardAlpha" operator="out" />
                                             <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2153" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2153" result="shape" />
                                          </filter>
                                          <clipPath id="bgblur_0_181_2153_clip_path" transform="translate(-12.25 -17.5)"><path d="M17.6259 23.8345C17.6974 23.1925 18.003 22.5994 18.4845 22.1687C18.9659 21.738 19.5892 21.4999 20.2351 21.5H34.6026C35.2483 21.5003 35.8712 21.7386 36.3522 22.1693C36.8332 22.6 37.1387 23.1928 37.2101 23.8345L38.5734 36.0845C38.6142 36.4515 38.5772 36.823 38.4647 37.1747C38.3522 37.5264 38.1668 37.8504 37.9205 38.1256C37.6743 38.4007 37.3727 38.6208 37.0356 38.7715C36.6985 38.9222 36.3334 39.0001 35.9641 39H18.8736C18.5045 38.9998 18.1396 38.9218 17.8027 38.771C17.4658 38.6202 17.1644 38.4001 16.9184 38.1249C16.6723 37.8498 16.487 37.5259 16.3746 37.1743C16.2623 36.8227 16.2253 36.4513 16.2661 36.0845L17.6259 23.8345Z" />
                                          </clipPath><filter id="filter2_di_181_2153" x={20} y="24.5" width="6.5" height="6.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={1} />
                                             <feGaussianBlur stdDeviation="0.75" />
                                             <feComposite in2="hardAlpha" operator="out" />
                                             <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2153" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2153" result="shape" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={8} />
                                             <feGaussianBlur stdDeviation={2} />
                                             <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                             <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="shape" result="effect2_innerShadow_181_2153" />
                                          </filter>
                                          <filter id="filter3_di_181_2153" x="28.75" y="24.5" width="6.5" height="6.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={1} />
                                             <feGaussianBlur stdDeviation="0.75" />
                                             <feComposite in2="hardAlpha" operator="out" />
                                             <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2153" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2153" result="shape" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={8} />
                                             <feGaussianBlur stdDeviation={2} />
                                             <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                             <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="shape" result="effect2_innerShadow_181_2153" />
                                          </filter>
                                          <linearGradient id="paint0_linear_181_2153" x1="12.8991" y1="40.75" x2="32.6488" y2="16.6347" gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity="0.2" />
                                             <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                          </linearGradient>
                                          <linearGradient id="paint1_linear_181_2153" x1="36.3556" y1="40.75" x2="21.6814" y2="18.3754" gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity={0} />
                                             <stop offset={1} stopColor="white" />
                                          </linearGradient>
                                          <linearGradient id="paint2_linear_181_2153" x1="20.975" y1="28.85" x2={25} y2={25} gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity="0.2" />
                                             <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                          </linearGradient>
                                          <linearGradient id="paint3_linear_181_2153" x1="29.725" y1="28.85" x2="33.75" y2={25} gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity="0.2" />
                                             <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                          </linearGradient>
                                       </defs>
                                    </svg>
                                    В корзину
                                 </button>
                              )}
                           </>
                        )) || item?.category?.id < 3 ? (
                           <>
                              {count > 0 ? (
                                 <div className="flex items-center justify-between w-full bg-[#106FFF] duration-300 hover:bg-[#106FFF] rounded-[10px] sm:rounded-[15px] px-2 h-[59px] xl:h-[65px] laptop:h-[75px]">
                                    <button
                                       onClick={() => removeProduct(item?.id, selectedMemory?.id, selectedSimType?.simTypeId)}
                                       className="p-1 rounded-full hover:bg-gray-200 group transition cursor-pointer"
                                    >
                                       <Minus className="w-4 h-4 text-white group-hover:text-black" />
                                    </button>
                                    <span className="font-semibold text-[14px] text-white">
                                       {getCount(selectedProducts, item?.id, selectedMemory?.id, selectedSimType?.simTypeId)}
                                    </span>
                                    <button
                                       onClick={() => addProduct(item, getSelectedVariant(), selectedColor, selectedSimType)}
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
                                
                                 hover:bg-[#106FFF] 
                                 hover:border-none 
                                 hover:backdrop-blur-none 
                                 hover:shadow-none
                                 ${(!selectedMemory || !(selectedVariant?.isAvailable && (selectedVariant?.price > 0 ? true : (selectedVariant?.selectedSimType && selectedVariant?.selectedSimType?.price > 0)))) ? 'opacity-50 cursor-not-allowed bg-rose-300 hover:bg-rose-600' : styles.active}
                              `}
                                    onClick={handleAddToCart}
                                    disabled={!selectedMemory || !(selectedVariant?.isAvailable && (selectedVariant?.price > 0 ? true : (selectedVariant?.selectedSimType && selectedVariant?.selectedSimType?.price > 0)))}
                                 >
                                    <svg width={57} height={57} viewBox="0 0 57 57" fill="none" xmlns="http://www.w3.org/2000/svg">
                                       <g filter="url(#filter0_f_181_2153)">
                                          <path d="M18.5157 18.5C23.0593 18.5 11.8765 20.261 15.0894 22.1364C18.3022 24.0117 15.0894 24.5751 15.0894 27.2273C15.0894 29.8794 33.8424 33.6957 30.6296 35.5711C27.4168 37.4464 23.0593 38.5 18.5157 38.5L15.0894 38.5L15.0894 42.5L18.5157 42.5C24.8767 42.5 30.9772 41.025 35.4752 38.3995C39.9731 35.774 42.5 32.213 42.5 28.5C42.5 24.787 39.9731 21.226 35.4752 18.6005C30.9772 15.975 24.8767 14.5 18.5157 14.5L15.0894 14.5L15.0894 18.5L18.5157 18.5Z" stroke="#26486C" />
                                       </g>
                                       <path d="M23.25 22.375C23.25 21.2147 23.7109 20.1019 24.5314 19.2814C25.3519 18.4609 26.4647 18 27.625 18C28.7853 18 29.8981 18.4609 30.7186 19.2814C31.5391 20.1019 32 21.2147 32 22.375V23.25H33.75V22.375C33.75 20.7505 33.1047 19.1926 31.956 18.044C30.8074 16.8953 29.2495 16.25 27.625 16.25C26.0005 16.25 24.4426 16.8953 23.294 18.044C22.1453 19.1926 21.5 20.7505 21.5 22.375V23.25H23.25V22.375Z" stroke="#26486C" strokeWidth={2} />
                                       <foreignObject x="12.25" y="17.5" width="30.3398" height="29.5"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_181_2153_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter1_d_181_2153)" data-figma-bg-blur-radius={4}>
                                          <path d="M17.6259 23.8345C17.6974 23.1925 18.003 22.5994 18.4845 22.1687C18.9659 21.738 19.5892 21.4999 20.2351 21.5H34.6026C35.2483 21.5003 35.8712 21.7386 36.3522 22.1693C36.8332 22.6 37.1387 23.1928 37.2101 23.8345L38.5734 36.0845C38.6142 36.4515 38.5772 36.823 38.4647 37.1747C38.3522 37.5264 38.1668 37.8504 37.9205 38.1256C37.6743 38.4007 37.3727 38.6208 37.0356 38.7715C36.6985 38.9222 36.3334 39.0001 35.9641 39H18.8736C18.5045 38.9998 18.1396 38.9218 17.8027 38.771C17.4658 38.6202 17.1644 38.4001 16.9184 38.1249C16.6723 37.8498 16.487 37.5259 16.3746 37.1743C16.2623 36.8227 16.2253 36.4513 16.2661 36.0845L17.6259 23.8345Z" fill="url(#paint0_linear_181_2153)" shapeRendering="crispEdges" />
                                          <path d="M20.2354 22H34.6025C35.1251 22.0003 35.6292 22.1934 36.0186 22.542C36.4079 22.8906 36.655 23.3703 36.7129 23.8896L38.0762 36.1396C38.1093 36.4367 38.0793 36.7377 37.9883 37.0225C37.8972 37.3071 37.7472 37.5693 37.5479 37.792C37.3486 38.0147 37.1049 38.1935 36.832 38.3154C36.5591 38.4374 36.2628 38.5 35.9639 38.5H18.874C18.5752 38.4998 18.2796 38.4365 18.0068 38.3145C17.7342 38.1924 17.4901 38.0146 17.291 37.792C17.0919 37.5693 16.9416 37.307 16.8506 37.0225C16.7596 36.7378 16.7296 36.4366 16.7627 36.1396L18.123 23.8896C18.181 23.3701 18.4278 22.8896 18.8174 22.541C19.2071 22.1923 19.7124 21.9999 20.2354 22Z" stroke="url(#paint1_linear_181_2153)" shapeRendering="crispEdges" />
                                       </g>
                                       <g filter="url(#filter2_di_181_2153)">
                                          <circle cx="23.25" cy="26.75" r="1.75" fill="url(#paint2_linear_181_2153)" shapeRendering="crispEdges" />
                                       </g>
                                       <g filter="url(#filter3_di_181_2153)">
                                          <circle cx={32} cy="26.75" r="1.75" fill="url(#paint3_linear_181_2153)" shapeRendering="crispEdges" />
                                       </g>
                                       <defs>
                                          <filter id="filter0_f_181_2153" x={0} y={0} width={57} height={57} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                                             <feGaussianBlur stdDeviation={7} result="effect1_foregroundBlur_181_2153" />
                                          </filter>
                                          <filter id="filter1_d_181_2153" x="12.25" y="17.5" width="30.3398" height="29.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={4} />
                                             <feGaussianBlur stdDeviation={2} />
                                             <feComposite in2="hardAlpha" operator="out" />
                                             <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2153" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2153" result="shape" />
                                          </filter>
                                          <clipPath id="bgblur_0_181_2153_clip_path" transform="translate(-12.25 -17.5)"><path d="M17.6259 23.8345C17.6974 23.1925 18.003 22.5994 18.4845 22.1687C18.9659 21.738 19.5892 21.4999 20.2351 21.5H34.6026C35.2483 21.5003 35.8712 21.7386 36.3522 22.1693C36.8332 22.6 37.1387 23.1928 37.2101 23.8345L38.5734 36.0845C38.6142 36.4515 38.5772 36.823 38.4647 37.1747C38.3522 37.5264 38.1668 37.8504 37.9205 38.1256C37.6743 38.4007 37.3727 38.6208 37.0356 38.7715C36.6985 38.9222 36.3334 39.0001 35.9641 39H18.8736C18.5045 38.9998 18.1396 38.9218 17.8027 38.771C17.4658 38.6202 17.1644 38.4001 16.9184 38.1249C16.6723 37.8498 16.487 37.5259 16.3746 37.1743C16.2623 36.8227 16.2253 36.4513 16.2661 36.0845L17.6259 23.8345Z" />
                                          </clipPath><filter id="filter2_di_181_2153" x={20} y="24.5" width="6.5" height="6.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={1} />
                                             <feGaussianBlur stdDeviation="0.75" />
                                             <feComposite in2="hardAlpha" operator="out" />
                                             <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2153" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2153" result="shape" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={8} />
                                             <feGaussianBlur stdDeviation={2} />
                                             <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                             <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="shape" result="effect2_innerShadow_181_2153" />
                                          </filter>
                                          <filter id="filter3_di_181_2153" x="28.75" y="24.5" width="6.5" height="6.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={1} />
                                             <feGaussianBlur stdDeviation="0.75" />
                                             <feComposite in2="hardAlpha" operator="out" />
                                             <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2153" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2153" result="shape" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={8} />
                                             <feGaussianBlur stdDeviation={2} />
                                             <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                             <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="shape" result="effect2_innerShadow_181_2153" />
                                          </filter>
                                          <linearGradient id="paint0_linear_181_2153" x1="12.8991" y1="40.75" x2="32.6488" y2="16.6347" gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity="0.2" />
                                             <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                          </linearGradient>
                                          <linearGradient id="paint1_linear_181_2153" x1="36.3556" y1="40.75" x2="21.6814" y2="18.3754" gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity={0} />
                                             <stop offset={1} stopColor="white" />
                                          </linearGradient>
                                          <linearGradient id="paint2_linear_181_2153" x1="20.975" y1="28.85" x2={25} y2={25} gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity="0.2" />
                                             <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                          </linearGradient>
                                          <linearGradient id="paint3_linear_181_2153" x1="29.725" y1="28.85" x2="33.75" y2={25} gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity="0.2" />
                                             <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                          </linearGradient>
                                       </defs>
                                    </svg>
                                    В корзину
                                 </button>
                              )}
                           </>
                        ) : (
                           <>
                              {count > 0 ? (
                                 <div className="flex items-center justify-between w-full bg-[#106FFF] duration-300 hover:bg-[#106FFF] rounded-[10px] sm:rounded-[15px] px-2 h-[59px] xl:h-[65px] laptop:h-[75px]">
                                    <button
                                       onClick={handleRemoveUniversal}
                                       className="p-1 rounded-full hover:bg-gray-200 group transition cursor-pointer"
                                    >
                                       <Minus className="w-4 h-4 text-white group-hover:text-black" />
                                    </button>
                                    <span className="font-semibold text-[14px] text-white">
                                       {getProductCount()}
                                    </span>
                                    <button
                                       onClick={() => addProduct(item, selectedMemory, selectedColor, selectedSimType)}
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
                                       <g filter="url(#filter0_f_181_2153)">
                                          <path d="M18.5157 18.5C23.0593 18.5 11.8765 20.261 15.0894 22.1364C18.3022 24.0117 15.0894 24.5751 15.0894 27.2273C15.0894 29.8794 33.8424 33.6957 30.6296 35.5711C27.4168 37.4464 23.0593 38.5 18.5157 38.5L15.0894 38.5L15.0894 42.5L18.5157 42.5C24.8767 42.5 30.9772 41.025 35.4752 38.3995C39.9731 35.774 42.5 32.213 42.5 28.5C42.5 24.787 39.9731 21.226 35.4752 18.6005C30.9772 15.975 24.8767 14.5 18.5157 14.5L15.0894 14.5L15.0894 18.5L18.5157 18.5Z" stroke="#26486C" />
                                       </g>
                                       <path d="M23.25 22.375C23.25 21.2147 23.7109 20.1019 24.5314 19.2814C25.3519 18.4609 26.4647 18 27.625 18C28.7853 18 29.8981 18.4609 30.7186 19.2814C31.5391 20.1019 32 21.2147 32 22.375V23.25H33.75V22.375C33.75 20.7505 33.1047 19.1926 31.956 18.044C30.8074 16.8953 29.2495 16.25 27.625 16.25C26.0005 16.25 24.4426 16.8953 23.294 18.044C22.1453 19.1926 21.5 20.7505 21.5 22.375V23.25H23.25V22.375Z" stroke="#26486C" strokeWidth={2} />
                                       <foreignObject x="12.25" y="17.5" width="30.3398" height="29.5"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_181_2153_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter1_d_181_2153)" data-figma-bg-blur-radius={4}>
                                          <path d="M17.6259 23.8345C17.6974 23.1925 18.003 22.5994 18.4845 22.1687C18.9659 21.738 19.5892 21.4999 20.2351 21.5H34.6026C35.2483 21.5003 35.8712 21.7386 36.3522 22.1693C36.8332 22.6 37.1387 23.1928 37.2101 23.8345L38.5734 36.0845C38.6142 36.4515 38.5772 36.823 38.4647 37.1747C38.3522 37.5264 38.1668 37.8504 37.9205 38.1256C37.6743 38.4007 37.3727 38.6208 37.0356 38.7715C36.6985 38.9222 36.3334 39.0001 35.9641 39H18.8736C18.5045 38.9998 18.1396 38.9218 17.8027 38.771C17.4658 38.6202 17.1644 38.4001 16.9184 38.1249C16.6723 37.8498 16.487 37.5259 16.3746 37.1743C16.2623 36.8227 16.2253 36.4513 16.2661 36.0845L17.6259 23.8345Z" fill="url(#paint0_linear_181_2153)" shapeRendering="crispEdges" />
                                          <path d="M20.2354 22H34.6025C35.1251 22.0003 35.6292 22.1934 36.0186 22.542C36.4079 22.8906 36.655 23.3703 36.7129 23.8896L38.0762 36.1396C38.1093 36.4367 38.0793 36.7377 37.9883 37.0225C37.8972 37.3071 37.7472 37.5693 37.5479 37.792C37.3486 38.0147 37.1049 38.1935 36.832 38.3154C36.5591 38.4374 36.2628 38.5 35.9639 38.5H18.874C18.5752 38.4998 18.2796 38.4365 18.0068 38.3145C17.7342 38.1924 17.4901 38.0146 17.291 37.792C17.0919 37.5693 16.9416 37.307 16.8506 37.0225C16.7596 36.7378 16.7296 36.4366 16.7627 36.1396L18.123 23.8896C18.181 23.3701 18.4278 22.8896 18.8174 22.541C19.2071 22.1923 19.7124 21.9999 20.2354 22Z" stroke="url(#paint1_linear_181_2153)" shapeRendering="crispEdges" />
                                       </g>
                                       <g filter="url(#filter2_di_181_2153)">
                                          <circle cx="23.25" cy="26.75" r="1.75" fill="url(#paint2_linear_181_2153)" shapeRendering="crispEdges" />
                                       </g>
                                       <g filter="url(#filter3_di_181_2153)">
                                          <circle cx={32} cy="26.75" r="1.75" fill="url(#paint3_linear_181_2153)" shapeRendering="crispEdges" />
                                       </g>
                                       <defs>
                                          <filter id="filter0_f_181_2153" x={0} y={0} width={57} height={57} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                                             <feGaussianBlur stdDeviation={7} result="effect1_foregroundBlur_181_2153" />
                                          </filter>
                                          <filter id="filter1_d_181_2153" x="12.25" y="17.5" width="30.3398" height="29.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={4} />
                                             <feGaussianBlur stdDeviation={2} />
                                             <feComposite in2="hardAlpha" operator="out" />
                                             <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2153" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2153" result="shape" />
                                          </filter>
                                          <clipPath id="bgblur_0_181_2153_clip_path" transform="translate(-12.25 -17.5)"><path d="M17.6259 23.8345C17.6974 23.1925 18.003 22.5994 18.4845 22.1687C18.9659 21.738 19.5892 21.4999 20.2351 21.5H34.6026C35.2483 21.5003 35.8712 21.7386 36.3522 22.1693C36.8332 22.6 37.1387 23.1928 37.2101 23.8345L38.5734 36.0845C38.6142 36.4515 38.5772 36.823 38.4647 37.1747C38.3522 37.5264 38.1668 37.8504 37.9205 38.1256C37.6743 38.4007 37.3727 38.6208 37.0356 38.7715C36.6985 38.9222 36.3334 39.0001 35.9641 39H18.8736C18.5045 38.9998 18.1396 38.9218 17.8027 38.771C17.4658 38.6202 17.1644 38.4001 16.9184 38.1249C16.6723 37.8498 16.487 37.5259 16.3746 37.1743C16.2623 36.8227 16.2253 36.4513 16.2661 36.0845L17.6259 23.8345Z" />
                                          </clipPath><filter id="filter2_di_181_2153" x={20} y="24.5" width="6.5" height="6.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={1} />
                                             <feGaussianBlur stdDeviation="0.75" />
                                             <feComposite in2="hardAlpha" operator="out" />
                                             <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2153" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2153" result="shape" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={8} />
                                             <feGaussianBlur stdDeviation={2} />
                                             <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                             <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="shape" result="effect2_innerShadow_181_2153" />
                                          </filter>
                                          <filter id="filter3_di_181_2153" x="28.75" y="24.5" width="6.5" height="6.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                             <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={1} />
                                             <feGaussianBlur stdDeviation="0.75" />
                                             <feComposite in2="hardAlpha" operator="out" />
                                             <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_181_2153" />
                                             <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_181_2153" result="shape" />
                                             <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                             <feOffset dy={8} />
                                             <feGaussianBlur stdDeviation={2} />
                                             <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                             <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                             <feBlend mode="normal" in2="shape" result="effect2_innerShadow_181_2153" />
                                          </filter>
                                          <linearGradient id="paint0_linear_181_2153" x1="12.8991" y1="40.75" x2="32.6488" y2="16.6347" gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity="0.2" />
                                             <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                          </linearGradient>
                                          <linearGradient id="paint1_linear_181_2153" x1="36.3556" y1="40.75" x2="21.6814" y2="18.3754" gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity={0} />
                                             <stop offset={1} stopColor="white" />
                                          </linearGradient>
                                          <linearGradient id="paint2_linear_181_2153" x1="20.975" y1="28.85" x2={25} y2={25} gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity="0.2" />
                                             <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                          </linearGradient>
                                          <linearGradient id="paint3_linear_181_2153" x1="29.725" y1="28.85" x2="33.75" y2={25} gradientUnits="userSpaceOnUse">
                                             <stop stopColor="white" stopOpacity="0.2" />
                                             <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                          </linearGradient>
                                       </defs>
                                    </svg>
                                    В корзину
                                 </button>
                              )}
                           </>
                        )}
                     </div>
                  </div>
               </div>
            </div>

            <Tabs id="tabs" item={item} activeTab={activeTab} setActiveTab={setActiveTab} tabs={tabs} selectedVariant={selectedVariant} />
         </div>

         <Help />
      </div >
   )
}

export default Main