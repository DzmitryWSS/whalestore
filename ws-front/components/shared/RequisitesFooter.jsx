import { Download, FileText } from "lucide-react"
import Link from "next/link"

const RequisitesFooter = () => {
    return (
        <div className="w-full flex lg:flex-row flex-col lg:items-center gap-2.5 text-[13px] leading-[140%] text-[#71829A]">
            <p className="font-semibold text-[#141615] text-[16px]">
                Реквизиты
            </p>

            <p>
                ИП Захаренко Д. К.
            </p>

            <p>
                ИНН: <span className="text-[#141615]">780547800106</span>
            </p>

            <p>
                ОГРНИП: <span className="text-[#141615]">324784700132946</span>
            </p>

            <p className="text-[12px]">
                Юр. адрес: г. Санкт-Петербург, Южное шоссе, д. 55, к. 3
            </p>

            <Link
                href="/contacts"
                className="underline text-[#26486C] hover:opacity-80 w-fit"
            >
                Все реквизиты
            </Link>

            {/* Fayl yuklash linklari */}
            <div className='flex flex-col gap-2 lg:hidden'>
                <a
                    href="/doc/Политика конфиденциальности.docx"
                    download="Политика конфиденциальности.docx"
                    className="text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] hover:text-[#141615] transition-colors flex items-center gap-2 group"
                >
                    <FileText size={16} className="text-[#71829A] group-hover:text-[#141615]" />
                    <span>Политика конфиденциальности</span>
                    <Download size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>

                <a
                    href="/doc/Пользовательское соглашение.docx"
                    download="Пользовательское соглашение.docx"
                    className="text-[13px] xl:text-[14px] leading-[100%] text-[#71829A] hover:text-[#141615] transition-colors flex items-center gap-2 group"
                >
                    <FileText size={16} className="text-[#71829A] group-hover:text-[#141615]" />
                    <span>Пользовательское соглашение</span>
                    <Download size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
            </div>
        </div>
    )
}


export default RequisitesFooter
