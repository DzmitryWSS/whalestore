import { styles } from '@/components/helpers/helpers'
import Link from 'next/link'
import React from 'react'

const MainLink = ({ item, setBrandId, setModelId }) => {
    return (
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
    )
}

export default MainLink