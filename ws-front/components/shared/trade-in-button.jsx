"use client"
import Link from 'next/link'
import { ArrowRightLeft } from 'lucide-react'
import { usePathname } from 'next/navigation'

const TradeInButton = ({ mobile }) => {
    const pathname = usePathname()

    const handleScroll = (e) => {
        if (pathname === '/trade-in') {
            e.preventDefault();
            const el = document.getElementById('calculator');
            if (el) {
                const headerOffset = 180;
                const elementPosition = el.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
            }
        }
    }

    return (
        <Link
            href="/trade-in#calculator"
            onClick={handleScroll}
            className={`
                flex items-center justify-center bg-[#106FFF] hover:bg-[#d8e965] text-white hover:text-[#141615] rounded-[15px] transition-colors shrink-0
                ${mobile ? 'px-3 h-[60px] gap-2' : 'px-4 h-[60px] gap-2'}
            `}
        >
            <ArrowRightLeft size={mobile ? 20 : 24} strokeWidth={2.5} />
            <div className={`flex flex-col text-left font-bold leading-[1.1] ${mobile ? 'text-[11px]' : 'text-[13px]'}`}>
                <span>Трейд-ин</span>
                <span>Выкуп</span>
            </div>
        </Link>
    )
}

export default TradeInButton
