"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { axiosClient } from "@/http/axios"
import { toggleFunction } from "../helpers/helpers"
import { useSidebar } from "../store/use-sidebar"
import { useModelStrore } from "../store/use-model"
import { useBrandStrore } from "../store/use-brand"
import { useBt } from "../store/bt"
import { visibleCategories } from "@/lib/sections"

// ================= SORTING FUNCTIONS (same as CatalogModal) =================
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
  let m = name.match(/iPhone\s*(\d+)?\s*(Pro Max|Pro|Plus|Air)?/i);
  if (m) {
    return {
      family: "iPhone",
      gen: m[1] ? Number(m[1]) : 0,
      variant: normalize(m[2] || ""),
    };
  }

  // ---------- Samsung Galaxy S ----------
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

  return { family: "Other", gen: -1, variant: "" };
};

const sortModels = (a, b) => {
  const A = parseModel(a?.name);
  const B = parseModel(b?.name);

  if (A.gen !== B.gen) return B.gen - A.gen;

  const fa = familyPriority[A.family] ?? 0;
  const fb = familyPriority[B.family] ?? 0;
  if (fa !== fb) return fb - fa;

  const va = variantPriority[A.variant] ?? 0;
  const vb = variantPriority[B.variant] ?? 0;
  if (va !== vb) return vb - va;

  return normalize(a?.name).localeCompare(normalize(b?.name), "ru", { sensitivity: "base" });
};

// ================= DEFAULT CATEGORY DATA =================
const defaultSideData = [
  { id: 1, name: "Смартфоны", slug: "smartfony", isActive: true },
  { id: 6, name: "Смарт-часы", slug: "smart-chasy", isActive: false },
  { id: 2, name: "Планшеты", slug: "planshety", isActive: false },
  { id: 3, name: "Ноутбуки", slug: "noutbuki", isActive: false },
  { id: 7, name: "Наушники", slug: "naushniki", isActive: false },
  { id: 4, name: "Аксессуары", slug: "aksessuary", isActive: false },
  { id: 8, name: "Dyson", slug: "dyson", isActive: false },
]

export const topMenu = [
  { name: "Трейд-ин", slug: "trade-in" },
  { name: "Доставка", slug: "delivery" },
  { name: "Блог", slug: "blog" },
  { name: "Отзывы", slug: "reviews" },
  { name: "Контакты", slug: "contacts" },
  { name: "Гарантия и безопасность", slug: "warranty" },
  { name: "Рассрочка и кредит", slug: "rassrochka-i-kredit" },
]

const ClientSidebar = () => {
  const { open, setOpen } = useSidebar()
  const { id, setId: setModelId } = useModelStrore()
  const { id: brandId, setId: setBrandId } = useBrandStrore()

  const [sideData, setSideData] = useState(defaultSideData)
  const [categoryData, setCategoryData] = useState([])
  const [activeCategoryId, setActiveCategoryId] = useState(null)
  const [visibleModels, setVisibleModels] = useState({})
  const { isBt, setIsBt } = useBt()

  const activeSideDataSlug =
    sideData.find((item) => item.isActive)?.slug || sideData[0]?.slug

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
      fetchSideData()
    } else {
      document.body.style.overflow = "unset"
      setActiveCategoryId(null)
    }
  }, [open])

  const fetchSideData = async () => {
    try {
      const { data } = await axiosClient.get("/category")
      // names, order and hidden sections come from the admin
      const normalizedData = visibleCategories(data).map((item, idx) => ({
        ...item,
        isActive: idx === 0,
      }))
      setSideData(normalizedData)
    } catch (error) {
      setSideData(defaultSideData)
    }
  }

  const fetchCategoryData = async (categoryId) => {
    try {
      const { data } = await axiosClient.get(
        `/filtr/brands-and-models-by-category/${categoryId}`
      )
      setCategoryData(data)
      setVisibleModels({})
    } catch (error) {
      console.log("Error loading models:", error)
      setCategoryData([])
    }
  }

  const handleCategoryClick = (id) => {
    toggleFunction(setSideData, id)

    if (activeCategoryId === id) {
      setActiveCategoryId(null)
      setCategoryData([])
      setVisibleModels({})
    } else {
      setActiveCategoryId(id)
      fetchCategoryData(id)
    }
  }

  const handleShowMore = (brandId, totalModels) => {
    setVisibleModels((prev) => {
      const currentCount = prev[brandId] || 5
      const newCount = Math.min(currentCount + 5, totalModels)
      return { ...prev, [brandId]: newCount }
    })
  }

  useEffect(() => {
    setIsBt(false)
  }, [activeSideDataSlug])

  return (
    open && (
      <div className="w-full md:hidden fixed top-[172px] h-[calc(100vh-172px)] left-0 bg-white z-50 overflow-y-auto">
        <div className="w-full flex flex-col py-4">
          <div className="flex flex-col gap-1">
            {sideData.map((item) => {
              const isOpen = activeCategoryId === item.id
              return (
                <div key={item.id} className="w-full space-y-2.5">
                  <button
                    onClick={() => handleCategoryClick(item.id)}
                    className={`w-full flex items-center justify-between py-4 rounded-[10px] px-4 text-left ${item.isActive ? "bg-[#f5f5f5]" : "bg-white"
                      }`}
                  >
                    <span
                      className={`text-[16px] font-medium ${isOpen ? "text-[#141615]" : "text-[#71829A]"
                        }`}
                    >
                      {item.name}
                    </span>

                    <ChevronDown
                      className={`w-5 h-5 transition-transform ${isOpen ? "rotate-180 text-[#141615]" : "text-[#71829A]"
                        }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5">
                      <div className="bg-white rounded-[15px] border border-[#f5f5f5] p-4 mb-3">
                        {categoryData.length === 0 ? (
                          <p className="text-sm text-gray-500">Нет моделей</p>
                        ) : (
                          categoryData
                            ?.sort((a, b) => {
                              if (a.brand === "Apple") return -1
                              if (b.brand === "Apple") return 1
                              return 0
                            })
                            .map((brand) => (
                              <div key={brand.id} className="mb-4 space-y-2.5">
                                <Link
                                  href={`/catalog/${activeSideDataSlug}`}
                                  onClick={() => {
                                    setBrandId(brand.id)
                                    setModelId(null)
                                    setOpen(false)
                                    setActiveCategoryId(null)
                                  }}
                                  className="text-[16px] font-bold text-[#141615] leading-[100%] mb-2 block"
                                >
                                  {brand.brand}
                                </Link>

                                <div className="flex flex-col gap-1">
                                  {/* FIXED: Sorted models here */}
                                  {[...(brand.models ?? [])]
                                    .sort(sortModels)
                                    .slice(0, visibleModels[brand.id] || 5)
                                    .map((model) => (
                                      <Link
                                        key={model.id}
                                        href={`/catalog/${activeSideDataSlug}`}
                                        onClick={() => {
                                          setBrandId(brand.id)
                                          setModelId(model.id)
                                          setOpen(false)
                                          setActiveCategoryId(null)
                                        }}
                                        className="text-[14px] text-[#71829A] leading-[100%] pl-1"
                                      >
                                        {model.name}
                                      </Link>
                                    ))}

                                  {brand.models?.length > 5 &&
                                    (visibleModels[brand.id] || 5) <
                                    brand.models.length && (
                                      <button
                                        className="text-[14px] text-blue-600 pl-1 mt-1"
                                        onClick={() =>
                                          handleShowMore(
                                            brand.id,
                                            brand.models.length
                                          )
                                        }
                                      >
                                        Показать еще
                                      </button>
                                    )}
                                </div>
                              </div>
                            ))
                        )}
                      </div>
                    </div>
                  )}

                </div>
              )
            })}
            <Link onClick={() => {
              setIsBt(true)
              setOpen(false)
              setActiveCategoryId(null)
            }} href="/catalog/smartfony" className="bg-white rounded-[15px] border border-[#f5f5f5] p-4 mb-3 text-[16px] font-bold text-[#141615] leading-[100%] block">
              Б/У товары
            </Link>

          </div>

          <div className="mt-6 pt-4 border-t border-gray-200 px-5">
            <div className="flex flex-wrap items-center gap-5 justify-center">
              {topMenu.map((item, i) => (
                <Link
                  key={i}
                  href={`/${item.slug}`}
                  onClick={() => setOpen(false)}
                  className="text-[14px] text-[#71829A]"
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <div className="mt-6 text-center">
              <a
                href="tel:+70000000000"
                className="text-[16px] font-semibold text-[#26486C]"
              >
                +7 (967) 536-89-03
              </a>
              <p className="text-[13px] text-[#71829A] mt-1">Заказать звонок</p>
            </div>
          </div>
        </div>
      </div>
    )
  )
}

export default ClientSidebar