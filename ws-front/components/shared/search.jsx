"use client"

import { useEffect, useMemo, useState, useRef } from "react"
import { axiosClient, NEXT_PUBLIC_URL } from "@/http/axios"
import debounce from "lodash.debounce"
import CustomImage from "./image"
import Link from "next/link"
import { cleanTitle } from '@/lib/titles'

const Search = () => {
    const [search, setSearch] = useState('')
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(false)
    const modalRef = useRef(null)

    // ========== MIN PRICE FILTER (ProductCart dagi kabi) ==========
    const MIN_VALID_PRICE = 500;
    const CATEGORY_WITH_MIN_LIMIT = [1, 2];

    // ========== Eng arzon variantni topish ==========
    const getCheapestVariant = (item) => {
        const variants = item?.variants ?? [];
        if (!variants.length) return null;

        const useMinLimit = CATEGORY_WITH_MIN_LIMIT.includes(item.categoryId);

        let cheapestVariant = null;
        let cheapestPrice = Infinity;

        for (const variant of variants) {
            if (!variant?.isAvailable) continue;

            let variantPrice = null;
            let selectedSimtype = null;

            if (variant.simTypes?.length) {
                for (const sim of variant.simTypes) {
                    const price = Number(sim.price);
                    if (useMinLimit && price < MIN_VALID_PRICE) continue;
                    if (price <= 0) continue;

                    if (price < (variantPrice || Infinity)) {
                        variantPrice = price;
                        selectedSimtype = sim;
                    }
                }
            }

            if (variantPrice === null) {
                const basePrice = Number(variant.price);
                if (useMinLimit && basePrice < MIN_VALID_PRICE) continue;
                if (basePrice <= 0) continue;
                variantPrice = basePrice;
            }

            if (variantPrice < cheapestPrice) {
                cheapestPrice = variantPrice;
                cheapestVariant = {
                    variant: variant,
                    price: variantPrice,
                    selectedSimtype: selectedSimtype,
                    color: variant.color || null
                };
            }
        }

        return cheapestVariant;
    };

    // ========== Eng arzon variantning rasmlari ==========
    const getCheapestVariantImages = (item, cheapestVariant) => {
        if (!cheapestVariant) return [];

        if (cheapestVariant.images && cheapestVariant.images.length > 0) {
            return cheapestVariant.images;
        }

        const allVariants = item?.variants ?? [];
        for (const v of allVariants) {
            if (v.images && v.images.length > 0) {
                return v.images;
            }
        }

        return [];
    };

    // ========== Unique rasmlar ==========
    const getUniqueImages = (images) => {
        if (!images || images.length === 0) return [];
        return images.filter((image, index, self) =>
            index === self.findIndex((img) => img.path === image.path)
        );
    };

    // ========== MIN PRICE (ko'rsatish uchun) ==========
    const getMinPrice = (item) => {
        const variants = item?.variants ?? [];
        if (!variants.length) return 0;

        const useMinLimit = CATEGORY_WITH_MIN_LIMIT.includes(item.categoryId);

        const prices = variants.flatMap((variant) => {
            if (!variant?.isAvailable) return [];

            if (variant.simTypes?.length) {
                const simPrices = variant.simTypes
                    .map((s) => Number(s.price))
                    .filter((p) => (useMinLimit ? p >= MIN_VALID_PRICE : p > 0));

                if (simPrices.length) return simPrices;
            }

            const basePrice = Number(variant.price);
            if (useMinLimit) {
                return basePrice >= MIN_VALID_PRICE ? [basePrice] : [];
            } else {
                return basePrice > 0 ? [basePrice] : [];
            }
        });

        return prices.length ? Math.min(...prices) : 0;
    };

    // Rus tilidan ingliz tiliga transliteration va sinonimlar lug'ati
    const translateQuery = (query) => {
        const translations = {
            'айфон': 'iphone',
            'айфонъ': 'iphone',
            'айфона': 'iphone',
            'айфоны': 'iphone',
            'айфоне': 'iphone',
            'айфоном': 'iphone',
            'айфоне': 'iphone',
            'самсунг': 'samsung',
            'самсунга': 'samsung',
            'самсунге': 'samsung',
            'самсунгом': 'samsung',
            'самсунги': 'samsung',
            'эпл': 'apple',
            'апл': 'apple',
            'яблоко': 'apple',
            'яблочный': 'apple',
            'про': 'pro',
            'про макс': 'pro max',
            'про макc': 'pro max',
            'промакс': 'pro max',
            'макс': 'max',
            'мини': 'mini',
            'плюс': 'plus',
            'ультра': 'ultra',
            'се': 'se',
            'эс': 'se',
            'галакси': 'galaxy',
            'галкси': 'galaxy',
            'з флип': 'z flip',
            'зфлип': 'z flip',
            'з фолд': 'z fold',
            'зфолд': 'z fold',
            'с 25': 's25',
            'с25': 's25',
            'с 24': 's24',
            'с24': 's24',
            'пиксель': 'pixel',
            'пиксела': 'pixel',
            'пикселе': 'pixel',
            'плейстейшен': 'playstation',
            'пс5': 'ps5',
            'пс 5': 'ps5',
            'эпл вотч': 'apple watch',
            'апл вотч': 'apple watch',
            'вотч': 'watch',
            'эрподс': 'airpods',
            'аирподс': 'airpods',
            'аирпод': 'airpods',
            'эрпод': 'airpods',
            'макбук': 'macbook',
            'макбук эйр': 'macbook air',
            'макбук про': 'macbook pro',
            'мак': 'mac',
            'айпад': 'ipad',
            'аипад': 'ipad',
            'ипад': 'ipad',
            'дайсон': 'dyson',
            'дисон': 'dyson',
            'маршал': 'marshall',
            'маршалл': 'marshall',
            'яндекс': 'yandex',
            'станция': 'station',
            'алиса': 'alisa',
            'кэнон': 'canon',
            'канон': 'canon',
            'фуджи': 'fujifilm',
            'фуджифилм': 'fujifilm',
            'инстакс': 'instax',
            'гопро': 'gopro',
            'гоупро': 'gopro',
            'смартфон': 'smartphone',
            'телефон': 'phone',
            'планшет': 'tablet',
            'наушники': 'headphones',
            'часы': 'watch',
            'колонка': 'speaker',
            'аксессуар': 'accessory',
            'зарядка': 'charger',
            'адаптер': 'adapter',
            'питание': 'power',
            'беспроводной': 'wireless',
            'метка': 'tag',
            'стилус': 'pencil',
            'чехол': 'case',
            'клавиатура': 'keyboard',
            'мышь': 'mouse',
        }

        let translated = query.toLowerCase()
        
        Object.keys(translations).forEach((key) => {
            if (translated.includes(key)) {
                translated = translated.replace(new RegExp(key, 'g'), translations[key])
            }
        })

        const numbers = {
            'четырнадцать': '14',
            'пятнадцать': '15',
            'шестнадцать': '16',
            'семнадцать': '17',
            'восемнадцать': '18',
            'девятнадцать': '19',
            'двадцать': '20',
            'тринадцать': '13',
            'двенадцать': '12',
            'одиннадцать': '11',
            'десять': '10',
        }
        
        Object.keys(numbers).forEach((key) => {
            if (translated.includes(key)) {
                translated = translated.replace(new RegExp(key, 'g'), numbers[key])
            }
        })

        return translated.trim()
    }

    const fetchProducts = async (query) => {
        try {
            setLoading(true)
            const translatedQuery = translateQuery(query)
            
            let searchQueries = [query]
            if (translatedQuery !== query.toLowerCase()) {
                searchQueries.push(translatedQuery)
            }

            const { data } = await axiosClient.get(`/product/search/${encodeURIComponent(translatedQuery)}`)
            
            // ========== ✅ MA'LUMOTLARNI FILTRLASH: 0 narxli va mavjud bo'lmagan mahsulotlarni olib tashlash ==========
            const filteredData = data.filter(item => {
                const minPrice = getMinPrice(item);
                return minPrice > 0; // Faqat narxi 0 dan katta bo'lgan mahsulotlar
            });
            
            setData(filteredData)
        } catch (error) {
            console.error(error)
            setData([])
        } finally {
            setLoading(false)
        }
    }

    const debouncedSearch = useMemo(
        () =>
            debounce((val) => {
                if (val.length >= 2) {
                    fetchProducts(val)
                } else {
                    setData([])
                }
            }, 300),
        []
    )

    useEffect(() => {
        debouncedSearch(search)
        return () => debouncedSearch.cancel()
    }, [search, debouncedSearch])

    const handleClose = () => {
        setSearch('')
        setData([])
    }

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                handleClose()
            }
        }

        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    // Matndagi qidiruv so'zini ajratib ko'rsatish
    const highlightText = (text, query) => {
        if (!query || !text) return text
        try {
            const regex = new RegExp(`(${query})`, 'gi')
            const parts = text.split(regex)
            return parts.map((part, index) => 
                regex.test(part) ? 
                    <span key={index} className="bg-yellow-200 font-semibold">{part}</span> : 
                    part
            )
        } catch {
            return text
        }
    }

    return (
        <div className="w-full relative font-poppins">
            <div className="w-full relative group">
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-[#F5F5F5] rounded-[15px] h-[60px] px-6 border-none outline-none text-[14px] laptop:text-[16px] text-[#71829A] placeholder:text-[#71829A] focus:text-[#26486C] focus:placeholder:text-[#26486C]"
                    placeholder="Поиск по каталогу"
                />
                <svg
                    className="absolute right-6 top-1/2 -translate-y-1/2"
                    width={24}
                    height={24}
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M10.6753 0C8.97284 0.000145054 7.29514 0.407392 5.78213 1.18776C4.26912 1.96814 2.96467 3.09901 1.97762 4.48602C0.990567 5.87304 0.349534 7.47598 0.107999 9.16111C-0.133535 10.8462 0.0314335 12.5647 0.589142 14.1731C1.14685 15.7815 2.08113 17.2333 3.31402 18.4072C4.54692 19.5811 6.04269 20.4432 7.67653 20.9215C9.31037 21.3998 11.0349 21.4804 12.7063 21.1567C14.3776 20.833 15.9473 20.1143 17.2844 19.0606L21.8714 23.6474C22.1083 23.8762 22.4256 24.0028 22.7549 24C23.0842 23.9971 23.3992 23.865 23.6321 23.6321C23.865 23.3993 23.9971 23.0843 24 22.7549C24.0028 22.4256 23.8762 22.1084 23.6474 21.8715L19.0604 17.2847C20.3014 15.7105 21.074 13.8187 21.29 11.8259C21.506 9.83307 21.1565 7.81971 20.2816 6.01622C19.4067 4.21274 18.0417 2.69199 16.3428 1.62803C14.6439 0.564065 12.6798 0 10.6753 0ZM2.51113 10.6758C2.51113 8.51058 3.37128 6.43408 4.90235 4.90307C6.43342 3.37206 8.50999 2.51194 10.6753 2.51194C12.8405 2.51194 14.9171 3.37206 16.4482 4.90307C17.9792 6.43408 18.8394 8.51058 18.8394 10.6758C18.8394 12.8409 17.9792 14.9174 16.4482 16.4484C14.9171 17.9795 12.8405 18.8396 10.6753 18.8396C8.50999 18.8396 6.43342 17.9795 4.90235 16.4484C3.37128 14.9174 2.51113 12.8409 2.51113 10.6758Z"
                        className="fill-[#71829A] group-hover:fill-[#26486C]"
                    />
                </svg>
            </div>

            {loading && (
                <div className="absolute left-0 top-16 xl:top-[70px] w-full">
                    <div className="w-full xl:w-[60%] mx-auto bg-[#F5F5F5] rounded-[10px] xl:rounded-[15px] p-4">
                        <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#26486C]"></div>
                        </div>
                    </div>
                </div>
            )}

            {data.length > 0 && !loading && (
                <div
                    ref={modalRef}
                    className="absolute left-0 top-16 xl:top-[70px] w-full z-50"
                >
                    <div className="w-full xl:w-[60%] mx-auto overflow-y-auto bg-[#F5F5F5] rounded-[10px] xl:rounded-[15px] max-h-[80vh] shadow-lg">
                        {data.map((item) => {
                            // ========== Har bir item uchun eng arzon variantni hisoblash ==========
                            const cheapestVariantData = getCheapestVariant(item);
                            const cheapestVariant = cheapestVariantData?.variant || null;
                            const cheapestPrice = cheapestVariantData?.price || 0;
                            
                            // ========== Eng arzon variantning rasmlari ==========
                            const variantImages = getCheapestVariantImages(item, cheapestVariant);
                            const productImages = getUniqueImages(variantImages);
                            const firstImage = productImages?.[0]?.path || item?.variants?.[0]?.images?.[0]?.path || '';
                            
                            // ========== SKIDKA hisoblash ==========
                            const discount = Math.max(
                                ...((item?.variants ?? [])
                                    .map(v => Number(v?.discount))
                                    .filter(d => d > 0)),
                                0
                            );
                            
                            const minPrice = getMinPrice(item);
                            const oldPrice = discount > 0 && minPrice > 0
                                ? Math.round(minPrice / (1 - discount / 100))
                                : null;

                            return (
                                <Link
                                    key={item.id}
                                    href={`/product/${item.slug}`}
                                    onClick={handleClose}
                                    className="w-full flex items-center p-2.5 gap-2.5 bg-[#F5F5F5] hover:bg-[#E8EAED] transition-colors rounded-[10px] xl:rounded-[15px] border-b border-gray-200 last:border-b-0"
                                >
                                    <div className="w-20 max-w-20 xl:min-w-[100px] h-20 bg-white rounded-[10px] xl:h-[100px] relative flex-shrink-0">
                                        <CustomImage
                                            image={`${NEXT_PUBLIC_URL}/${firstImage}`}
                                            title={item?.name}
                                            fill={true}
                                            className="w-full h-full object-contain rounded-[10px] p-3"
                                        />
                                    </div>

                                    <div className="w-full h-20 xl:h-[100px] rounded-[10px] flex gap-2 py-3 px-2.5 xl:px-6 bg-white flex-col">
                                        <p className="text-[14px] xl:text-[16px] text-[#141615] leading-[130%]">
                                            {cleanTitle(item?.title)}
                                        </p>
                                        {cheapestPrice > 0 && (
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <p className="text-[12px] xl:text-[14px] font-semibold text-[#FF0B66]">
                                                    {cheapestPrice.toLocaleString('ru-RU')} ₽
                                                </p>
                                                {oldPrice && oldPrice > cheapestPrice && (
                                                    <p className="text-[11px] xl:text-[13px] text-gray-400 line-through">
                                                        {oldPrice.toLocaleString('ru-RU')} ₽
                                                    </p>
                                                )}
                                                {discount > 0 && (
                                                    <span className="text-[10px] xl:text-[11px] bg-[#A978FA] text-white px-1.5 py-0.5 rounded-[4px] font-semibold">
                                                        -{discount}%
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        {cheapestVariantData?.selectedSimtype && (
                                            <p className="text-[10px] xl:text-[11px] text-gray-500">
                                                {cheapestVariantData.selectedSimtype?.simType?.name || ''}
                                            </p>
                                        )}
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}

export default Search