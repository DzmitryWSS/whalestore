"use client"
import { styles } from '@/components/helpers/helpers'
import CustomImage from '@/components/shared/image'
import React from 'react'
import { useMediaQuery } from 'usehooks-ts'

const Exchange = () => {
    const isMob = useMediaQuery('(max-width: 768px)');

    const scrollToCalculator = () => {
        const el = document.getElementById('calculator');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div className='w-full h-[calc(100dvh-205px)] xl:h-[540px] group relative overflow-hidden'>
            <CustomImage image={"/images/exchange.svg"} fill title='exchange' className='w-full xl:block hidden h-full object-cover rounded-[20px] xl:rounded-[40px]' />
            <CustomImage image={"/images/tc.png"} fill title='exchange' className='w-full xl:hidden h-full object-cover rounded-[20px] xl:rounded-[40px]' />
            {/* content */}
            <div className='absolute inset-0 w-full h-full z-2'>
                <div className='w-[94%] laptop:w-[1296px] mx-auto flex flex-col'>
                    <div className='flex flex-col w-full max-w-[647px] h-full mt-5 xl:mt-[100px] gap-[15px] xl:gap-6'>
                        <p className='text-[20px] text-white xl:text-[36px] leading-[130%] font-medium laptop:font-semibold'>Обменяйте старый <br /> смартфон на новый — <br /> с выгодой</p>
                        <span className='text-[16px] text-white leading-[140%]'>Принесите устройство, мы оценим его состояние и зачтём <br /> стоимость в покупку новой техники. Без скрытых условий.</span>

                        <button
                            onClick={scrollToCalculator}
                            className={`
                                                xl:w-[270px] w-[211px] h-[50px] xl:h-[60px]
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
                            Узнать стоимость
                            <svg width={24} height={24} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M13.8462 18.1539L20 12L13.8462 5.84619" stroke="white" strokeWidth={2} strokeLinecap="round" />
                                <path d="M20 12H4" stroke="white" strokeWidth={2} strokeLinecap="round" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobo */}
            <div
                // ref={moboRef}
                className='w-[310px] h-[561px] absolute right-5 rotate-180 top-[-540px] lg:flex hidden'
                style={{
                    animation: 'moboDown 3s ease-in-out forwards'
                }}
            >
                <CustomImage
                    image={'/images/ex3.svg'}
                    title={'mobo'}
                    fill={true}
                    priority={true}
                    className='w-full h-full object-contain'
                />
            </div>

            {/* Mobo */}
            <div
                // ref={moboRef}
                className='w-[310px] h-[561px] absolute right-[360px] bottom-[-340px] lg:flex hidden'
                style={{
                    animation: 'moboUpEx 3s ease-in-out forwards'
                }}
            >
                <CustomImage
                    image={'/images/ex1.svg'}
                    title={'mobo'}
                    fill={true}
                    priority={true}
                    className='w-full h-full object-contain'
                />
            </div>
        </div>
    )
}

export default Exchange