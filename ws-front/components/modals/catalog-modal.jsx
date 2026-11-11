"use client"
import { motion, AnimatePresence } from "framer-motion"
import { useCatalogModal } from "../store/use-catalog-modal"
import { useEffect, useState } from "react"
import { styles, toggleFunction } from "../helpers/helpers"
import { axiosClient } from "@/http/axios"
import { ChevronRight } from "lucide-react"
import Link from "next/link"
import { useModelStrore } from "../store/use-model"
import { useBrandStrore } from "../store/use-brand"
import { useBt } from "../store/bt"
import { useRouter } from "next/navigation"

const CatalogModal = () => {
    const { open, setOpen } = useCatalogModal()
    const [sideData, setSideData] = useState(IData)
    const [data, setData] = useState([])
    const { id, setId: setModelId } = useModelStrore()
    const { id: brandId, setId: setBrandId } = useBrandStrore()
    const { isBt, setIsBt } = useBt()
    const router = useRouter()

    const normalize = (s = "") => s.replace(/\s+/g, " ").trim();

    const variantPriority = {
        // iPhone
        "": 0,
        "Plus": 1,
        "Pro": 2,
        "Pro Max": 3,
        "Air": 4,

        // Samsung
        "FE": 1,
        "Edge": 2,
        "+": 3,
        "Ultra": 4,
    };

    const familyPriority = {
        // Samsung
        "S": 3,
        "Z Fold": 2,
        "Z Flip": 1,

        // iPhone
        "iPhone": 10,
    };

    const parseModel = (rawName) => {
        const name = normalize(rawName);

        // ---------- iPhone ----------
        // Apple iPhone 17 Pro Max / iPhone 16 / iPhone Air ...
        let m = name.match(/iPhone\s*(\d+)?\s*(Pro Max|Pro|Plus|Air)?/i);
        if (m) {
            return {
                family: "iPhone",
                gen: m[1] ? Number(m[1]) : 0,
                variant: normalize(m[2] || ""),
            };
        }

        // ---------- Samsung Galaxy S ----------
        // Samsung Galaxy S25 / S25 + / S25 Ultra / S25 FE / S25 Edge
        m = name.match(/Galaxy\s*S\s*(\d+)\s*(Ultra|FE|Edge|\+)?/i);
        if (m) {
            return {
                family: "S",
                gen: Number(m[1]),
                variant: normalize(m[2] || ""),
            };
        }

        // ---------- Samsung Galaxy Z Fold ----------
        m = name.match(/Galaxy\s*Z\s*Fold\s*(\d+)\s*(FE)?/i);
        if (m) {
            return {
                family: "Z Fold",
                gen: Number(m[1]),
                variant: normalize(m[2] || ""),
            };
        }

        // ---------- Samsung Galaxy Z Flip ----------
        m = name.match(/Galaxy\s*Z\s*Flip\s*(\d+)\s*(FE)?/i);
        if (m) {
            return {
                family: "Z Flip",
                gen: Number(m[1]),
                variant: normalize(m[2] || ""),
            };
        }

        // fallback (noma'lum nomlar pastga tushib ketsin)
        return { family: "Other", gen: -1, variant: "" };
    };

    const sortModels = (a, b) => {
        const A = parseModel(a?.name);
        const B = parseModel(b?.name);

        // 1) Avlod: yangi tepada
        if (A.gen !== B.gen) return B.gen - A.gen;

        // 2) Family priority
        const fa = familyPriority[A.family] ?? 0;
        const fb = familyPriority[B.family] ?? 0;
        if (fa !== fb) return fb - fa;

        // 3) Variant priority (Ultra/Pro Max tepada)
        const va = variantPriority[A.variant] ?? 0;
        const vb = variantPriority[B.variant] ?? 0;
        if (va !== vb) return vb - va;

        // 4) Oxiri: alphabet
        return normalize(a?.name).localeCompare(normalize(b?.name), "ru", { sensitivity: "base" });
    };



    // names, order and hidden sections set in the admin («Разделы и подгруппы»)
    useEffect(() => {
        if (!open) return
        axiosClient.get('/sections/public').then(({ data }) => {
            if (!Array.isArray(data) || !data.length) return
            const rank = new Map(data.map((c, i) => [c.slug, i]))
            const byslug = new Map(data.map(c => [c.slug, c]))
            setSideData(prev => {
                const kept = prev.filter(x => x.id === 11 || (byslug.has(x.slug) && !byslug.get(x.slug).hidden))
                    .map(x => (x.id === 11 ? x : { ...x, name: byslug.get(x.slug).name }))
                const head = kept.filter(x => x.id !== 11).sort((a, b) => rank.get(a.slug) - rank.get(b.slug))
                return [...head, ...kept.filter(x => x.id === 11)]
            })
        }).catch(() => { })
    }, [open])

    useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = 'unset'
        }
    }, [open])

    const toggleSide = (id) => {
        if (id === 11) {
            setIsBt(true)
            router.push("/catalog/smartfony")
            setOpen(false)
            return
        }
        toggleFunction(setSideData, id)
        getData(id)

    }

    const getData = async (id) => {
        try {
            const { data } = await axiosClient.get(`/filtr/brands-and-models-by-category/${id}`)
            setData(data)
        } catch (error) {
            console.log(error)
        }
    }

    let activeSideDataSlug = sideData?.find(item => item.isActive)?.slug

    useEffect(() => {
        getData(1)
        setSideData(IData)
    }, [])

    const sortedData = [...data].sort((a, b) => {
        if (a.brand === "Apple") return -1
        if (b.brand === "Apple") return 1
        return 0
    })

    useEffect(() => {
        setIsBt(false)
    }, [activeSideDataSlug])

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-50 flex justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setOpen(false)}
                >
                    {/* Background overlay */}
                    <div className="absolute inset-0 bg-transparent"></div>

                    {/* Modal body */}
                    <motion.div
                        initial={{ y: -50, opacity: 0 }}     // ochilish
                        animate={{ y: 0, opacity: 1 }}       // ko‘rinish
                        exit={{ y: -50, opacity: 0 }}        // yopilish
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="relative w-[94%] laptop:w-[1296px] max-h-[634px] bg-white mt-[140px] rounded-[15px] shadow-cat"
                        onClick={(e) => e.stopPropagation()} // modal ichiga bosganda yopilmasligi uchun
                    >
                        {/* Content */}
                        <div className="w-full h-full p-6 flex items-start gap-6">
                            {/* left */}
                            <div className="min-w-[392px] flex flex-col border border-[#f5f5f5] rounded-[15px]">
                                {sideData.map((item) => (
                                    <div key={item?.id} onClick={() => toggleSide(item?.id)} className={`w-full h-[54px] rounded-[15px] ${styles.active} flex items-center justify-between ${item?.isActive && "bg-[#F5F5F5]"} px-[15px]`}>
                                        <p className={`text-[14px font-semibold ${!item?.isActive ? "text-[#71829A]" : "text-[#141615]"}`}>{item?.name}</p>
                                        <div>
                                            <ChevronRight className={`${!item?.isActive ? "text-[#71829A]" : "text-[#141615]"}`} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {/* right */}
                            <div className="w-full grid grid-cols-4 gap-2.5">
                                {sortedData?.map((item) => (
                                    <div key={item?.id} className="w-full min-h-72 border border-[#f5f5f5] rounded-[15px] flex flex-col p-[15px] gap-[15px]">
                                        <Link href={`/catalog/${activeSideDataSlug}`}
                                            onClick={() => {
                                                setBrandId(item?.id)
                                                setModelId(null)
                                                setOpen(false)
                                            }}
                                            className="text-[20px] font-bold text-[#141615] leading-[100%]">{item?.brand}</Link>

                                        <div className="w-full flex flex-col gap-2.5 xl:gap-3">
                                            {[...(item?.models ?? [])].sort(sortModels)?.map((model, idx) => (
                                                <Link href={`/catalog/${activeSideDataSlug}`}
                                                    key={idx}
                                                    onClick={() => {
                                                        setModelId(model?.id)
                                                        setOpen(false)
                                                    }}
                                                    className="text-[14px] text-[#71829A] hover:text-[#26486C] leading-[120%] transition-all cursor-pointer"
                                                >
                                                    {model?.name}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

export default CatalogModal

const IData = [
    { id: 1, name: "Смартфоны", isActive: true, "slug": "smartfony", },
    { id: 6, name: "Смарт-часы", isActive: false, "slug": "smart-chasy", },
    { id: 8, name: "Dyson", isActive: false, "slug": "dyson", },
    { id: 2, name: "Планшеты", isActive: false, "slug": "planshety", },
    { id: 3, name: "Ноутбуки", isActive: false, "slug": "noutbuki", },
    { id: 7, name: "Наушники", isActive: false, "slug": "naushniki", },
    { id: 4, name: "Аксессуары", isActive: false, "slug": "aksessuary", },
    { id: 5, name: "Игровые консоли", isActive: false, "slug": "igrovye-konsoli", },
    { id: 9, name: "Камеры", isActive: false, "slug": "kamery", },
    { id: 10, name: "Аудио", isActive: false, "slug": "audio", },
    { id: 11, name: "Б/У", isActive: false, "slug": "smartfony", },
]