// Updated ProductCart component with trade-in form
"use client"
import React, { useState } from 'react'
import ProductImageSwiper from './image-slider'
import Saved, { CartMob, Saved2 } from './saved'
import { styles } from '../helpers/helpers'
import { useProductStore } from '../store/use-product'
import { useCartStore } from '../store/useCartStore'
import { Minus, Plus } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import TradeInForm, { useTradeInModal } from './TradeInForm'
import TradeInModal from './TradeInForm'

const ProductCart = ({ item }) => {
    // Modal state
    const [isTradeInModalOpen, setIsTradeInModalOpen] = useState(false);
    const { open: openTradeInModal } = useTradeInModal();

    const { addProduct, removeProduct, selectedProducts } = useProductStore()
    const { products, toggleProduct: addProductToCart } = useCartStore();

    const getAllProductImages = () => {
        if (!item?.variants || item.variants.length === 0) {
            return [];
        }

        const allImages = [];
        item.variants.forEach(variant => {
            if (variant.images && variant.images.length > 0) {
                allImages.push(...variant.images);
            }
        });

        const uniqueImages = allImages.filter((image, index, self) =>
            index === self.findIndex((img) => img.path === image.path)
        );

        return uniqueImages;
    };

    const productImages = getAllProductImages();

    // Cartda bor-yo‘qligini tekshirish
    const isInCart = products.some((p) => p.id === item.id);

    const productInCart = selectedProducts.find(p => p.product.id === item.id)
    const count = productInCart?.count ?? 0

    /* ---------------- PRICE (ProductCardMain dan olingan) ---------------- */
    const MIN_VALID_PRICE = 500; // minimal valid price
    const CATEGORY_WITH_MIN_LIMIT = [1, 2]; // faqat shu kategoriyalarda limit ishlaydi

    const getMinPrice = (item) => {
        const variants = item?.variants ?? [];
        if (!variants.length) return 0;

        // categoryId 1 yoki 2 bo'lsa, min limitni qo'llaymiz
        const useMinLimit = CATEGORY_WITH_MIN_LIMIT.includes(item.categoryId);

        const prices = variants.flatMap((variant) => {
            // 1. sotuvda bo'lmagan variantni skip
            if (!variant?.isAvailable) return [];

            // 2. simTypes bo‘lsa
            if (variant.simTypes?.length) {
                const simPrices = variant.simTypes
                    .map((s) => Number(s.price))
                    .filter((p) => (useMinLimit ? p >= MIN_VALID_PRICE : p > 0));

                if (simPrices.length) return simPrices;
            }

            // 3. fallback: variant.price
            const basePrice = Number(variant.price);
            if (useMinLimit) {
                return basePrice >= MIN_VALID_PRICE ? [basePrice] : [];
            } else {
                return basePrice > 0 ? [basePrice] : [];
            }
        });

        return prices.length ? Math.min(...prices) : 0;
    };

    /* ---------------- DISCOUNT ---------------- */
    const discount = Math.max(
        ...((item?.variants ?? [])
            .map(v => Number(v?.discount))
            .filter(d => d > 0)),
        0
    );

    // Old price ni hisoblash (agar discount bo'lsa)
    const minPrice = getMinPrice(item);
    const oldPrice = discount > 0 && minPrice > 0
        ? Math.round(minPrice / (1 - discount / 100))
        : null;

    const variantId = productInCart?.selectedVariant?.id ?? null;
    const simTypeId =
        productInCart?.selectedSimtype?.simTypeId ??
        productInCart?.selectedSimtype?.simType?.id ??
        null;

    return (
        <div className='w-full rounded-[10px] xl:rounded-[15px] bg-[#f5f5f5] p-[5px] xl:p-2.5 space-y-2.5 xl:space-y-[15px]'>
            <Link href={`/product/${item?.slug}`} className="w-full relative rounded-[10px] xl:h-[286px] ">
                <ProductImageSwiper images={productImages} />

                {/* BADGES */}
                <div className="absolute top-[8px] left-[8px] z-20 flex gap-[4px]">
                    {item?.isHit && (
                        <div className="h-[26px] px-2 bg-green rounded-[8px] flex items-center text-white text-[12px] font-semibold">
                            Хит
                        </div>
                    )}
                    {discount > 0 && (
                        <div className="h-[26px] px-2 bg-[#A978FA] rounded-[8px] flex items-center text-white text-[12px] font-semibold">
                            -{discount}%
                        </div>
                    )}
                </div>
            </Link>

            <Link href={`/product/${item?.slug}`} className='text-[14px] xl:text-[16px] leading-[130%] mt-1 xl:mt-2 text-[#141615] h-[38px] xl:h-[43px] max-w-[268px] line-clamp-2'>
                {item?.title}
            </Link>

            <div className="flex items-center gap-1 xxs:gap-2.5 flex-wrap">
                {minPrice > 0 ? (
                    <>
                        <div className="flex gap-2 items-center">
                            <p className="text-[15px] xxs:text-[18px] sm:text-[22px] text-[#FF0B66] leading-[100%] font-bold">
                                {minPrice.toLocaleString('ru-RU')} ₽
                            </p>
                            {oldPrice && oldPrice > minPrice && (
                                <p className="text-[11px] sm:text-[14px] leading-[100%] text-gray-400 line-through">
                                    {oldPrice.toLocaleString('ru-RU')} ₽
                                </p>
                            )}
                        </div>
                        {Number(item?.variants?.[0]?.oldPrice) > 0 &&
                            Number(discount) <= 0 && (
                                <p className="text-[11px] sm:text-[14px] leading-[100%] text-gray-400 line-through">
                                    {Number(item.variants[0].oldPrice).toLocaleString('ru-RU')} ₽
                                </p>
                            )}
                    </>
                ) : (
                    <p className='text-[14px] text-gray-500'>нет в наличии</p>
                )}
            </div>

            <div className='w-full grid grid-cols-2 md:flex items-center gap-[5px] xl:gap-2.5 flex-row'>
                <div className='xl:flex hidden' onClick={() => {
                    addProductToCart(item, item?.variants[0], item?.variants[0]?.color)
                    toast.success('Товар успешно добавлен в избранное')
                }}>
                    <Saved2 inCart={isInCart} />
                </div>

                {/* + / - control */}
                {count > 0 ? (
                    <div className="flex items-center justify-between w-full bg-[#106FFF] duration-300 hover:bg-[#106FFF] rounded-[10px] sm:rounded-[15px] px-2 h-[50px] xl:h-[60px]">
                        <button
                            onClick={() => removeProduct(item.id, variantId, simTypeId)}
                            className="p-1 rounded-full hover:bg-gray-200 group transition cursor-pointer"
                        >
                            <Minus className="w-4 h-4 text-white group-hover:text-black" />
                        </button>
                        <span className="font-semibold text-[14px] text-white">{count}</span>
                        <button
                            onClick={() => addProduct(item)}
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
                            flex items-center justify-center gap-[15px]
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
                        `}
                        onClick={() => addProduct(item)}
                    >
                        <div>
                            <svg width={50} height={50} viewBox="0 0 57 57" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <g filter="url(#filter0_f_301_1187)">
                                    <path d="M18.5157 18.5C23.0593 18.5 11.8765 20.261 15.0894 22.1364C18.3022 24.0117 15.0894 24.5751 15.0894 27.2273C15.0894 29.8794 33.8424 33.6957 30.6296 35.5711C27.4168 37.4464 23.0593 38.5 18.5157 38.5L15.0894 38.5L15.0894 42.5L18.5157 42.5C24.8767 42.5 30.9772 41.025 35.4752 38.3995C39.9731 35.774 42.5 32.213 42.5 28.5C42.5 24.787 39.9731 21.226 35.4752 18.6005C30.9772 15.975 24.8767 14.5 18.5157 14.5L15.0894 14.5L15.0894 18.5L18.5157 18.5Z" stroke="#FF0B66" />
                                </g>
                                <path d="M23.25 22.375C23.25 21.2147 23.7109 20.1019 24.5314 19.2814C25.3519 18.4609 26.4647 18 27.625 18C28.7853 18 29.8981 18.4609 30.7186 19.2814C31.5391 20.1019 32 21.2147 32 22.375V23.25H33.75V22.375C33.75 20.7505 33.1047 19.1926 31.956 18.044C30.8074 16.8953 29.2495 16.25 27.625 16.25C26.0005 16.25 24.4426 16.8953 23.294 18.044C22.1453 19.1926 21.5 20.7505 21.5 22.375V23.25H23.25V22.375Z" stroke="#71829A" strokeWidth={2} />
                                <foreignObject x="12.25" y="17.5" width="30.3396" height="29.5"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_301_1187_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter1_d_301_1187)" data-figma-bg-blur-radius={4}>
                                    <path d="M17.6259 23.8345C17.6974 23.1925 18.003 22.5994 18.4845 22.1687C18.9659 21.738 19.5892 21.4999 20.2351 21.5H34.6026C35.2483 21.5003 35.8712 21.7386 36.3522 22.1693C36.8332 22.6 37.1387 23.1928 37.2101 23.8345L38.5734 36.0845C38.6142 36.4515 38.5772 36.823 38.4647 37.1747C38.3522 37.5264 38.1668 37.8504 37.9205 38.1256C37.6743 38.4007 37.3727 38.6208 37.0356 38.7715C36.6985 38.9222 36.3334 39.0001 35.9641 39H18.8736C18.5045 38.9998 18.1396 38.9218 17.8027 38.771C17.4658 38.6202 17.1644 38.4001 16.9184 38.1249C16.6723 37.8498 16.487 37.5259 16.3746 37.1743C16.2623 36.8227 16.2253 36.4513 16.2661 36.0845L17.6259 23.8345Z" fill="url(#paint0_linear_301_1187)" shapeRendering="crispEdges" />
                                    <path d="M20.2354 22H34.6025C35.1251 22.0003 35.6292 22.1934 36.0186 22.542C36.4079 22.8906 36.655 23.3703 36.7129 23.8896L38.0762 36.1396C38.1093 36.4367 38.0793 36.7377 37.9883 37.0225C37.8972 37.3071 37.7472 37.5693 37.5479 37.792C37.3486 38.0147 37.1049 38.1935 36.832 38.3154C36.5591 38.4374 36.2628 38.5 35.9639 38.5H18.874C18.5752 38.4998 18.2796 38.4365 18.0068 38.3145C17.7342 38.1924 17.4901 38.0146 17.291 37.792C17.0919 37.5693 16.9416 37.307 16.8506 37.0225C16.7596 36.7378 16.7296 36.4366 16.7627 36.1396L18.123 23.8896C18.181 23.3701 18.4278 22.8896 18.8174 22.541C19.2071 22.1923 19.7124 21.9999 20.2354 22Z" stroke="url(#paint1_linear_301_1187)" shapeRendering="crispEdges" />
                                </g>
                                <g filter="url(#filter2_di_301_1187)">
                                    <circle cx="23.25" cy="26.75" r="1.75" fill="url(#paint2_linear_301_1187)" shapeRendering="crispEdges" />
                                </g>
                                <g filter="url(#filter3_di_301_1187)">
                                    <circle cx={32} cy="26.75" r="1.75" fill="url(#paint3_linear_301_1187)" shapeRendering="crispEdges" />
                                </g>
                                <defs>
                                    <filter id="filter0_f_301_1187" x={0} y={0} width={57} height={57} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                        <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                        <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                                        <feGaussianBlur stdDeviation={7} result="effect1_foregroundBlur_301_1187" />
                                    </filter>
                                    <filter id="filter1_d_301_1187" x="12.25" y="17.5" width="30.3396" height="29.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                        <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                        <feOffset dy={4} />
                                        <feGaussianBlur stdDeviation={2} />
                                        <feComposite in2="hardAlpha" operator="out" />
                                        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_301_1187" />
                                        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_301_1187" result="shape" />
                                    </filter>
                                    <clipPath id="bgblur_0_301_1187_clip_path" transform="translate(-12.25 -17.5)"><path d="M17.6259 23.8345C17.6974 23.1925 18.003 22.5994 18.4845 22.1687C18.9659 21.738 19.5892 21.4999 20.2351 21.5H34.6026C35.2483 21.5003 35.8712 21.7386 36.3522 22.1693C36.8332 22.6 37.1387 23.1928 37.2101 23.8345L38.5734 36.0845C38.6142 36.4515 38.5772 36.823 38.4647 37.1747C38.3522 37.5264 38.1668 37.8504 37.9205 38.1256C37.6743 38.4007 37.3727 38.6208 37.0356 38.7715C36.6985 38.9222 36.3334 39.0001 35.9641 39H18.8736C18.5045 38.9998 18.1396 38.9218 17.8027 38.771C17.4658 38.6202 17.1644 38.4001 16.9184 38.1249C16.6723 37.8498 16.487 37.5259 16.3746 37.1743C16.2623 36.8227 16.2253 36.4513 16.2661 36.0845L17.6259 23.8345Z" />
                                    </clipPath><filter id="filter2_di_301_1187" x={20} y="24.5" width="6.5" height="6.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                        <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                        <feOffset dy={1} />
                                        <feGaussianBlur stdDeviation="0.75" />
                                        <feComposite in2="hardAlpha" operator="out" />
                                        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_301_1187" />
                                        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_301_1187" result="shape" />
                                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                        <feOffset dy={8} />
                                        <feGaussianBlur stdDeviation={2} />
                                        <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                        <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                        <feBlend mode="normal" in2="shape" result="effect2_innerShadow_301_1187" />
                                    </filter>
                                    <filter id="filter3_di_301_1187" x="28.75" y="24.5" width="6.5" height="6.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                        <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                        <feOffset dy={1} />
                                        <feGaussianBlur stdDeviation="0.75" />
                                        <feComposite in2="hardAlpha" operator="out" />
                                        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_301_1187" />
                                        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_301_1187" result="shape" />
                                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                        <feOffset dy={8} />
                                        <feGaussianBlur stdDeviation={2} />
                                        <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                        <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                        <feBlend mode="normal" in2="shape" result="effect2_innerShadow_301_1187" />
                                    </filter>
                                    <linearGradient id="paint0_linear_301_1187" x1="12.8991" y1="40.75" x2="32.6488" y2="16.6347" gradientUnits="userSpaceOnUse">
                                        <stop stopColor="white" stopOpacity="0.2" />
                                        <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                    </linearGradient>
                                    <linearGradient id="paint1_linear_301_1187" x1="36.3556" y1="40.75" x2="21.6814" y2="18.3754" gradientUnits="userSpaceOnUse">
                                        <stop stopColor="white" stopOpacity={0} />
                                        <stop offset={1} stopColor="white" />
                                    </linearGradient>
                                    <linearGradient id="paint2_linear_301_1187" x1="20.975" y1="28.85" x2={25} y2={25} gradientUnits="userSpaceOnUse">
                                        <stop stopColor="white" stopOpacity="0.2" />
                                        <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                    </linearGradient>
                                    <linearGradient id="paint3_linear_301_1187" x1="29.725" y1="28.85" x2="33.75" y2={25} gradientUnits="userSpaceOnUse">
                                        <stop stopColor="white" stopOpacity="0.2" />
                                        <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                        <span className='md:flex hidden'>
                            В корзину
                        </span>
                        <svg width={24} height={24} className='md:flex hidden' viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M13.8462 18.1539L20 12L13.8462 5.84619" stroke="white" strokeWidth={2} strokeLinecap="round" />
                            <path d="M20 12H4" stroke="white" strokeWidth={2} strokeLinecap="round" />
                        </svg>
                    </button>
                )}

                <div onClick={() => {
                    addProductToCart(item, item?.variants[0], item?.variants[0]?.color)
                    toast.success('Товар успешно добавлен в избранное')
                }} className={`bg-[#106FFF] w-full gap-2.5 xl:hidden justify-center h-[50px] rounded-[10px] ${styles.active} flex items-center group`}>
                    <div>
                        <svg width={26} className='min-w-[26px]' height={35} viewBox="0 0 26 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M24.1131 20.8489L19.2873 17.3489C18.9371 17.0949 18.4633 17.0949 18.1131 17.3489L13.2873 20.8489C12.6262 21.3284 11.7002 20.8561 11.7002 20.0394L11.7002 0.999999C11.7002 0.447715 12.1479 -5.92389e-07 12.7002 -5.68248e-07L24.7002 -4.37114e-08C25.2525 -1.95703e-08 25.7002 0.447716 25.7002 1L25.7002 20.0394C25.7002 20.8561 24.7742 21.3284 24.1131 20.8489Z" fill="#26486C" />
                            <foreignObject x={-1} y="-0.699951" width="25.4004" height="35.4424"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2.5px)', clipPath: 'url(#bgblur_0_74_5762_clip_path)', height: '100%', width: '100%' }} /></foreignObject>
                            <g filter="url(#filter0_d_74_5762)" data-figma-bg-blur-radius={5}>
                                <path d="M17.1131 25.8489L12.2873 22.3489C11.9371 22.0949 11.4633 22.0949 11.1131 22.3489L6.28731 25.8489C5.6262 26.3284 4.7002 25.8561 4.7002 25.0394L4.7002 6C4.7002 5.44771 5.14791 5 5.7002 5L17.7002 5C18.2525 5 18.7002 5.44772 18.7002 6L18.7002 25.0394C18.7002 25.8561 17.7742 26.3284 17.1131 25.8489Z" fill="url(#paint0_linear_74_5762)" shapeRendering="crispEdges" />
                                <path d="M19.0498 25.0391C19.0498 26.1416 17.7997 26.7791 16.9072 26.1318L12.082 22.6318C11.8544 22.4668 11.546 22.4668 11.3184 22.6318L6.49316 26.1318C5.60066 26.7791 4.35059 26.1416 4.35059 25.0391L4.35059 6C4.35059 5.25442 4.95461 4.65039 5.7002 4.65039L17.7002 4.65039C18.4458 4.65039 19.0498 5.25442 19.0498 6L19.0498 25.0391Z" stroke="url(#paint1_linear_74_5762)" strokeWidth="0.7" shapeRendering="crispEdges" />
                            </g>
                            <g filter="url(#filter1_di_74_5762)">
                                <path d="M12.2002 10.2941C12.2002 10.4046 12.2897 10.4941 12.4002 10.4941H14.5002C14.6107 10.4941 14.7002 10.5837 14.7002 10.6941V11.2941C14.7002 11.4046 14.6107 11.4941 14.5002 11.4941H12.4002C12.2897 11.4941 12.2002 11.5837 12.2002 11.6941V13.8C12.2002 13.9105 12.1107 14 12.0002 14H11.4002C11.2897 14 11.2002 13.9105 11.2002 13.8V11.6941C11.2002 11.5837 11.1107 11.4941 11.0002 11.4941H8.9002C8.78974 11.4941 8.7002 11.4046 8.7002 11.2941V10.6941C8.7002 10.5837 8.78974 10.4941 8.9002 10.4941H11.0002C11.1107 10.4941 11.2002 10.4046 11.2002 10.2941V8.2C11.2002 8.08954 11.2897 8 11.4002 8H12.0002C12.1107 8 12.2002 8.08954 12.2002 8.2V10.2941Z" fill="url(#paint2_linear_74_5762)" shapeRendering="crispEdges" />
                            </g>
                            <defs>
                                <filter id="filter0_d_74_5762" x={-1} y="-0.699951" width="25.4004" height="35.4424" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                    <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                    <feOffset dy={4} />
                                    <feGaussianBlur stdDeviation={2} />
                                    <feComposite in2="hardAlpha" operator="out" />
                                    <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_5762" />
                                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_5762" result="shape" />
                                </filter>
                                <clipPath id="bgblur_0_74_5762_clip_path" transform="translate(1 0.699951)">
                                    <path d="M17.1131 25.8489L12.2873 22.3489C11.9371 22.0949 11.4633 22.0949 11.1131 22.3489L6.28731 25.8489C5.6262 26.3284 4.7002 25.8561 4.7002 25.0394L4.7002 6C4.7002 5.44771 5.14791 5 5.7002 5L17.7002 5C18.2525 5 18.7002 5.44772 18.7002 6L18.7002 25.0394C18.7002 25.8561 17.7742 26.3284 17.1131 25.8489Z" />
                                </clipPath>
                                <filter id="filter1_di_74_5762" x="7.2002" y="7.5" width={9} height="10.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                                    <feFlood floodOpacity={0} result="BackgroundImageFix" />
                                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                    <feOffset dy={1} />
                                    <feGaussianBlur stdDeviation="0.75" />
                                    <feComposite in2="hardAlpha" operator="out" />
                                    <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_74_5762" />
                                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_74_5762" result="shape" />
                                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                    <feOffset dy={8} />
                                    <feGaussianBlur stdDeviation={2} />
                                    <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                                    <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                                    <feBlend mode="normal" in2="shape" result="effect2_innerShadow_74_5762" />
                                </filter>
                                <linearGradient id="paint0_linear_74_5762" x1="3.3002" y1="1.7" x2="25.6429" y2="16.5644" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="white" stopOpacity="0.2" />
                                    <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                </linearGradient>
                                <linearGradient id="paint1_linear_74_5762" x1="3.3002" y1="24.8" x2="23.2394" y2="14.177" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="white" stopOpacity={0} />
                                    <stop offset={1} stopColor="white" />
                                </linearGradient>
                                <linearGradient id="paint2_linear_74_5762" x1="7.8002" y1="14.6" x2="14.7002" y2={8} gradientUnits="userSpaceOnUse">
                                    <stop stopColor="white" stopOpacity="0.2" />
                                    <stop offset={1} stopColor="white" stopOpacity="0.5" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                    <p className='text-[14px] md:flex hidden laptop:text-[16px] leading-[100%] text-white select-none'>В избранное</p>
                </div>


            </div>
            {/* ========== TRADE-IN BLOCK - KARTOCHKANING PASTKI QISMI ========== */}
            {/* ========== TRADE-IN BLOCK - KARTOCHKANING PASTKI QISMI ========== */}
            <div className="w-full mt-4 pt-4 border-t border-gray-200/60 col-span-2">
                {/* Sarlavha - mobile uchun to'liq kenglikda */}
                <div
                    className="flex items-center justify-between mb-3 cursor-pointer group"
                    onClick={() => openTradeInModal(item?.title, item?.id)}
                >
                    <div className="flex items-center gap-2">
                        <p className="text-[13px] font-semibold text-[#141615] group-hover:text-[#106FFF] transition-colors">
                            Хотите дешевле? <br /> Оставьте заявку на Trade-in
                        </p>
                    </div>
                </div>

                {/* Tugma - mobile uchun */}
                <button
                    onClick={() => openTradeInModal(item?.title, item?.id)}
                    className="w-full h-[42px] bg-[#106FFF] hover:bg-[#106FFF] text-white text-[13px] font-medium rounded-[10px] flex items-center justify-center gap-2 transition-all duration-300 active:scale-[0.98]"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>Оставить заявку</span>
                </button>
            </div>



        </div>
    )
}

export default ProductCart