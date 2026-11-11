"use client"
import React, { useEffect } from 'react'
import CustomImage from '@/components/shared/image'
import { styles } from '@/components/helpers/helpers'
import Link from 'next/link'
import { useModelStrore } from '@/components/store/use-model'
import { useBrandStrore } from '@/components/store/use-brand'
import { useBt } from '@/components/store/bt'

const Category = () => {
    const { setId: setModelId } = useModelStrore()
    const { id: brandId, setId: setBrandId } = useBrandStrore()
    const { setIsBt } = useBt()
    const categories = [
        {
            id: 6,
            name: 'Смарт-часы',
            slug: 'smart-chasy',
            image: '/images/chas.png',
            isLarge: false
        },
        {
            id: 1,
            name: 'Смартфоны',
            slug: 'smartfony',
            image: '/images/category-smartphones.png',
            isLarge: true
        },
        {
            id: 2,
            name: 'Планшеты',
            slug: 'planshety',
            image: '/images/plan.png',
            isLarge: false
        },
        { id: 11, name: "Б/У", isActive: false, "slug": "smartfony", image: '/images/bu.png', isLarge: false },
        {
            id: 3,
            name: 'Ноутбуки',
            slug: 'noutbuki',
            image: '/images/category-laptops2.png',
            isLarge: false
        },
        {
            id: 7,
            name: 'Наушники',
            slug: 'naushniki',
            image: '/images/category-naushniki.png',
            isLarge: false
        },
        {
            id: 4,
            name: 'Аксессуары ',
            slug: 'aksessuary',
            image: '/images/category-aksessuary.png',
            isLarge: false
        },
        {
            id: 8,
            name: 'Dyson',
            slug: 'dyson',
            image: '/images/category-dyson.png',
            isLarge: false
        },
        { id: 9, name: "Камеры", isActive: false, "slug": "kamery", image: '/images/kamery.png', isLarge: false },
        { id: 10, name: "Аудио", isActive: false, "slug": "audio", image: '/images/audio.png', isLarge: false },
        { id: 5, name: "Игровые консоли", isActive: false, "slug": "igrovye-konsoli", image: '/images/razer-edge.png', isLarge: false },

    ]

    const handleModalNull = () => {
        setModelId(null)
        setBrandId(null)
    }

    useEffect(() => {
        setIsBt(false)
    }, [])

    return (
        <div className='w-full pb-16 laptop:pb-20 space-y-5 xl:space-y-10'>

            <div className='w-[94%] laptop:w-[1296px] mx-auto space-y-2.5 xl:space-y-6'>
                <div className='w-full hidden xl:grid grid-cols-3 gap-2.5'>
                    <Link onClick={handleModalNull} href={`/catalog/${categories[1].slug}`} className={`w-full h-[571px] bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                        <div className='w-full h-[506px] transition-all duration-150 ease-linear relative'>
                            <CustomImage
                                image={categories[1].image}
                                title={categories[1].name}
                                fill={true}
                                className='object-cover w-full h-full rounded-[10px]'
                            />
                        </div>
                        <div className='h-[30px] w-[calc(100%-20px)] bg-transparent absolute bottom-2.5 transition-all duration-700 ease-linear left-2.5 flex items-center gap-2.5 z-10'>
                            <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[1].name}</p>
                            <div>
                                <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                </svg>
                            </div>
                        </div>
                    </Link>

                    <div className='w-full col-span-2 flex flex-col gap-2.5 h-[571px]'>
                        {/* top */}
                        <div className='w-full h-1/2 grid grid-cols-2 gap-2.5'>
                            <div className={`w-full h-full bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                                <Link onClick={handleModalNull} href={`/catalog/${categories[0].slug}`} className='w-full h-[215px] bg-white rounded-[10px] overflow-hidden'>
                                    <div className='w-full mx-auto h-[215px] transition-all duration-700 ease-linear relative'>
                                        <CustomImage
                                            image={categories[0].image}
                                            title={categories[0].name}
                                            fill={true}
                                            className='object-cover xl:object-contain w-full h-full rounded-[10px]'
                                        />
                                    </div>
                                </Link>
                                <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center gap-2.5 z-10'>
                                    <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[0].name}</p>
                                    <div className='transform transition-all duration-1000 ease-in-out'>
                                        <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                            <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                            <Link onClick={() => {
                                handleModalNull()
                                setIsBt(true)
                            }} href={`/catalog/${categories[3].slug}`} className={`w-full h-full bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                                <div className='w-full h-[215px] bg-white rounded-[10px] overflow-hidden'>
                                    <div className='w-full mx-auto h-[215px] transition-all duration-700 ease-linear relative'>
                                        <CustomImage
                                            image={categories[3].image}
                                            title={categories[3].name}
                                            fill={true}
                                            className='w-full h-full rounded-[10px]'
                                        />
                                    </div>
                                </div>
                                <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center gap-2.5 z-10'>
                                    <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[3].name}</p>
                                    <div className='transform transition-all duration-1000 ease-in-out'>
                                        <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                            <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                        </svg>
                                    </div>
                                </div>
                            </Link>

                        </div>
                        <div className='w-full h-1/2 grid grid-cols-2 gap-2.5'>
                            {/* 1 */}
                            <Link onClick={handleModalNull} href={`/catalog/${categories[2].slug}`} className={`w-full h-full bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                                <div className='w-full h-[215px] bg-white rounded-[10px] overflow-hidden'>
                                    <div className='w-full mx-auto h-[215px] transition-all duration-700 ease-linear relative'>
                                        <CustomImage
                                            image={categories[2].image}
                                            title={categories[2].name}
                                            fill={true}
                                            className='object-cover xl:object-contain w-full h-full rounded-[10px]'
                                        />
                                    </div>
                                </div>
                                <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center gap-2.5 z-10'>
                                    <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[2].name}</p>
                                    <div className='transform transition-all duration-1000 ease-in-out'>
                                        <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                            <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                        </svg>
                                    </div>
                                </div>
                            </Link>
                            {/* 2 */}
                            <Link onClick={handleModalNull} href={`/catalog/${categories[7].slug}`} className={`w-full h-full bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                                <div className='w-full h-[215px] bg-white rounded-[10px] overflow-hidden'>
                                    <div className='w-full mx-auto h-[215px] transition-all duration-700 ease-linear relative'>
                                        <CustomImage
                                            image={categories[7].image}
                                            title={categories[7].name}
                                            fill={true}
                                            className='w-full h-full rounded-[10px]'
                                        />
                                    </div>
                                </div>
                                <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center gap-2.5 z-10'>
                                    <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[7].name}</p>
                                    <div className='transform transition-all duration-1000 ease-in-out'>
                                        <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                            <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                        </svg>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    </div>
                    {/* naushniki */}
                    <Link onClick={handleModalNull} href={`/catalog/${categories[4].slug}`} className={`w-full h-[280px] bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                        <div className='w-full h-[215px] bg-white rounded-[10px] overflow-hidden'>
                            <div className='w-full mx-auto h-[215px] transition-all duration-700 ease-linear relative'>
                                <CustomImage
                                    image={categories[4].image}
                                    title={categories[4].name}
                                    fill={true}
                                    className='object-cover xl:object-contain w-full h-full rounded-[10px]'
                                />
                            </div>
                        </div>
                        <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center gap-2.5 z-10'>
                            <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[4].name}</p>
                            <div className='transform transition-all duration-1000 ease-in-out'>
                                <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                </svg>
                            </div>
                        </div>
                    </Link>
                    {/* aksesuar and dyson */}
                    <div className='w-full h-[280px] grid grid-cols-2 gap-2.5 col-span-2'>
                        {/* 1 */}
                        <Link onClick={handleModalNull} href={`/catalog/${categories[5].slug}`} className={`w-full h-full bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                            <div className='w-full h-[215px] bg-white rounded-[10px] overflow-hidden'>
                                <div className='w-full mx-auto h-[215px] transition-all duration-700 ease-linear relative'>
                                    <CustomImage
                                        image={categories[5].image}
                                        title={categories[5].name}
                                        fill={true}
                                        className='object-cover xl:object-contain w-full h-full rounded-[10px]'
                                    />
                                </div>
                            </div>
                            <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center gap-2.5 z-10'>
                                <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[5].name}</p>
                                <div className='transform transition-all duration-1000 ease-in-out'>
                                    <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                        <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    </svg>
                                </div>
                            </div>
                        </Link>
                        {/* 2 */}
                        <Link onClick={handleModalNull} href={`/catalog/${categories[6].slug}`} className={`w-full h-full bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                            <div className='w-full h-[215px] bg-white rounded-[10px] overflow-hidden'>
                                <div className='w-full mx-auto h-[215px] transition-all duration-700 ease-linear relative'>
                                    <CustomImage
                                        image={categories[6].image}
                                        title={categories[6].name}
                                        fill={true}
                                        className='w-full h-full rounded-[10px]'
                                    />
                                </div>
                            </div>
                            <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center gap-2.5 z-10'>
                                <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[6].name}</p>
                                <div className='transform transition-all duration-1000 ease-in-out'>
                                    <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                        <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    </svg>
                                </div>
                            </div>
                        </Link>

                    </div>

                    {/* kamery */}
                    <Link onClick={handleModalNull} href={`/catalog/${categories[8].slug}`} className={`w-full h-[280px] bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                        <div className='w-full h-[215px] bg-white rounded-[10px] overflow-hidden'>
                            <div className='w-full mx-auto h-[215px] transition-all duration-700 ease-linear relative'>
                                <CustomImage
                                    image={categories[8].image}
                                    title={categories[8].name}
                                    fill={true}
                                    className='object- w-full h-full rounded-[10px]'
                                />
                            </div>
                        </div>
                        <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center gap-2.5 z-10'>
                            <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[8].name}</p>
                            <div className='transform transition-all duration-1000 ease-in-out'>
                                <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                </svg>
                            </div>
                        </div>
                    </Link>
                    {/* audio */}
                    <Link onClick={handleModalNull} href={`/catalog/${categories[9].slug}`} className={`w-full h-[280px] bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                        <div className='w-full h-[215px] bg-white rounded-[10px] overflow-hidden'>
                            <div className='w-full mx-auto h-[215px] transition-all duration-700 ease-linear relative'>
                                <CustomImage
                                    image={categories[9].image}
                                    title={categories[9].name}
                                    fill={true}
                                    className='object- w-full h-full rounded-[10px]'
                                />
                            </div>
                        </div>
                        <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center gap-2.5 z-10'>
                            <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[9].name}</p>
                            <div className='transform transition-all duration-1000 ease-in-out'>
                                <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                </svg>
                            </div>
                        </div>
                    </Link>

                    {/* igrovye-konsoli */}
                    <Link onClick={() => {
                        handleModalNull()
                        setIsBt(false)
                    }} href={`/catalog/${categories[10].slug}`} className={`w-full h-[280px] bg-[#F5F5F5] relative group rounded-[15px] p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                        <div className='w-full h-[215px] bg-white rounded-[10px] overflow-hidden'>
                            <div className='w-full mx-auto h-[215px] transition-all duration-700 ease-linear relative'>
                                <CustomImage
                                    image={categories[10].image}
                                    title={categories[10].name}
                                    fill={true}
                                    className='object-cover xl:object-contain w-full h-full rounded-[10px]'
                                />
                            </div>
                        </div>
                        <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center gap-2.5 z-10'>
                            <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[10].name}</p>
                            <div className='transform transition-all duration-1000 ease-in-out'>
                                <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                </svg>
                            </div>
                        </div>
                    </Link>

                </div>
                <div className='w-full grid grid-cols-2 gap-[9px] xl:hidden'>
                    {categories?.map(c => (
                        <Link onClick={() => {
                            handleModalNull()
                            if (c.id === 11) {
                                setIsBt(true)
                            } else {
                                setIsBt(false)
                            }
                        }} href={`/catalog/${c?.slug}`} key={c.id} className={`w-full h-[197px] bg-[#F5F5F5] relative group rounded-[15px] p-[5px] xl:p-2.5 transition-all duration-150 ease-linear flex ${styles.active}`}>
                            <div className='w-full h-[153px] transition-all duration-150 ease-linear relative'>
                                <CustomImage
                                    image={c?.image}
                                    title={c?.name}
                                    fill={true}
                                    className='object-cover xl:object-contain w-full h-full rounded-[10px]'
                                />
                            </div>
                            <div className='h-5 w-[calc(100%-20px)] bg-transparent absolute bottom-2.5 transition-all duration-700 ease-linear left-2.5 flex items-center gap-2.5 z-10'>
                                <p className='text-[16px] font-semibold xl:text-[20px] xl:font-bold text-[#141615] leading-[130%]'>{c?.name}</p>
                                <div>
                                    <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                        <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    </svg>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Category