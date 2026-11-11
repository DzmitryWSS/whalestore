"use client"
import React from 'react'
import CustomImage from '@/components/shared/image'
import Link from 'next/link'
import { styles } from '@/components/helpers/helpers'
import { useModelStrore } from '@/components/store/use-model'
import { useBrandStrore } from '@/components/store/use-brand'

const Category = () => {
    const { setId: setModelId } = useModelStrore()
    const { id: brandId, setId: setBrandId } = useBrandStrore()

    const categories = [
        {
            id: 1,
            name: 'Смарт-часы',
            slug: 'smart-chasy',
            image: '/images/chas.svg',
            isLarge: false
        },
        {
            id: 2,
            name: 'Смартфоны',
            slug: 'smartfony',
            image: '/images/category-smartphones.svg',
            isLarge: true
        },
        {
            id: 3,
            name: 'Планшеты',
            slug: 'planshety',
            image: '/images/plan.svg',
            isLarge: false
        },
        {
            id: 4,
            name: 'Ноутбуки',
            slug: 'noutbuki',
            image: '/images/category-laptops.png',
            isLarge: false
        }
    ]

    const handleModalNull = () => {
        setModelId(null)
        setBrandId(null)
    }

    return (
        <div className='w-[94%] laptop:w-[1296px] mx-auto space-y-2.5 xl:space-y-6'>
            {/* Header - точно как в макете */}
            <div className='flex items-center justify-between'>
                <h2 className='text-[20px] font-semibold text-[#141615] leading-[130%] xl:text-[32px] laptop:text-[36px]'>
                    Оригинальная <br className='xl:hidden' /> техника в Whale Store
                </h2>

                <Link
                    href="/catalog"
                    className='hidden xl:flex items-center gap-2 text-[#FF0B66] group hover:text-[#FF0B66] text-[14px] laptop:text-[16px] hover:opacity-80 transition-opacity'
                >
                    Все категории
                    <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#FF0B66" strokeWidth={2} className='group-hover:stroke-[#FF0B66] transition-colors duration-300' strokeLinecap="round" />
                        <path d="M17 8H0.999999" stroke="#FF0B66" strokeWidth={2} strokeLinecap="round" className='group-hover:stroke-[#FF0B66] transition-colors duration-300' />
                    </svg>

                </Link>

            </div>
            <div className='w-full hidden xl:grid grid-cols-3 gap-2.5'>
                <div className={`w-full h-[571px] bg-[#F5F5F5] relative group rounded-[15px] p-2.5 hover:p-0 transition-all duration-150 hover:product-card-shadow ease-linear flex ${styles.active}`}>
                    <Link onClick={handleModalNull} href={`/catalog/${categories[1].slug}`} className='w-full h-[506px] group-hover:h-full transition-all duration-150 ease-linear relative'>
                        <CustomImage
                            image={categories[1].image}
                            title={categories[1].name}
                            fill={true}
                            className='object-cover w-full h-full rounded-[10px] group-hover:rounded-[15px]'
                        />
                    </Link>
                    <div className='h-[30px] w-[calc(100%-20px)] bg-transparent absolute bottom-2.5 transition-all duration-700 ease-linear left-2.5 flex items-center group-hover:justify-between gap-2.5 z-10'>
                        <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[1].name}</p>
                        <div>
                            <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className='w-full col-span-2 flex flex-col gap-2.5 h-[571px]'>
                    {/* top */}
                    <div className={`w-full h-1/2 bg-[#F5F5F5] relative group rounded-[15px] p-2.5 hover:p-0 transition-all duration-150 hover:product-card-shadow ease-linear flex ${styles.active}`}>
                        <Link onClick={handleModalNull} href={`/catalog/${categories[0].slug}`} className='w-full h-[215px] bg-white group-hover:h-full rounded-[10px] group-hover:rounded-[15px] overflow-hidden'>
                            <div className='w-[215px] h-[215px] group-hover:h-full transition-all duration-700 ease-linear relative group-hover:mx-auto'>
                                <CustomImage
                                    image={categories[0].image}
                                    title={categories[0].name}
                                    fill={true}
                                    className='object-cover w-full h-full rounded-[10px] group-hover:rounded-[15px]'
                                />
                            </div>
                        </Link>
                        <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center group-hover:justify-between gap-2.5 z-10'>
                            <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[0].name}</p>
                            <div className='transform translate-x-0 group-hover:translate-x-2 transition-all duration-1000 ease-in-out'>
                                <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    <div className='w-full h-1/2 grid grid-cols-2 gap-2.5'>
                        {/* 1 */}
                        <div className={`w-full h-full bg-[#F5F5F5] relative group rounded-[15px] p-2.5 hover:p-0 transition-all duration-150 hover:product-card-shadow ease-linear flex ${styles.active}`}>
                            <Link onClick={handleModalNull} href={`/catalog/${categories[2].slug}`} className='w-full h-[215px] bg-white group-hover:h-full rounded-[10px] group-hover:rounded-[15px] overflow-hidden'>
                                <div className='w-[215px] h-[215px] group-hover:h-full transition-all duration-700 ease-linear relative group-hover:mx-auto'>
                                    <CustomImage
                                        image={categories[2].image}
                                        title={categories[2].name}
                                        fill={true}
                                        className='object-cover w-full h-full rounded-[10px] group-hover:rounded-[15px]'
                                    />
                                </div>
                            </Link>
                            <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center group-hover:justify-between gap-2.5 z-10'>
                                <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[2].name}</p>
                                <div className='transform translate-x-0 group-hover:translate-x-2 transition-all duration-1000 ease-in-out'>
                                    <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                        <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        {/* 2 */}
                        <div className={`w-full h-full bg-[#F5F5F5] relative group rounded-[15px] p-2.5 hover:p-0 transition-all duration-150 hover:product-card-shadow ease-linear flex ${styles.active}`}>
                            <Link onClick={handleModalNull} href={`/catalog/${categories[3].slug}`} className='w-full h-[215px] bg-white group-hover:h-full rounded-[10px] group-hover:rounded-[15px] overflow-hidden'>
                                <div className='w-[215px] h-[215px] group-hover:h-full transition-all duration-700 ease-linear relative group-hover:mx-auto'>
                                    <CustomImage
                                        image={categories[3].image}
                                        title={categories[3].name}
                                        fill={true}
                                        className='w-full h-full rounded-[10px] group-hover:rounded-[15px]'
                                    />
                                </div>
                            </Link>
                            <div className='h-[30px] w-[calc(100%-30px)] bg-transparent absolute bottom-2.5 left-2.5 flex items-center group-hover:justify-between gap-2.5 z-10'>
                                <p className='text-[14px] xl:text-[20px] font-bold text-[#141615]'>{categories[3].name}</p>
                                <div className='transform translate-x-0 group-hover:translate-x-2 transition-all duration-1000 ease-in-out'>
                                    <svg width={19} height={16} viewBox="0 0 19 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M10.8462 14.1539L17 8.00004L10.8462 1.84619" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                        <path d="M17 8H0.999999" stroke="#141615" strokeWidth={2} strokeLinecap="round" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className='w-full grid grid-cols-2 gap-[9px] xl:hidden'>
                {categories?.map(c => (
                    <Link onClick={handleModalNull} href={`/catalog/${c?.slug}`} key={c.id} className={`w-full h-[197px] bg-[#F5F5F5] relative group rounded-[15px] p-[5px] xl:p-2.5 hover:p-0 transition-all duration-150 hover:product-card-shadow ease-linear flex ${styles.active}`}>
                        <div className='w-full h-[153px] group-hover:h-full transition-all duration-150 ease-linear relative'>
                            <CustomImage
                                image={c?.image}
                                title={c?.name}
                                fill={true}
                                className='object-cover w-full h-full rounded-[10px] group-hover:rounded-[15px]'
                            />
                        </div>
                        <div className='h-5 w-[calc(100%-20px)] bg-transparent absolute bottom-2.5 transition-all duration-700 ease-linear left-2.5 flex items-center group-hover:justify-between gap-2.5 z-10'>
                            <p className='text-[16px] font-semibold xl:text-[20px] xl:font-bold text-[#141615]'>{c?.name}</p>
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
    )
}

export default Category