"use client"
import { styles } from '@/components/helpers/helpers'
import CustomImage from '@/components/shared/image'
import { useHelp } from '@/components/store/use-help'
import Link from 'next/link'
import React from 'react'

const Help = () => {
    const { setOpen } = useHelp()
    return (
        <div className='w-[94%] laptop:w-[1296px] mx-auto space-y-2.5 xl:space-y-6'>
            <div className='w-full grid xl:grid-cols-2 gap-2.5 xl:gap-6'>
                <div className='w-full min-h-[387px] xl:min-h-[319px] relative'>
                    <CustomImage image={"/images/h1.svg"} fill title='Whale Store' className='w-full h-full object-cover rounded-[20px] xl:rounded-[40px]' />
                    {/* content */}
                    <div className='w-full absolute inset-0 flex flex-col justify-center gap-[15px] p-5 xl:px-10 xl:py-[30px]'>
                        <p className='text-[20px] font-semibold text-white xl:text-[32px] laptop:text-[36px]'>Whale Store</p>
                        <span className='text-[14px] xl:text-[16px] leading-[130%] text-white'>Честный магазин техники в Санкт-Петербурге</span>
                        <ul className='text-[16px] leading-[140%] space-y-1 text-white list-disc marker:text-white pl-4'>
                            <li>Работаем онлайн и на маркетплейсах.</li>
                            <li>Можно приехать, посмотреть товар вживую и получить консультацию.</li>
                            <li>Адрес магазина: Санкт-Петербург, Бухарестская 94к1.</li>
                            <li>Проверяем каждое устройство, даём гарантию, помогаем подобрать технику под бюджет.</li>
                        </ul>
                        <Link href="/about" className='flex items-center gap-2.5'>
                            <span className='text-[14px] xl:text-[16px] leading-[130%] text-white'>О компании</span>

                            <div>
                                <svg width={24} height={24} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M13.8457 18.1539L19.9995 12L13.8457 5.84619" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
                                    <path d="M20 12H4" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
                                </svg>
                            </div>
                        </Link>
                    </div>
                </div>
                <div className='w-full h-[247px] xl:h-[319px] relative'>
                    <CustomImage image={"/images/h2.svg"} fill title='Whale Store' className='w-full h-full object-cover rounded-[20px] xl:rounded-[40px]' />
                    {/* content */}
                    <div className='w-full absolute inset-0 flex flex-col justify-center gap-[15px] p-5 xl:px-10 xl:py-[30px]'>
                        <p className='text-[17px] xl:text-[20px] leading-[100%] text-white font-semibold'>Сервис и гарантия</p>
                        <span className='text-[14px] xl:text-[16px] leading-[130%] text-white'>Также у нас есть собственный сервисный центр: специалисты, профессиональное оборудование и быстрые сроки ремонта. Обслуживаем Apple, Samsung, Xiaomi и другие бренды — даём гарантию на все выполненные работы.</span>

                        <Link href="/service" className='flex items-center gap-2.5 mt-5'>
                            <span className='text-[14px] xl:text-[16px] leading-[130%] text-white'>Сервис</span>

                            <div>
                                <svg width={24} height={24} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M13.8457 18.1539L19.9995 12L13.8457 5.84619" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
                                    <path d="M20 12H4" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
                                </svg>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>

            <div className='w-full h-[236px] xl:min-h-[269px] relative'>
                <CustomImage image={"/images/h3.svg"} fill title='Whale Store' className='w-full h-full object-cover rounded-[20px] xl:rounded-[40px]' />
                <div className='w-full absolute inset-0 h-full py-9 flex flex-col items-center justify-center gap-[23px]'>
                    <p className='text-[20px] xl:text-[32px] laptop:text-[36px] text-[#F5F5F5] font-semibold'>Нужна помощь в подборе?</p>
                    <span className='text-[15px] laptop:text-[16px] text-[#F5F5F5]'>Подберём технику под ваш бюджет.</span>
                    <button
                        onClick={() => setOpen(true)}
                        className={`
                        xl:w-[227px] w-[211px] h-[50px] xl:h-[60px]
                        rounded-[15px]
                        flex items-center justify-center gap-[15px]
                        text-white text-[14px] laptop:text-[16px]
                        backdrop-blur-md
                        bg-[#FF0B66]
                        border border-white/20
                        hover:border-white/40
                        transition-all duration-300
                        shadow-[0_0_20px_rgba(255,255,255,0.15)_inset] xl:text-[16px] ${styles.active} hover:bg-[#FF0B66] hover:border-none hover:backdrop-blur-none hover:shadow-none
                      `}
                    >
                        Получить помощь
                        <svg width={24} height={24} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M13.8462 18.1539L20 12L13.8462 5.84619" stroke="white" strokeWidth={2} strokeLinecap="round" />
                            <path d="M20 12H4" stroke="white" strokeWidth={2} strokeLinecap="round" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Help