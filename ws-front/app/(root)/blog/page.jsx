import { styles } from '@/components/helpers/helpers'
import CustomImage from '@/components/shared/image'
import { axiosClient, NEXT_PUBLIC_URL } from '@/http/axios'
import Link from 'next/link'
import React from 'react'
import moment from 'moment'
import { withSeo } from '@/lib/seo'

const getData = async () => {
    try {
        const { data } = await axiosClient.get('/blog/all/1/3')

        return data
    } catch (error) {
        console.log(error)
    }
}

const baseMeta = {
    title: 'Блог | Whale store',
    description: 'Whale store - Актуальные новости и акции о нашем магазине оригинальной техники! Заказывайте с выгодой у нас.',
}

const page = async () => {
    const data = await getData()
    return (
        <>
            <div className='laptop:w-[1400px] w-[94%] mx-auto space-y-5 xl:space-y-10  overflow-hidden pb-16 laptop:pb-20 mt-5 xl:mt-[30px]'>
                {/* Links */}
                <div className='flex items-center gap-2.5'>
                    <Link href={`/`} className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] underline hover:text-[#26486C]`}>Главная</Link>
                    <div className='min-w-[5px] h-[5px] rounded-full bg-[#71829A]'></div>
                    <Link href={`/blog`} className={`${styles.active} text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] hover:text-[#26486C]`}>Блог</Link>
                </div>

                <h2 className='text-[20px] font-semibold text-[#141615] leading-[130%] xl:text-[32px] laptop:text-[36px]'>
                    Блог
                </h2>

                <div className='w-full grid md:grid-cols-2 xl:grid-cols-3 gap-2.5'>
                    {data?.data?.map((c) => (
                        <Link href={`/blog/${c?.slug}`} key={c?.id} className='w-full h-[232px] xl:h-[300px] relative cursor-pointer'>
                            <CustomImage image={`${NEXT_PUBLIC_URL}/${c?.image}`} title="hero" fill className="w-full h-full object-cover rounded-[10px] sm:rounded-[15px] pointer-events-none select-none" />
                            <div className='w-full h-full absolute group inset-0 p-[7px] sm:p-[15px] flex flex-col justify-between'>
                                <div className='w-fit h-5 xl:h-[34px] sm:h-7 bg-[#FF0B66] rounded-[10px] bg-green flex items-center justify-center px-[9.5px]'>
                                    <p className='font-medium text-white text-[11px] sm:text-[14px] leading-[100%]'>Новое поступление</p>
                                </div>

                                <div className='w-full flex items-end justify-between pb-2.5'>
                                    <div className='flex flex-col gap-[5px] sm:gap-[9px] max-w-[269px]'>
                                        <p className='font-normal text-white text-[12px] sm:text-[14px] leading-4 sm:leading-5 select-none'>
                                            {moment(c?.createdAt).locale('ru').format('D MMM YYYY')}
                                        </p>
                                        <p className='font-semibold text-white text-[12px] sm:text-[14px] leading-4 sm:leading-5 select-none'>
                                            {c?.title}
                                        </p>
                                    </div>

                                    <div className={`${styles.active}`}>
                                        <svg width={24} height={24} viewBox="0 0 24 24" className="stroke-[#71829A] group-hover:stroke-white" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M13.8462 18.1539L20 12L13.8462 5.84619" strokeWidth={2} strokeLinecap="round" />
                                            <path d="M20 12H4" strokeWidth={2} strokeLinecap="round" />
                                        </svg>

                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

            </div>
        </>
    )
}

export default page

export const metadata = withSeo(baseMeta, '/blog')
