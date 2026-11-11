"use client"
import { useEffect, useState } from "react"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, RefreshCw, SaveAll, Filter, Smartphone, Tablet } from "lucide-react"
import { $axiosAdmin } from "@/http/axios"
import { toast } from "sonner"
import { Skeleton } from "@/components/ui/skeleton"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"


const ProductPrices = () => {
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [currentCategoryId, setCurrentCategoryId] = useState("all")
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(null)
    const [searchTerm, setSearchTerm] = useState("")
    const [modifiedVariants, setModifiedVariants] = useState(new Set())


    // Kategoriyalarni olish
    const getCategories = async () => {
        try {
            const { data } = await $axiosAdmin.get("/category")
            setCategories(data || [])

            const savedCategoryId = localStorage.getItem("PRICE_PAGE_CATEGORY_ID")
            if (savedCategoryId) {
                setCurrentCategoryId(savedCategoryId)
            } else {
                localStorage.setItem("PRICE_PAGE_CATEGORY_ID", "all")
            }
        } catch (error) {
            console.error("Error fetching categories:", error)
        }
    }

    // Mahsulotlarni olish
    const getProducts = async () => {
        try {
            setLoading(true)
            const { data } = await $axiosAdmin.get("/product/all/1/100000")
            setProducts(data?.data || [])
            setModifiedVariants(new Set())
            toast.success("Продукты загружены")
        } catch (err) {
            console.error(err)
            toast.error("Ошибка при загрузке продуктов")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getCategories()
        getProducts()
    }, [])

    const handleCategoryChange = (e) => {
        const value = e.target.value
        setCurrentCategoryId(value)
        localStorage.setItem("PRICE_PAGE_CATEGORY_ID", value)
    }

    // Variant narxini o'zgartirish
    const handleVariantChange = (productId, variantIndex, field, value) => {
        setProducts(prev =>
            prev.map(p => {
                if (p.id !== productId) return p
                const newVariants = [...(p.variants || [])]
                if (newVariants[variantIndex]) {
                    newVariants[variantIndex] = {
                        ...newVariants[variantIndex],
                        [field]: value
                    }
                    const variantKey = `${productId}-${variantIndex}`
                    setModifiedVariants(prev => new Set(prev).add(variantKey))
                }
                return { ...p, variants: newVariants }
            })
        )
    }

    // SimType narxini o'zgartirish (faqat 1 va 2 kategoriyalar uchun)
    const handleSimTypeChange = (productId, variantIndex, simTypeIndex, value) => {
        setProducts(prev =>
            prev.map(p => {
                if (p.id !== productId) return p
                const newVariants = [...(p.variants || [])]
                if (newVariants[variantIndex]) {
                    const newSimTypes = [...(newVariants[variantIndex].simTypes || [])]
                    if (newSimTypes[simTypeIndex]) {
                        newSimTypes[simTypeIndex] = {
                            ...newSimTypes[simTypeIndex],
                            price: value === "" ? null : Number(value)
                        }
                    }
                    newVariants[variantIndex] = {
                        ...newVariants[variantIndex],
                        simTypes: newSimTypes
                    }
                    const variantKey = `${productId}-${variantIndex}`
                    setModifiedVariants(prev => new Set(prev).add(variantKey))
                }
                return { ...p, variants: newVariants }
            })
        )
    }

    // Variant narxini saqlash - EDITPRODUCT DAGI KABI
    const saveVariant = async (productId, variant, variantIndex, product) => {
        try {
            setSaving(`${productId}-${variantIndex}`)

            // EditProduct dagi payload tuzilishi
            const payload = {
                price: variant.price !== "" ? Number(variant.price) : 0,
                oldPrice: variant.oldPrice !== "" ? Number(variant.oldPrice) : null,
                discount: variant.discount !== "" ? Number(variant.discount) : null,
                isAvailable: !!variant.isAvailable, // ✅ qo‘shildi
            };

            // Agar 1 yoki 2 kategoriya bo'lsa, simTypes ni ham yuborish
            if (product.categoryId === 1 || product.categoryId === 2) {
                const simTypesData = (variant.simTypes || []).map(st => ({
                    simTypeId: st.simTypeId || st.id,
                    price: st.price ? Number(st.price) : Number(variant.price)
                }));

                payload.simTypes = simTypesData;
            }

            console.log("Sending payload:", payload);
            console.log("Variant ID:", variant.id);

            await $axiosAdmin.patch(`/product/variant/${variant.id}`, payload);

            const variantKey = `${productId}-${variantIndex}`;
            setModifiedVariants(prev => {
                const next = new Set(prev);
                next.delete(variantKey);
                return next;
            });

            toast.success("Цена обновлена!");
            getProducts();
        } catch (err) {
            console.error("Save error:", err);
            console.error("Response data:", err.response?.data);
            toast.error(`Ошибка при сохранении: ${err.response?.data?.message || err.message}`);
        } finally {
            setSaving(null);
        }
    };

    // Hammasini saqlash
    const saveAllChanges = async () => {
        if (modifiedVariants.size === 0) {
            toast.info("Нет изменений для сохранения");
            return;
        }

        try {
            const updates = [];

            products.forEach((product) => {
                (product.variants || []).forEach((variant, variantIndex) => {
                    const variantKey = `${product.id}-${variantIndex}`;
                    if (modifiedVariants.has(variantKey) && variant.id) {
                        // EditProduct dagi kabi payload
                        const payload = {
                            price: Number(variant.price) || 0,
                            oldPrice: variant.oldPrice ? Number(variant.oldPrice) : null,
                            discount: variant.discount ? Number(variant.discount) : null,
                            isAvailable: !!variant.isAvailable, // ✅ qo‘shildi

                        };

                        // Agar 1 yoki 2 kategoriya bo'lsa, simTypes ni ham yuborish
                        if (product.categoryId === 1 || product.categoryId === 2) {
                            const simTypesData = (variant.simTypes || []).map(st => ({
                                simTypeId: st.simTypeId || st.id,
                                price: st.price ? Number(st.price) : Number(variant.price)
                            }));

                            payload.simTypes = simTypesData;
                        }

                        updates.push(
                            $axiosAdmin.patch(`/product/variant/${variant.id}`, payload)
                        );
                    }
                });
            });

            await Promise.all(updates);
            setModifiedVariants(new Set());
            toast.success(`Успешно сохранено ${updates.length} изменений`);
            getProducts();
        } catch (err) {
            console.error(err);
            toast.error("Ошибка при массовом сохранении");
        }
    };
    // ===== Helpers =====
    const normalize = (s) =>
        String(s ?? "")
            .toLowerCase()
            .replace(/ё/g, "е")
            .replace(/\s+/g, " ")
            .trim();

    const tokenize = (text) =>
        normalize(text)
            .replace(/гб/g, "gb")
            .replace(/тб/g, "tb")
            .replace(/[^\p{L}\p{N}\s]+/gu, " ")
            .split(/\s+/)
            .filter(Boolean);

    // "512 гб" | "512gb" | "1 tb" | "1тб" -> GB (1tb => 1024)
    const extractGBFromMemoryName = (memoryName) => {
        const s = normalize(memoryName).replace(/гб/g, "gb").replace(/тб/g, "tb");

        const tb = s.match(/(\d+(?:[.,]\d+)?)\s*tb/i);
        if (tb) {
            const val = Number(tb[1].replace(",", "."));
            return Math.round(val * 1024);
        }

        const gb = s.match(/(\d+)\s*gb/i);
        if (gb) return Number(gb[1]);

        const n = s.match(/(\d+)/);
        return n ? Number(n[1]) : null;
    };

    // "1 tb" query -> 1024
    const normalizeNumberTokensByUnits = (searchTerm, numberTokens) => {
        const raw = normalize(searchTerm).replace(/гб/g, "gb").replace(/тб/g, "tb");
        const hasTB = /\btb\b/.test(raw);
        if (!hasTB) return numberTokens;
        return numberTokens.map((n) => (n === 1 ? 1024 : n));
    };

    // title ichida "15" ni aniq token qilib topish (\b15\b)
    const titleHasNumberToken = (titleText, n) => {
        const re = new RegExp(`\\b${n}\\b`, "i");
        return re.test(titleText);
    };

    // ===== Main filter =====
    const filteredProducts = products
        // 1) Category filter (product darajasida)
        .filter((product) => {
            if (currentCategoryId !== "all" && String(product.categoryId) !== String(currentCategoryId)) {
                return false;
            }
            return true;
        })
        // 2) Search + variants kesish
        .map((product) => {
            if (!searchTerm.trim()) return product;

            const titleText = normalize(product.title);
            const tokens = tokenize(searchTerm);

            const UNIT_SET = new Set(["gb", "tb", "гб", "тб"]);

            const numberTokens = tokens.filter((t) => /^\d+$/.test(t)).map(Number);

            // unit tokenlarni textTokens’dan olib tashlaymiz (tb/gb title'da qidirilmasin)
            const textTokens = tokens
                .filter((t) => !/^\d+$/.test(t))
                .filter((t) => !UNIT_SET.has(t));


            const normalizedNumberTokens = normalizeNumberTokensByUnits(searchTerm, numberTokens);

            // Memory deb faqat shu qiymatlar (xohlasang kengaytirasan)
            const MEMORY_SET = new Set([64, 128, 256, 500, 512, 1024, 2048]);

            // Query ichidan memory raqamlar
            const memoryNumbers = normalizedNumberTokens.filter((n) => MEMORY_SET.has(n));

            // Model raqamlar (memory bo'lmagan raqamlar) -> TITLE’da bo‘lishi shart!
            const modelNumbers = normalizedNumberTokens.filter((n) => !MEMORY_SET.has(n));

            // Text tokenlar title’da bo‘lsin (iphone -> faqat iphone)
            const textOk = textTokens.length === 0 ? true : textTokens.every((t) => titleText.includes(t));

            // Model numberlar title’da bo‘lsin (iphone 15 -> title’da 15 bo‘lishi shart)
            const modelOk = modelNumbers.length === 0 ? true : modelNumbers.every((n) => titleHasNumberToken(titleText, n));

            if (!textOk || !modelOk) return null;

            // Variants filter: agar memoryNumbers bo‘lsa faqat o‘sha memory variantlar
            const filteredVariants = (product.variants || []).filter((variant) => {
                const memoryName = variant.memory?.name || "";
                const colorName = variant.color?.name || "";

                const memoryGb = extractGBFromMemoryName(memoryName);

                if (memoryNumbers.length > 0) {
                    if (!memoryGb) return false;
                    const okMemory = memoryNumbers.some((n) => memoryGb === n);
                    if (!okMemory) return false;
                }

                // Text tokenlar (masalan "black") variantTextda ham bo'lsin
                if (textTokens.length > 0) {
                    const variantText = `${titleText} ${normalize(memoryName)} ${normalize(colorName)}`
                        .replace(/гб/g, "gb")
                        .replace(/тб/g, "tb");

                    const okText = textTokens.every((t) => variantText.includes(t));
                    if (!okText) return false;
                }

                return true;
            });

            if (filteredVariants.length === 0) return null;

            return { ...product, variants: filteredVariants };
        })
        .filter(Boolean);



    // Kategoriya nomini olish
    const getCategoryName = (categoryId) => {
        const category = categories.find(c => String(c.id) === String(categoryId));
        return category?.name || `Категория ID: ${categoryId}`;
    };

    // 1 yoki 2 kategoriya ekanligini tekshirish
    const isSmartphoneOrTablet = (categoryId) => {
        return categoryId === 1 || categoryId === 2;
    };

    if (loading && products.length === 0) {
        return (
            <div className="p-6 space-y-4">
                <Skeleton className="h-8 w-64" />
                <div className="space-y-2">
                    {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} className="h-12 w-full" />
                    ))}
                </div>
            </div>
        );
    }

    // Variantlarni hisoblash
    let totalVariants = 0;
    let totalSimTypes = 0;

    filteredProducts.forEach(product => {
        product.variants?.forEach(variant => {
            totalVariants++;
            if (isSmartphoneOrTablet(product.categoryId)) {
                totalSimTypes += (variant.simTypes?.length || 0);
            }
        });
    });

    return (
        <div className="p-6 space-y-6 z-40">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Управление ценами</h1>
                    <p className="text-gray-500 text-sm">
                        {filteredProducts.length} продуктов • {totalVariants} вариантов • {modifiedVariants.size} изменений
                        {currentCategoryId !== "all" && (
                            <span className="ml-2">
                                • Категория: {getCategoryName(currentCategoryId)}
                            </span>
                        )}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {modifiedVariants.size > 0 && (
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                            {modifiedVariants.size} несохранено
                        </Badge>
                    )}

                    <Button variant="outline" onClick={getProducts} className="gap-2">
                        <RefreshCw className="h-4 w-4" />
                        Обновить
                    </Button>

                    <Button
                        onClick={saveAllChanges}
                        disabled={modifiedVariants.size === 0}
                        className="gap-2 bg-green-600 hover:bg-green-700"
                    >
                        <SaveAll className="h-4 w-4" />
                        Сохранить все
                    </Button>
                </div>
            </div>

            {/* Filtlar */}
            <Card>
                <CardContent className="p-4 space-y-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Kategoriya filtiri */}
                        <div className="w-full md:w-64">
                            <Label htmlFor="categoryFilter" className="text-sm font-medium mb-2 flex items-center gap-2">
                                <Filter className="h-4 w-4" />
                                Фильтр по категории
                            </Label>
                            <div className="relative">
                                <select
                                    id="categoryFilter"
                                    value={currentCategoryId}
                                    onChange={handleCategoryChange}
                                    className="w-full h-10 px-4 pr-10 border border-gray-300 rounded-lg bg-white text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none cursor-pointer"
                                >
                                    <option value="all">Все категории</option>
                                    {categories.map(category => (
                                        <option key={category.id} value={String(category.id)}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Qidiruv */}
                        <div className="flex-1">
                            <Label htmlFor="search" className="text-sm font-medium mb-2 block">
                                Поиск
                            </Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    id="search"
                                    placeholder="Поиск по названию, памяти, цвету..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Kategoriya tanlash holati */}
                    {currentCategoryId !== "all" && (
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-gray-600">Выбрана категория:</span>
                            <Badge variant="secondary">
                                {getCategoryName(currentCategoryId)}
                            </Badge>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setCurrentCategoryId("all");
                                    localStorage.setItem("PRICE_PAGE_CATEGORY_ID", "all");
                                }}
                                className="h-6 px-2 text-xs"
                            >
                                × Сбросить
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Продукт</TableHead>
                            <TableHead>Категория</TableHead>
                            <TableHead>Память</TableHead>
                            <TableHead>Цвет</TableHead>
                            {isSmartphoneOrTablet(currentCategoryId === "all" ? null : Number(currentCategoryId)) && (
                                <TableHead>SIM типы</TableHead>
                            )}
                            <TableHead>Цена варианта</TableHead>
                            <TableHead>Старая цена</TableHead>
                            <TableHead>Скидка %</TableHead>
                            <TableHead>В наличии</TableHead>
                            <TableHead>Действия</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredProducts.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                                    {searchTerm || currentCategoryId !== "all" ? "Продукты не найдены" : "Продукты отсутствуют"}
                                    {currentCategoryId !== "all" && (
                                        <div className="mt-2 text-sm">
                                            Категория: {getCategoryName(currentCategoryId)}
                                        </div>
                                    )}
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredProducts
                                .filter(product => (product.variants || []).length > 0)
                                .map(product =>
                                    (product.variants || []).map((variant, variantIndex) => {
                                        const variantKey = `${product.id}-${variantIndex}`;
                                        const isVariantModified = modifiedVariants.has(variantKey);
                                        const isVariantSaving = saving === variantKey;
                                        const showSimTypes = isSmartphoneOrTablet(product.categoryId);
                                        const size = product.size || "";
                                        const diagonal = product.diagonal ? `(${product.diagonal})` : "";

                                        return (
                                            <TableRow key={variantKey} className={isVariantModified ? "bg-yellow-50" : ""}>
                                                {/* Product info */}
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium">{product.title} {product.categoryId > 2 && `${diagonal}`}</div>

                                                    </div>
                                                </TableCell>

                                                {/* Category */}
                                                <TableCell>
                                                    <Badge variant="outline">
                                                        {getCategoryName(product.categoryId)}
                                                        {showSimTypes && (
                                                            <span className="ml-1">
                                                                {product.categoryId === 1 ? (
                                                                    <Smartphone className="w-3 h-3 inline" />
                                                                ) : (
                                                                    <Tablet className="w-3 h-3 inline" />
                                                                )}
                                                            </span>
                                                        )}
                                                    </Badge>
                                                </TableCell>

                                                {/* Memory */}
                                                <TableCell>
                                                    <Badge variant="secondary">
                                                        {variant.memory?.name || "-"}
                                                    </Badge>
                                                </TableCell>

                                                {/* Color */}
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {variant.color?.name && (
                                                            <>
                                                                <div
                                                                    className="w-4 h-4 rounded-full border"
                                                                    style={{ backgroundColor: variant.color.hex }}
                                                                />
                                                                <span>{variant.color.name}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </TableCell>

                                                {/* SIM Types - faqat 1 va 2 kategoriyalar uchun */}
                                                {showSimTypes && (
                                                    <TableCell>
                                                        <div className="space-y-2">
                                                            {(variant.simTypes || []).length === 0 ? (
                                                                <div className="text-xs text-gray-400 italic">Нет SIM типов</div>
                                                            ) : (
                                                                variant.simTypes.map((simType, simTypeIndex) => {
                                                                    // SimType nomini olish
                                                                    const simTypeName = simType.name || simType.simType?.name || `SIM ${simTypeIndex + 1}`;
                                                                    const isCustomPrice = simType.price !== null && simType.price !== undefined &&
                                                                        simType.price !== Number(variant.price);

                                                                    return (
                                                                        <div key={simTypeIndex} className="p-2 border border-gray-200 rounded text-sm">
                                                                            <div className="flex justify-between items-center mb-1">
                                                                                <span className="font-medium">{simTypeName}</span>
                                                                                {isCustomPrice && (
                                                                                    <Badge variant="outline" size="sm" className="text-xs">
                                                                                        спец. цена
                                                                                    </Badge>
                                                                                )}
                                                                            </div>
                                                                            <div className="flex items-center gap-1">
                                                                                <Input
                                                                                    type="number"
                                                                                    value={simType.price || ""}
                                                                                    onChange={e =>
                                                                                        handleSimTypeChange(product.id, variantIndex, simTypeIndex, e.target.value)
                                                                                    }
                                                                                    className="h-8 text-sm w-full"
                                                                                    placeholder={variant.price || "0"}
                                                                                />
                                                                            </div>
                                                                            <div className="text-xs text-gray-500 mt-1">
                                                                                {isCustomPrice
                                                                                    ? `Основаная: ${variant.price || 0} ₽`
                                                                                    : "= основная цена"}
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                )}

                                                {/* Variant Price */}
                                                <TableCell>
                                                    <Input
                                                        type="number"
                                                        value={variant.price || ""}
                                                        onChange={e =>
                                                            handleVariantChange(product.id, variantIndex, "price", e.target.value)
                                                        }
                                                        className={`h-8 ${isVariantModified ? "border-yellow-400" : ""}`}
                                                    />
                                                </TableCell>

                                                {/* Old Price */}
                                                <TableCell>
                                                    <Input
                                                        type="number"
                                                        value={variant.oldPrice || ""}
                                                        onChange={e =>
                                                            handleVariantChange(product.id, variantIndex, "oldPrice", e.target.value)
                                                        }
                                                        className="h-8"
                                                        placeholder="—"
                                                    />
                                                </TableCell>

                                                {/* Discount */}
                                                <TableCell>
                                                    <Input
                                                        type="number"
                                                        value={variant.discount || ""}
                                                        onChange={e =>
                                                            handleVariantChange(product.id, variantIndex, "discount", e.target.value)
                                                        }
                                                        className="h-8"
                                                        min="0"
                                                        max="100"
                                                    />
                                                </TableCell>

                                                {/* В наличии */}
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Checkbox
                                                            checked={!!variant.isAvailable}
                                                            onCheckedChange={(val) =>
                                                                handleVariantChange(product.id, variantIndex, "isAvailable", val === true)
                                                            }
                                                        />
                                                        <span className="text-sm">В наличии</span>
                                                    </div>
                                                </TableCell>


                                                {/* Actions */}
                                                <TableCell>
                                                    <Button
                                                        size="sm"
                                                        onClick={() => saveVariant(product.id, variant, variantIndex, product)}
                                                        disabled={isVariantSaving}
                                                        variant={isVariantModified ? "default" : "outline"}
                                                    >
                                                        {isVariantSaving ? "Сохранение..." : "Сохранить"}
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default ProductPrices;