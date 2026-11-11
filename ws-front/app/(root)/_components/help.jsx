"use client"

import { styles } from "@/components/helpers/helpers"
import CustomImage from "@/components/shared/image"
import { useHelp } from "@/components/store/use-help"
import Link from "next/link"
import React from "react"

const Help = () => {
    const { setOpen } = useHelp()

    return (
        <div className="w-[94%] laptop:w-[1296px] mx-auto space-y-4 xl:space-y-6">

            {/* TOP GRID */}
            <div className="w-full grid xl:grid-cols-2 gap-4 xl:gap-6">

                {/* CARD 1 */}
                <div className="relative overflow-hidden rounded-[20px] xl:rounded-[40px] min-h-[320px] shadow-lg">
                    <CustomImage
                        image="/images/h1.svg"
                        fill
                        title="Whale Store"
                        className="w-full h-full object-cover"
                    />

                    {/* dark overlay FIX (white background bug fix) */}
                    <div className="absolute inset-0 bg-black/20" />

                    <div className="absolute inset-0 flex flex-col justify-center gap-4 p-5 xl:px-10 xl:py-8 text-white">

                        <p className="text-[20px] xl:text-[32px] font-semibold leading-tight">
                            Whale Store
                        </p>

                        <span className="text-[14px] xl:text-[16px] leading-[150%] opacity-90">
                            Честный магазин техники в Санкт-Петербурге
                        </span>

                        <ul className="text-[14px] xl:text-[16px] leading-[160%] space-y-1 list-disc pl-5 opacity-90">
                            <li>Работаем онлайн и на маркетплейсах.</li>
                            <li>Можно приехать и посмотреть товар вживую.</li>
                            <li>Адрес: Санкт-Петербург, Бухарестская 94к1.</li>
                            <li>Проверяем устройства и даём гарантию.</li>
                        </ul>
                    </div>
                </div>

                {/* CARD 2 */}
                <div className="relative overflow-hidden rounded-[20px] xl:rounded-[40px] min-h-[320px] shadow-lg">

                    <CustomImage
                        image="/images/h2.svg"
                        fill
                        title="Whale Store"
                        className="w-full h-full object-cover"
                    />

                    <div className="absolute inset-0 bg-black/20" />

                    <div className="absolute inset-0 flex flex-col justify-start gap-4 p-5 xl:px-10 xl:py-8 text-white">

                        <p className="text-[18px] xl:text-[24px] font-semibold leading-tight">
                            Сервис и гарантия
                        </p>

                        <span className="text-[14px] xl:text-[16px] leading-[160%] opacity-90">
                            Собственный сервисный центр с профессиональным оборудованием.
                            Ремонт Apple, Samsung, Xiaomi и других брендов.
                        </span>

                        <Link href="/repair" className="flex mt-auto items-center gap-2 opacity-95 hover:opacity-100">
                            <span>Сервис</span>
                            <span>→</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* BOTTOM CARD */}
            <div className="relative overflow-hidden rounded-[20px] xl:rounded-[40px] min-h-[260px] shadow-lg">

                <CustomImage
                    image="/images/h3.svg"
                    fill
                    title="Whale Store"
                    className="w-full h-full object-cover"
                />

                <div className="absolute inset-0 bg-black/20" />

                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center text-white px-4">

                    <p className="text-[20px] xl:text-[32px] font-semibold">
                        Нужна помощь в подборе?
                    </p>

                    <span className="text-[14px] xl:text-[16px] opacity-90">
                        Подберём технику под ваш бюджет
                    </span>

                    <button
                        onClick={() => setOpen(true)}
                        className={`
                            h-[50px] xl:h-[60px]
                            px-6
                            rounded-[14px]
                            flex items-center gap-3
                            bg-[#FF0B66]
                            text-white
                            border border-white/20
                            hover:opacity-90
                            transition
                            ${styles.active}
                        `}
                    >
                        Получить помощь
                        <span>→</span>
                    </button>
                </div>
            </div>

        </div>
    )
}

export default Help