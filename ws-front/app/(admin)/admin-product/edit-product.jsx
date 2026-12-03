"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import { $axiosAdmin, NEXT_PUBLIC_URL } from "@/http/axios"
import { X, Trash2, Plus, Upload, Check, Edit } from "lucide-react"

import { Input } from "@/components/ui/input"
import { colorHex } from "./colorHex"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ProductSeo from "@/components/admin/product-seo"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command"

export function EditProduct({ edit, setEdit, productId, onProductUpdated, getData }) {
    const [loading, setLoading] = useState(false)
    const [brands, setBrands] = useState([])
    const [categories, setCategories] = useState([])
    const [subOptions, setSubOptions] = useState([]) // подгруппы разделов («Разделы и подгруппы»)
    useEffect(() => { $axiosAdmin.get("/sections/options").then(r => setSubOptions(r.data || [])).catch(() => { }) }, [])
    const [memoriesList, setMemoriesList] = useState([])
    const [condition, setCondition] = useState([])
    const [color, setColor] = useState([])
    const [model, setModel] = useState([])
    const [variants, setVariants] = useState([])
    const [simTypes, setSimTypes] = useState([])
    const [productFormat, setProductFormat] = useState("variable")
    const [productSlug, setProductSlug] = useState("") // the product's address: its «SEO» block is keyed by it
  const [activeVar, setActiveVar] = useState(0)

    const [formData, setFormData] = useState({
        title: "",
        rating: "",
        description: "",
        article: "",
        brandId: "",
        categoryId: "",
        subgroupId: "",
        conditionId: "",
        modelId: "",
        type: "",
        class: "",
        line: "",
        series: "",
        system: "",
        version: "",
        diagonal: "",
        size: "",
        screenType: "",
        resolution: "",
        refreshRate: "",
        density: "",
        brightness: "",
        glass: "",
        aod: "",
        akb: "", // Для Б/У
        isNew: false,
        isHit: false,
        isHero: false,
        isBt: false
    })

    // ✅ YANGI: SimType narxini tahrirlash uchun state
    const [editingSimType, setEditingSimType] = useState(null)
    const [editPrice, setEditPrice] = useState("")

    const fetchProduct = async () => {
        try {
            const { data } = await $axiosAdmin.get(`/product/${productId}`)
            console.log('Fetched product:', data)
            setProductSlug(data.slug || "")

            setFormData({
                title: data.title || "",
                rating: data.rating || "",
                description: data.description || "",
                article: data.article || "",
                brandId: data.brandId || "",
                categoryId: data.categoryId || "",
                subgroupId: data.subgroupId || "",
                conditionId: data.conditionId || "",
                modelId: data.modelId || "",
                type: data.type || "",
                class: data.class || "",
                line: data.line || "",
                series: data.series || "",
                system: data.system || "",
                version: data.version || "",
                diagonal: data.diagonal || "",
                size: data.size || "",
                screenType: data.screenType || "",
                resolution: data.resolution || "",
                refreshRate: data.refreshRate || "",
                density: data.density || "",
                brightness: data.brightness || "",
                glass: data.glass || "",
                aod: data.aod || "",
                akb: data.akb || "",
                isNew: data.isNew ?? false,
                isHit: data.isHit ?? false,
                isHero: data.isHero ?? false,
                isBt: data.isBt ?? false
            })

            // ✅ YANGILANGAN: Variantlarni simTypes bilan (narx bilan birga)
            if (data?.variants) {
                const formattedVariants = data.variants.map(variant => ({
                        ...variant,
                        // ✅ YANGI: simTypes array'ini ob'ekt shaklida (simTypeId va price bilan)
                        simTypes: variant.simTypes?.map(st => ({
                            simTypeId: st.simTypeId,
                            price: st.price === variant.price ? "" : st.price
                        })) || [],
                        // Variant rasmlari
                        images: variant.images?.map(img => ({
                            id: img.id,
                            path: img.path,
                            preview: `${NEXT_PUBLIC_URL}/${img.path}`,
                            isExisting: true
                        })) || [],
                        description: variant?.description || "",
                }))
                setVariants(formattedVariants)
                if (formattedVariants.length === 1) {
                    setProductFormat("simple")
                } else {
                    setProductFormat("variable")
                }
                console.log('Formatted variants with simTypes:', formattedVariants)
            }
        } catch (err) {
            console.error(err)
            toast.error("Ошибка при загрузке данных продукта")
        }
    }

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [
                    { data: brands },
                    { data: categories },
                    { data: memories },
                    { data: conditions },
                    { data: colors },
                    { data: models },
                    { data: simTypes }
                ] = await Promise.all([
                    $axiosAdmin.get("/brand"),
                    $axiosAdmin.get("/category"),
                    $axiosAdmin.get("/memory"),
                    $axiosAdmin.get("/condition"),
                    $axiosAdmin.get("/color"),
                    $axiosAdmin.get("/product-model"),
                    $axiosAdmin.get("/simtype")
                ])

                setModel(models)
                setBrands(brands)
                setCategories(categories)
                setMemoriesList(memories)
                setCondition(conditions)
                setColor(colors)
                setSimTypes(simTypes)
            } catch (err) {
                console.error(err)
                toast.error("Ошибка при загрузке данных")
            }
        }

        if (productId) {
            fetchData()
            fetchProduct()
        }
    }, [productId])

    const handleChange = (key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }))
    }

    const activeVarIdx = Math.max(0, Math.min(activeVar, variants.length - 1))
  const addVariant = () => {
        setVariants(prev => [...prev, {
            memoryId: "",
            price: "",
            oldPrice: "",
            discount: "",
            isAvailable: true,
            stock: "0",
            colorId: "",
            images: [],
            diagonal: "",
            size: "",
            simTypes: [], // ✅ YANGI: ob'ektlar array'i
            description: ""
        }])
    }

    const updateVariant = (index, field, value) => {
        setVariants(prev => prev.map((variant, i) =>
            i === index ? { ...variant, [field]: value } : variant
        ))
    }

    // ✅ YANGILANGAN: SimType qo'shish (narx bilan)
    const addSimType = (variantIndex, simTypeId, customPrice = null) => {
        setVariants(prev => prev.map((variant, i) => {
            if (i === variantIndex) {
                const currentSimTypes = variant.simTypes || []

                // Agar allaqachon bor bo'lsa, uni yangilash
                const existingIndex = currentSimTypes.findIndex(st => st.simTypeId === simTypeId)
                if (existingIndex >= 0) {
                    const updated = [...currentSimTypes]
                    updated[existingIndex] = {
                        simTypeId,
                        price: customPrice || ""
                    }
                    return { ...variant, simTypes: updated }
                } else {
                    // Yangi qo'shish
                    return {
                        ...variant,
                        simTypes: [
                            ...currentSimTypes,
                            {
                                simTypeId,
                                price: customPrice || ""
                            }
                        ]
                    }
                }
            }
            return variant
        }))
    }

    // ✅ YANGILANGAN: SimType'ni o'chirish
    const removeSimType = (variantIndex, simTypeId) => {
        setVariants(prev => prev.map((variant, i) =>
            i === variantIndex
                ? {
                    ...variant,
                    simTypes: (variant.simTypes || []).filter(st => st.simTypeId !== simTypeId)
                }
                : variant
        ))
    }

    // ✅ YANGI: SimType narxini yangilash
    const updateSimTypePrice = (variantIndex, simTypeId, price) => {
        setVariants(prev => prev.map((variant, i) => {
            if (i === variantIndex) {
                const updatedSimTypes = (variant.simTypes || []).map(st =>
                    st.simTypeId === simTypeId
                        ? { ...st, price: price || variant.price }
                        : st
                )
                return { ...variant, simTypes: updatedSimTypes }
            }
            return variant
        }))
    }

    // ✅ YANGI: Narxni tahrirlash boshlash
    const startEditPrice = (variantIndex, simType) => {
        setEditingSimType({ variantIndex, ...simType })
        setEditPrice(simType.price === variants[variantIndex]?.price ? "" : simType.price)
    }

    // ✅ YANGI: Narxni saqlash
    const savePrice = () => {
        if (editingSimType) {
            const priceValue = editPrice === "" ? null : Number(editPrice)
            updateSimTypePrice(editingSimType.variantIndex, editingSimType.simTypeId, priceValue)
            setEditingSimType(null)
            setEditPrice("")
        }
    }

    // ✅ YANGI: Narxni o'chirish (asosiy narxga qaytarish)
    const resetPrice = () => {
        if (editingSimType) {
            updateSimTypePrice(editingSimType.variantIndex, editingSimType.simTypeId, null)
            setEditingSimType(null)
            setEditPrice("")
        }
    }

    const clearSimTypes = (variantIndex) => {
        setVariants(prev => prev.map((variant, i) =>
            i === variantIndex ? { ...variant, simTypes: [] } : variant
        ))
    }

    const addVariantImages = (index, newFiles) => {
        setVariants(prev => prev.map((variant, i) =>
            i === index ? {
                ...variant,
                images: [
                    ...variant.images,
                    ...Array.from(newFiles).map(file => ({
                        _id: crypto.randomUUID(),
                        file,
                        preview: URL.createObjectURL(file),
                        isExisting: false
                    }))
                ]
            } : variant
        ))
    }

    const removeVariantImage = (variantIndex, imageIndex) => {
        setVariants(prev => prev.map((variant, i) => {
            if (i === variantIndex) {
                const imageToRemove = variant.images[imageIndex];
                if (imageToRemove.isExisting && imageToRemove.id) {
                    $axiosAdmin.delete(`/product/variant/${variant.id}/images/${imageToRemove.id}`)
                        .then(() => {
                            toast.success("Изображение удалено")
                        })
                        .catch(err => {
                            console.error(err)
                            toast.error("Ошибка при удалении изображения")
                        })
                }
                return {
                    ...variant,
                    images: variant.images.filter((_, j) => j !== imageIndex)
                }
            }
            return variant
        }))
    }

    const removeVariant = async (id) => {
        const isOk = window.confirm("Вы уверены, что хотите удалить вариант?")

        if (!isOk) return

        try {
            await $axiosAdmin.delete(`/product/variant/remove/${id}`)
            setVariants(prev => prev.filter(variant => variant.id !== id))
            toast.success("Вариант удалён")
        } catch (err) {
            console.error(err)
            toast.error("Ошибка при удалении варианта")
        }
    }


    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        // Проверка цены
        let isPriceInvalid = false;
        for (const v of variants) {
            // Prices live on the SIM rows only when the variant has some; without SIM types the variant's own price is checked (else branch)
            if (productFormat === "variable" && (formData.categoryId == 1 || formData.categoryId == 2) && v.simTypes && v.simTypes.length > 0) {
                for (const st of v.simTypes) {
                    // a SIM row with the same price as the variant is loaded with an empty price (= «as the variant»; the submit below does the same)
                    const own = st.price !== null && st.price !== undefined && String(st.price).trim() !== "";
                    const simPrice = own ? Number(st.price) : Number(v.price);
                    if ((!own && String(v.price ?? "").trim() === "") || isNaN(simPrice) || simPrice < 0 || (simPrice > 0 && simPrice < 1000)) {
                        isPriceInvalid = true;
                        break;
                    }
                }
            } else {
                const strPrice = String(v.price ?? "").trim();
                const mainPrice = Number(v.price);
                if (strPrice === "" || isNaN(mainPrice) || mainPrice < 0 || (mainPrice > 0 && mainPrice < 1000)) {
                    isPriceInvalid = true;
                    break;
                }
                if (v.simTypes && v.simTypes.length > 0) {
                    for (const st of v.simTypes) {
                        const simPrice = (st.price && String(st.price).trim() !== "") ? Number(st.price) : mainPrice;
                        if (isNaN(simPrice) || simPrice < 0 || (simPrice > 0 && simPrice < 1000)) {
                            isPriceInvalid = true;
                            break;
                        }
                    }
                }
            }
        }

        if (isPriceInvalid) {
          alert("Нельзя поставить цену ниже 1000р (кроме 0)");
          toast.error("Нельзя поставить цену ниже 1000р (кроме 0)");
          setLoading(false);
          return;
        }

        try {
            const data = new FormData()

            // Asosiy form ma'lumotlari
            Object.entries(formData).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== "") {
                    if (key === "isNew" || key === "isHit" || key === "isHero" || key === "isBt") {
                        data.append(key, value.toString())
                    } else {
                        data.append(key, value.toString())
                    }
                }
            })
            // пустая подгруппа — тоже значение: снимаем подгруппу (при смене раздела сервер сам её сбросит)
            if (formData.subgroupId === "") data.append("subgroupId", "")

            // ✅ YANGILANGAN: VARIANTLARNI YUBORISH (simTypes bilan)
            const variantsData = variants.map((variant, index) => {
                let finalMainPrice = Number(variant.price);
                if (productFormat === "variable" && (formData.categoryId == 1 || formData.categoryId == 2)) {
                    finalMainPrice = variant.simTypes && variant.simTypes.length > 0 
                        ? Math.min(...variant.simTypes.map(st => (st.price !== null && st.price !== undefined && String(st.price).trim() !== "") ? Number(st.price) : Number(variant.price))) 
                        : 0;
                }

                const variantData = {
                    id: variant.id || undefined,
                    memoryId: formData.categoryId < 4 ? Number(variant.memoryId) : 6,
                    price: finalMainPrice,
                    colorId: Number(variant.colorId),
                    oldPrice: variant.oldPrice ? Number(variant.oldPrice) : null,
                    discount: variant.discount ? Number(variant.discount) : null,
                    isAvailable: variant.isAvailable,
                    stock: Number(variant.stock || 0),
                    diagonal: variant.diagonal,
                    size: variant.size,
                    description: variant.description || "",
                    // ✅ YANGILANGAN: simTypes yuborish (narx bilan)
                    simTypes: (variant.simTypes || []).map(st => ({
                        simTypeId: st.simTypeId,
                        price: (st.price && String(st.price).trim() !== "") ? Number(st.price) : Number(variant.price)
                    })),
                    // Mavjud rasmlarni saqlash
                    images: variant.images
                        .filter(img => img.isExisting)
                        .map(img => ({
                            id: img.id,
                            path: img.path,
                            alt: `Variant image`
                        })),
                };
                return variantData;
            })

            data.append('variants', JSON.stringify(variantsData))

            // ✅ VARIANT RASMLARINI YUBORISH (faqat yangi qo'shilganlar)
            variants.forEach((variant, variantIndex) => {
                variant.images
                    .filter(img => !img.isExisting)
                    .forEach((img, imgIndex) => {
                        data.append(`variant_${variantIndex}_image_${imgIndex}`, img.file)
                    })
            })

            console.log('Sending update data with simTypes:', variantsData)
            const response = await $axiosAdmin.patch(`/product/${productId}`, data, {
                headers: { "Content-Type": "multipart/form-data" },
            })

            console.log('Update response:', response.data)
            toast.success("Продукт успешно обновлен!")

            if (onProductUpdated) {
                onProductUpdated()
            }
            getData()
            setEdit(false)
        } catch (err) {
            console.error('Update error:', err.response?.data || err)
            toast.error("Ошибка при обновлении продукта: " + (err.response?.data?.message || err.message))
        } finally {
            setLoading(false)
        }
    }

    // ✅ YANGILANGAN: SimType selector komponenti (narx bilan - AddProduct'dagi kabi)
    const SimTypeSelector = ({ variantIndex, variant }) => {
        const [open, setOpen] = useState(false)

        const selectedSimTypes = variant.simTypes || []
        const availableSimTypes = simTypes.filter(simType =>
            !selectedSimTypes.some(st => st.simTypeId === simType.id)
        )

        return (
            <div className="space-y-2">
                <Label className="text-sm font-medium">Тип SIM карты</Label>

                {/* Tanlangan simTypes ro'yxati */}
                {selectedSimTypes.length > 0 && (
                    <div className="space-y-2 mb-3">
                        {selectedSimTypes.map(st => {
                            const simType = simTypes.find(s => s.id === st.simTypeId)

                            // Narx tahrirlash rejimida
                            if (editingSimType?.variantIndex === variantIndex && editingSimType?.simTypeId === st.simTypeId) {
                                return (
                                    <div key={st.simTypeId} className="p-3 border rounded-lg bg-gray-50">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium">{simType.name}</span>
                                            <div className="flex gap-1">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={savePrice}
                                                    className="h-7 px-2"
                                                >
                                                    ✓
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        setEditingSimType(null)
                                                        setEditPrice("")
                                                    }}
                                                    className="h-7 px-2"
                                                >
                                                    ✕
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            {productFormat === "variable" ? (
                                                <div className="text-sm text-gray-600">
                                                    Цена для {simType.name}
                                                </div>
                                            ) : (
                                                <div className="text-sm text-gray-600">
                                                    Основная цена: <strong>{variant.price || 0} ₽</strong>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    type="number"
                                                    placeholder="Укажите цену"
                                                    value={editPrice}
                                                    onChange={(e) => setEditPrice(e.target.value)}
                                                    className="h-8 flex-1"
                                                    autoFocus
                                                />
                                                {productFormat === "simple" && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={resetPrice}
                                                        className="h-8 text-xs"
                                                    >
                                                        Сбросить
                                                    </Button>
                                                )}
                                            </div>
                                            {productFormat === "simple" && (
                                                <p className="text-xs text-gray-500">
                                                    Оставьте пустым для основной цены
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )
                            }

                            // Oddiy ko'rinish
                            return simType ? (
                                <div key={st.simTypeId} className="flex items-center justify-between p-2 border rounded-lg bg-gray-50">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{simType.name}</span>
                                            <span className="text-xs text-gray-500">
                                                {!st.price || st.price === "" || Number(st.price) === Number(variant.price)
                                                    ? "(основная цена)"
                                                    : `(${st.price} ₽)`}
                                            </span>
                                        </div>
                                        {st.price && st.price !== "" && Number(st.price) !== Number(variant.price) && (
                                            <div className="text-xs text-blue-600 mt-1">
                                                Цена: <strong>{st.price} ₽</strong>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {/* Narxni tahrirlash */}
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 w-8 p-0"
                                            onClick={() => startEditPrice(variantIndex, {
                                                ...simType,
                                                price: st.price,
                                                simTypeId: st.simTypeId
                                            })}
                                        >
                                            <Edit className="w-3 h-3" />
                                        </Button>

                                        {/* O'chirish */}
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                            onClick={() => removeSimType(variantIndex, st.simTypeId)}
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </Button>
                                    </div>
                                </div>
                            ) : null
                        })}
                    </div>
                )}

                {/* SimType qo'shish */}
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            className="w-full justify-start h-10"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Добавить тип SIM
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0" align="start">
                        <Command>
                            <CommandInput placeholder="Поиск типа SIM..." />
                            <CommandEmpty>Не найдено.</CommandEmpty>
                            <CommandGroup className="max-h-60 overflow-auto">
                                {availableSimTypes.map((simType) => (
                                    <CommandItem
                                        key={simType.id}
                                        value={simType.id}
                                        onSelect={() => {
                                            // Darhol asosiy narx bilan qo'shish
                                            addSimType(variantIndex, simType.id, null)
                                            setOpen(false)
                                        }}
                                    >
                                        {simType.name}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </Command>
                    </PopoverContent>
                </Popover>

                {selectedSimTypes.length > 0 && (
                    <div className="text-xs text-gray-500">
                        {selectedSimTypes.length} тип(ов) SIM
                        {selectedSimTypes.some(st => st.price !== Number(variant.price)) && (
                            <span className="text-blue-600 ml-2">
                                (с разными ценами)
                            </span>
                        )}
                    </div>
                )}
            </div>
        )
    }

    // Variant rasmlari komponenti
    const VariantImages = ({ variant, variantIndex }) => (
        <div className="mt-4 border-t pt-4">
            <Label className="text-sm font-medium mb-2 block">
                Изображения для этого варианта
            </Label>

            <div className="mb-3">
                <Input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => addVariantImages(variantIndex, e.target.files)}
                    className="cursor-pointer"
                    id={`variant-images-${variantIndex}`}
                />
                <Label htmlFor={`variant-images-${variantIndex}`} className="text-xs text-gray-500 mt-1 block">
                    Можно загрузить несколько изображений
                </Label>
            </div>

            {variant.images.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-3">
                    {variant.images.map((img, imgIndex) => (
                        <div key={img.id || img._id} className="relative group border rounded-lg overflow-hidden">
                            <img
                                src={img.preview}
                                alt={`Variant ${variantIndex + 1} image ${imgIndex + 1}`}
                                className="w-full h-24 object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => removeVariantImage(variantIndex, imgIndex)}
                                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition"
                            >
                                <X className="w-3 h-3" />
                            </button>
                            {img.isExisting && (
                                <div className="absolute bottom-0 left-0 right-0 bg-green-500 text-white text-xs p-1">
                                    Существующее
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-6 border-2 border-dashed rounded-lg">
                    <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-500 text-sm">Нет загруженных изображений</p>
                    <p className="text-gray-400 text-xs mt-1">Загрузите изображения для этого варианта</p>
                </div>
            )}
        </div>
    )

    return (
        <Sheet open={edit} onOpenChange={setEdit}>
            <SheetContent className="w-full sm:min-w-[80%] lg:min-w-[70%] px-6 pb-8 overflow-y-auto max-h-screen">
                <SheetHeader className="border-b pb-4">
                    <SheetTitle className="text-xl font-semibold">Редактировать продукт</SheetTitle>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="space-y-6 mt-6">
                    {/* Основная информация */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Основная информация</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="title" className="text-sm font-medium mb-2 block">
                                    Название *
                                </Label>
                                <Input
                                    id="title"
                                    disabled={loading}
                                    value={formData.title}
                                    onChange={e => handleChange("title", e.target.value)}
                                    className="h-11"
                                    placeholder="Введите название продукта"
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="article" className="text-sm font-medium mb-2 block">
                                    Артикул
                                </Label>
                                <Input
                                    id="article"
                                    disabled={loading}
                                    value={formData.article}
                                    onChange={e => handleChange("article", e.target.value)}
                                    className="h-11"
                                    placeholder="Артикул продукта"
                                />
                            </div>

                            <div>
                                <Label htmlFor="brandId" className="text-sm font-medium mb-2 block">
                                    Бренд *
                                </Label>
                                <select
                                    id="brandId"
                                    value={formData.brandId}
                                    onChange={e => handleChange("brandId", Number(e.target.value))}
                                    className="w-full h-11 border border-gray-300 rounded-md px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                >
                                    <option value="">Выберите бренд</option>
                                    {brands.map(b => (
                                        <option key={b.id} value={b.id}>{b.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <Label htmlFor="categoryId" className="text-sm font-medium mb-2 block">
                                    Категория *
                                </Label>
                                <select
                                    id="categoryId"
                                    value={formData.categoryId}
                                    onChange={e => handleChange("categoryId", Number(e.target.value))}
                                    className="w-full h-11 border border-gray-300 rounded-md px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                >
                                    <option value="">Выберите категорию</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                              <Label htmlFor="subgroupId" className="text-sm font-medium mb-2 block">
                                Подгруппа
                              </Label>
                              <select
                                id="subgroupId"
                                value={formData.subgroupId}
                                onChange={e => handleChange("subgroupId", e.target.value)}
                                className="w-full h-11 border border-gray-300 rounded-md px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              >
                                <option value="">{subOptions.some(o => o.categoryId === Number(formData.categoryId)) ? "Подобрать автоматически" : "Нет подгрупп"}</option>
                                {subOptions.filter(o => o.categoryId === Number(formData.categoryId)).map(o => (
                                  <option key={o.id} value={o.id}>{o.name}{o.hidden ? " (скрыта)" : ""}</option>
                                ))}
                              </select>
                            </div>

                            <div>
                                <Label htmlFor="rating" className="text-sm font-medium mb-2 block">
                                    Рейтинг
                                </Label>
                                <Input
                                    id="rating"
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="5"
                                    disabled={loading}
                                    value={formData.rating}
                                    onChange={e => handleChange("rating", e.target.value)}
                                    className="h-11"
                                    placeholder="4.5"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Варианты */}
                    <Card>
                        <CardHeader>
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <CardTitle>Формат и Варианты</CardTitle>
                                
                                <div className="flex items-center gap-2 p-1 bg-gray-100 rounded-lg">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (variants.length > 1 && productFormat === "variable") {
                                                const confirmed = window.confirm("Внимание! При выборе 'Обычный (1 вариант)' все дополнительные варианты будут удалены! Продолжить?");
                                                if (!confirmed) return;
                                            }
                                            setProductFormat("simple")
                                            if (variants.length === 0) addVariant()
                                            else if (variants.length > 1) setVariants([variants[0]])
                                        }}
                                        className={`px-3 py-1.5 text-sm rounded-md transition-all ${productFormat === "simple" ? "bg-white shadow-sm font-medium text-red-600" : "text-gray-500 hover:text-gray-900"}`}
                                    >
                                        Обычный (1 вариант)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setProductFormat("variable")}
                                        className={`px-3 py-1.5 text-sm rounded-md transition-all ${productFormat === "variable" ? "bg-white shadow-sm font-medium" : "text-gray-500 hover:text-gray-900"}`}
                                    >
                                        С вариациями
                                    </button>
                                </div>

                                {productFormat === "variable" && (
                                    <Button type="button" onClick={addVariant} size="sm">
                                        <Plus className="w-4 h-4 mr-1" />
                                        Добавить вариант
                                    </Button>
                                )}
                            </div>
                            
                            {productFormat === "simple" && (
                                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-800 text-sm flex items-start gap-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                    <div>
                                        <strong>Внимание:</strong> Выбран формат "Обычный" (только 1 вариант). Если ранее были добавлены другие варианты, они удалятся.
                                        <br/>
                                        <strong>Обязательно укажите память, цвет и тип SIM прямо в названии продукта</strong> (например: <em>iPhone 18 Pro Max 256GB Black Nano-SIM</em>).
                                    </div>
                                </div>
                            )}
                        </CardHeader>
                        <CardContent>
                            {variants.length === 0 ? (
                                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                                    <p className="text-gray-500">Нет вариантов</p>
                                    <p className="text-sm text-gray-400 mt-1">Добавьте хотя бы один вариант</p>
                                </div>
                            ) : (
                                <>
                  {productFormat === "variable" && (
                    <div className="mb-4 overflow-x-auto rounded-xl border border-gray-200">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-50 text-xs text-gray-500">
                            {formData?.categoryId < 4 && <th className="px-2 py-2 text-left font-semibold">Память</th>}
                            <th className="px-2 py-2 text-left font-semibold">Цвет</th>
                            <th className="px-2 py-2 text-right font-semibold">Цена, ₽</th>
                            <th className="px-2 py-2 text-right font-semibold">Старая</th>
                            <th className="w-10" />
                          </tr>
                        </thead>
                        <tbody>
                          {variants.map((variant, index) => (
                            <tr
                              key={variant.id ?? index}
                              onClick={() => setActiveVar(index)}
                              className={`border-t border-gray-100 cursor-pointer ${activeVarIdx === index ? "bg-blue-50" : "hover:bg-gray-50"}`}
                            >
                              {formData?.categoryId < 4 && (
                                <td className="px-2 py-1.5">
                                  <select
                                    value={variant.memoryId}
                                    onChange={e => updateVariant(index, "memoryId", Number(e.target.value))}
                                    className="h-9 w-28 rounded-lg border border-gray-300 bg-white px-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  >
                                    <option value="">Память</option>
                                    {memoriesList.map(m => (
                                      <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                  </select>
                                </td>
                              )}
                              <td className="px-2 py-1.5">
                                <div className="flex items-center gap-2">
                                <span
                                  className="h-7 w-7 shrink-0 rounded-md border border-gray-300"
                                  style={{ background: colorHex(color.find(c => c.id === variant.colorId)?.name) || "repeating-linear-gradient(45deg,#f3f4f6,#f3f4f6 4px,#e5e7eb 4px,#e5e7eb 8px)" }}
                                  title={color.find(c => c.id === variant.colorId)?.name || "Цвет не выбран"}
                                />
                                <select
                                  value={variant.colorId}
                                  onChange={e => updateVariant(index, "colorId", Number(e.target.value))}
                                  className="h-9 w-36 rounded-lg border border-gray-300 bg-white px-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                  <option value="">Цвет</option>
                                  {color.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                  ))}
                                </select>
                                </div>
                              </td>
                              <td className="px-2 py-1.5 text-right">
                                <Input
                                  type="number"
                                  placeholder="0"
                                  value={variant.price}
                                  onChange={e => updateVariant(index, "price", e.target.value)}
                                  className="ml-auto h-9 w-28 rounded-lg text-center font-bold"
                                />
                              </td>
                              <td className="px-2 py-1.5 text-right">
                                <Input
                                  type="number"
                                  placeholder="—"
                                  value={variant.oldPrice}
                                  onChange={e => updateVariant(index, "oldPrice", e.target.value)}
                                  className="ml-auto h-9 w-24 rounded-lg text-center"
                                />
                              </td>
                              <td className="px-2 py-1.5 text-right">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-red-500"
                                  onClick={e => { e.stopPropagation(); removeVariant(variant?.id) }}
                                  aria-label="Удалить вариант"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="border-t border-gray-100 px-3 py-2 text-xs text-gray-500">
                        Нажмите на строку, чтобы изменить SIM, количество, скидку, описание и фото выбранного варианта ниже.
                      </p>
                    </div>
                  )}
                  <Tabs value={String(activeVarIdx)} onValueChange={v => setActiveVar(Number(v))} className="w-full">
                                    

                                    {variants.map((variant, index) => (
                                        <TabsContent key={index} value={index.toString()} className={`space-y-4 ${productFormat === "simple" ? "mt-2" : "mt-6"}`}>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                {productFormat === "simple" && (<>
{/* Память */}
                                                {formData?.categoryId < 4 && (
                                                    <div>
                                                        <Label className="text-sm font-medium mb-1 block">Память *</Label>
                                                        <select
                                                            value={variant.memoryId}
                                                            onChange={e => updateVariant(index, "memoryId", Number(e.target.value))}
                                                            className="w-full h-10 border border-gray-300 rounded-md px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            required
                                                        >
                                                            <option value="">Выберите память</option>
                                                            {memoriesList.map(m => (
                                                                <option key={m.id} value={m.id}>{m.name}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                )}

                                                {/* Цена */}
                                                <div>
                                                    <Label className="text-sm font-medium mb-1 block">Цена *</Label>
                                                    <Input
                                                        type="number"
                                                        placeholder="0"
                                                        value={variant.price}
                                                        onChange={e => updateVariant(index, "price", e.target.value)}
                                                        className="h-10"
                                                        required
                                                    />
                                                </div>

                                                {/* Цвет */}
                                                <div>
                                                    <Label className="text-sm font-medium mb-1 block">Цвет *</Label>
                                                    <select
                                                        value={variant.colorId}
                                                        onChange={e => updateVariant(index, "colorId", Number(e.target.value))}
                                                        className="w-full h-10 border border-gray-300 rounded-md px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                        required
                                                    >
                                                        <option value="">Выберите цвет</option>
                                                        {color.map(c => (
                                                            <option key={c.id} value={c.id}>{c.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </>)}
</div>

                                            {/* SimType (multiple with price) - faqat smartphone va tabletlar uchun */}
                                            {(formData.categoryId == 1 || formData.categoryId == 2) && (
                                                <div className="col-span-3">
                                                    <SimTypeSelector variantIndex={index} variant={variant} />
                                                </div>
                                            )}

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                {productFormat === "simple" && (

                                                <div>
                                                    <Label className="text-sm font-medium mb-1 block">Старая цена</Label>
                                                    <Input
                                                        type="number"
                                                        placeholder="0"
                                                        value={variant.oldPrice}
                                                        onChange={e => updateVariant(index, "oldPrice", e.target.value)}
                                                        className="h-10"
                                                    />
                                                </div>
)}
                                                {/* Скидка */}
                                                <div>
                                                    <Label className="text-sm font-medium mb-1 block">Скидка %</Label>
                                                    <Input
                                                        type="number"
                                                        placeholder="0"
                                                        value={variant.discount}
                                                        onChange={e => updateVariant(index, "discount", e.target.value)}
                                                        className="h-10"
                                                    />
                                                </div>

                                                {/* Количество */}
                                                <div>
                                                    <Label className="text-sm font-medium mb-1 block">Количество</Label>
                                                    <Input
                                                        type="number"
                                                        placeholder="0"
                                                        value={variant.stock}
                                                        onChange={e => updateVariant(index, "stock", Number(e.target.value))}
                                                        className="h-10"
                                                    />
                                                </div>
                                            </div>

                                            {formData?.categoryId == 6 && (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {/* diagonal */}
                                                    <div>
                                                        <Label className="text-sm font-medium mb-1 block">Экран</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="42мм/46мм"
                                                            value={variant.diagonal}
                                                            onChange={e => updateVariant(index, "diagonal", e.target.value)}
                                                            className="h-10"
                                                        />
                                                    </div>

                                                    {/* size */}
                                                    <div>
                                                        <Label className="text-sm font-medium mb-1 block">Размеры</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="S"
                                                            value={variant.size}
                                                            onChange={e => updateVariant(index, "size", e.target.value)}
                                                            className="h-10"
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {/* В наличии checkbox */}
                                            <div className="flex items-center gap-2">
                                                <Checkbox
                                                    id={`available-${index}`}
                                                    checked={variant.isAvailable}
                                                    onCheckedChange={val => updateVariant(index, "isAvailable", val)}
                                                    className="mr-2"
                                                />
                                                <Label htmlFor={`available-${index}`} className="text-sm">
                                                    В наличии
                                                </Label>
                                            </div>

                                            {/* desc */}
                                            <div>
                                                <Label className="text-sm font-medium mb-1 block">Описание варианта</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Краткое описание варианта"
                                                    value={variant.description}
                                                    onChange={e => updateVariant(index, "description", e.target.value)}
                                                    className="h-10"
                                                />
                                            </div>

                                            {/* Изображения для варианта */}
                                            <VariantImages variant={variant} variantIndex={index} />

                                            {/* Удалить вариант */}
                                            {productFormat === "variable" && (
                                                <div className="flex justify-end pt-4 border-t">
                                                    <Button
                                                        type="button"
                                                        onClick={() => removeVariant(variant?.id)}
                                                        variant="destructive"
                                                        size="sm"
                                                        className="gap-2"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                        Удалить вариант
                                                    </Button>
                                                </div>
                                            )}
                                        </TabsContent>
                                    ))}
                                </Tabs>
</>
                            )}
                        </CardContent>
                    </Card>

                    {/* Описание */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Описание</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                disabled={loading}
                                value={formData.description}
                                onChange={e => handleChange("description", e.target.value)}
                                rows={4}
                                placeholder="Подробное описание продукта"
                                className="resize-none"
                            />
                        </CardContent>
                    </Card>

                    {/* SEO: own title / description in search results, «скрыть из поиска» */}
                    <ProductSeo slug={productSlug} title={formData.title} />

                    {/* Дополнительные настройки */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Дополнительные настройки</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="modelId" className="text-sm font-medium mb-2 block">
                                    Модель
                                </Label>
                                <select
                                    id="modelId"
                                    value={formData.modelId}
                                    onChange={e => handleChange("modelId", Number(e.target.value))}
                                    className="w-full h-11 border border-gray-300 rounded-md px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Выберите модель</option>
                                    {model?.map(m => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <Label htmlFor="conditionId" className="text-sm font-medium mb-2 block">
                                    Состояние
                                </Label>
                                <select
                                    id="conditionId"
                                    value={formData.conditionId}
                                    onChange={e => handleChange("conditionId", e.target.value)}
                                    className="w-full h-11 border border-gray-300 rounded-md px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Выберите состояние</option>
                                    {condition.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Технические характеристики */}
                    {(formData.categoryId !== 4 && formData.categoryId !== 5) && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Технические характеристики</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {/* the used-goods block (condition, battery) is shown in addition to the usual specifications, which stay open */}
                                {formData.isBt && (
                                    /* Б/У характеристики */
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 p-4 border border-orange-200 bg-orange-50 rounded-lg">
                                        <div>
                                            <Label htmlFor="conditionId" className="text-sm font-medium mb-2 block text-orange-800">
                                                Состояние *
                                            </Label>
                                            <select
                                                id="conditionId"
                                                value={formData.conditionId}
                                                onChange={e => handleChange("conditionId", e.target.value)}
                                                className="w-full h-11 border border-orange-300 rounded-md px-3 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                required
                                            >
                                                <option value="">Выберите состояние</option>
                                                {condition.map(c => (
                                                    <option key={c.id} value={c.id}>{c.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <Label htmlFor="akb" className="text-sm font-medium mb-2 block text-orange-800">
                                                Остаток АКБ
                                            </Label>
                                            <Input
                                                id="akb"
                                                type="text"
                                                value={formData.akb}
                                                onChange={e => handleChange("akb", e.target.value)}
                                                className="h-11 border-orange-300 focus:border-orange-500 focus:ring-orange-500"
                                                placeholder="Например: 85%"
                                            />
                                        </div>
                                    </div>
                                )}
                                {(
                                    /* Обычные Технические характеристики */
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {[
                                            { label: "Тип", key: "type", placeholder: "Смартфон" },
                                            { label: "Класс", key: "class", placeholder: "Флагман" },
                                            { label: "Линия", key: "line", placeholder: "iPhone" },
                                            { label: "Серия", key: "series", placeholder: "15 Pro" },
                                            { label: "Система", key: "system", placeholder: "iOS" },
                                            { label: "Версия", key: "version", placeholder: "17.0" },
                                            { label: "Диагональ", key: "diagonal", placeholder: "6.1 дюйм" },
                                            { label: "Размер", key: "size", placeholder: "146.7 x 71.5 x 8.25 мм" },
                                            { label: "Тип экрана", key: "screenType", placeholder: "OLED" },
                                            { label: "Разрешение", key: "resolution", placeholder: "2556x1179" },
                                            { label: "Частота обновления", key: "refreshRate", placeholder: "120 Гц" },
                                            { label: "Плотность", key: "density", placeholder: "460 PPI" },
                                            { label: "Яркость", key: "brightness", placeholder: "2000 нит" },
                                            { label: "Стекло", key: "glass", placeholder: "Ceramic Shield" },
                                            { label: "AOD", key: "aod", placeholder: "Always On Display" },
                                        ].map(({ label, key, placeholder }) => (
                                            <div key={key}>
                                                <Label htmlFor={key} className="text-sm font-medium mb-2 block">
                                                    {label}
                                                </Label>
                                                <Input
                                                    id={key}
                                                    disabled={loading}
                                                    value={formData[key]}
                                                    onChange={e => handleChange(key, e.target.value)}
                                                    className="h-10"
                                                    placeholder={placeholder}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* Статусы */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Статусы продукта</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-6 p-4 border rounded-lg">
                                <Label className="flex items-center gap-3 cursor-pointer">
                                    <Checkbox
                                        checked={formData.isNew}
                                        onCheckedChange={val => handleChange("isNew", val)}
                                    />
                                    <span className="text-sm font-medium">Новинка</span>
                                </Label>
                                <Label className="flex items-center gap-3 cursor-pointer">
                                    <Checkbox
                                        checked={formData.isHero}
                                        onCheckedChange={val => handleChange("isHero", val)}
                                    />
                                    <span className="text-sm font-medium">Баннер на главной (Hero)</span>
                                </Label>
                                <Label className="flex items-center gap-3 cursor-pointer">
                                    <Checkbox
                                        checked={formData.isHit}
                                        onCheckedChange={val => handleChange("isHit", val)}
                                    />
                                    <span className="text-sm font-medium">Хит продаж</span>
                                </Label>
                                <Label className="flex items-center gap-3 cursor-pointer">
                                    <Checkbox
                                        checked={formData.isBt}
                                        onCheckedChange={val => handleChange("isBt", val)}
                                    />
                                    <span className="text-sm font-medium">Б/У</span>
                                </Label>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Кнопки отправки */}
                    <div className="flex gap-3 pt-4 border-t">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setEdit(false)}
                            className="flex-1"
                            disabled={loading}
                        >
                            Отмена
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading || variants.length === 0}
                            className="flex-1 bg-blue-600 hover:bg-blue-700"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Обновление...
                                </>
                            ) : (
                                "Обновить продукт"
                            )}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    )
}