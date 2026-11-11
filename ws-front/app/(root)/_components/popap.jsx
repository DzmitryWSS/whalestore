"use client"

import { styles } from "@/components/helpers/helpers";
import CustomImage from "@/components/shared/image"
import { usePopap } from "@/components/store/use-popap";
import { X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

const Popap = () => {
    const { open, setOpen } = usePopap();

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[9999999999999] flex items-center justify-center p-4">
            {/* Modern overlay */}
            <div
                className="absolute inset-0"
                onClick={() => setOpen(false)}
            />
            {/* subtle noise */}
            <div className="pointer-events-none absolute inset-0 opacity-[0.08] bg-[url('/images/noise.png')] bg-repeat" />

            <div className="relative w-[355px] h-[355px] xl:w-[500px] xl:h-[500px]">
                {/* Close – minimal, card ichida */}
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="
      absolute top-2 right-2 z-20
      size-7
      flex items-center justify-center
      rounded-full
      bg-black/40 backdrop-blur-sm
      hover:bg-black/60
      transition cursor-pointer
    "
                >
                    <X className="text-white size-4" />
                </button>

                {/* Card */}
                <div className="relative w-full h-full rounded-[18px] overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
                    <CustomImage
                        image={"/images/63f26663-1.png"}
                        title="popap"
                        fill
                        className="w-full h-full object-cover"
                    />

                    {/* Overlay for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />

                    <div className="flex flex-col absolute inset-0 p-2.5 xl:p-6 gap-[15px] xl:gap-[40px]">
                        <p className="text-[20px] font-poppins xl:text-[32px] font-semibold mt-2 xl:mt-6 text-white leading-[140%]">
                            Поменяй старую <br className="xl:block hidden" />
                            технику <br className="xl:hidden" />
                            на новейшие <br className="xl:block hidden" />
                            модели!
                        </p>

                        <Link href={'/trade-in'}
                            onClick={() => setOpen(false)}
                            className={`
                xl:w-[227px] w-[211px] h-[50px] xl:h-[60px]
                rounded-[16px]
                flex items-center justify-center gap-[15px]
                text-white text-[14px] laptop:text-[16px]
                bg-[#FF0B66]
                shadow-[0_16px_40px_rgba(255,11,102,0.35)]
                transition-all duration-200
                hover:brightness-110 active:scale-[0.98]
                ${styles.active}
              `}
                        >
                            Узнать больше
                            <svg width={24} height={24} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M13.8462 18.1539L20 12L13.8462 5.84619" stroke="white" strokeWidth={2} strokeLinecap="round" />
                                <path d="M20 12H4" stroke="white" strokeWidth={2} strokeLinecap="round" />
                            </svg>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Popap;
