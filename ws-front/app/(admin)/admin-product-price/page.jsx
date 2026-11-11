"use client";

import { useEffect, useState } from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, RefreshCw, SaveAll, Filter, Smartphone, Tablet } from "lucide-react";
import { $axiosAdmin } from "@/http/axios";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const ProductPrices = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentCategoryId, setCurrentCategoryId] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null); // ✅ endi variantId saqlaymiz
  const [searchTerm, setSearchTerm] = useState("");
  const [modifiedVariants, setModifiedVariants] = useState(new Set()); // ✅ endi variantId lar

  // Kategoriyalarni olish
  const getCategories = async () => {
    try {
      const { data } = await $axiosAdmin.get("/category");
      setCategories(data || []);

      const savedCategoryId = localStorage.getItem("PRICE_PAGE_CATEGORY_ID");
      if (savedCategoryId) setCurrentCategoryId(savedCategoryId);
      else localStorage.setItem("PRICE_PAGE_CATEGORY_ID", "all");
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  // Mahsulotlarni olish
  const getProducts = async () => {
    try {
      setLoading(true);
      const { data } = await $axiosAdmin.get("/product/all/1/100000");
      setProducts(data?.data || []);
      setModifiedVariants(new Set());
      toast.success("Продукты загружены");
    } catch (err) {
      console.error(err);
      toast.error("Ошибка при загрузке продуктов");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCategories();
    getProducts();
  }, []);

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setCurrentCategoryId(value);
    localStorage.setItem("PRICE_PAGE_CATEGORY_ID", value);
  };

  // ✅ Variantni ID bo‘yicha o‘zgartirish (index emas)
  const handleVariantChange = (productId, variantId, field, value) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;

        const newVariants = (p.variants || []).map((v) => {
          if (v.id !== variantId) return v;
          return { ...v, [field]: value };
        });

        setModifiedVariants((prevSet) => {
          const next = new Set(prevSet);
          next.add(String(variantId));
          return next;
        });

        return { ...p, variants: newVariants };
      })
    );
  };

  // ✅ SimType ham variantId bo‘yicha
  const handleSimTypeChange = (productId, variantId, simTypeIndex, value) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;

        const newVariants = (p.variants || []).map((v) => {
          if (v.id !== variantId) return v;

          const newSimTypes = [...(v.simTypes || [])];
          if (newSimTypes[simTypeIndex]) {
            newSimTypes[simTypeIndex] = {
              ...newSimTypes[simTypeIndex],
              price: value === "" ? null : Number(value),
            };
          }
          return { ...v, simTypes: newSimTypes };
        });

        setModifiedVariants((prevSet) => {
          const next = new Set(prevSet);
          next.add(String(variantId));
          return next;
        });

        return { ...p, variants: newVariants };
      })
    );
  };

  // Variant narxini saqlash
  const saveVariant = async (variant, product) => {
    const strPrice = String(variant.price ?? "").trim();
    const mainPrice = Number(variant.price);
    if (strPrice === "" || isNaN(mainPrice) || mainPrice < 0 || (mainPrice > 0 && mainPrice < 1000)) {
      alert("Нельзя поставить цену ниже 1000р (кроме 0)");
      toast.error("Нельзя поставить цену ниже 1000р (кроме 0)");
      return;
    }
    if (product.categoryId === 1 || product.categoryId === 2) {
      const simTypesData = variant.simTypes || [];
      for (const st of simTypesData) {
        const simPrice = (st.price !== null && st.price !== undefined && String(st.price).trim() !== "") ? Number(st.price) : mainPrice;
        if (isNaN(simPrice) || simPrice < 0 || (simPrice > 0 && simPrice < 1000)) {
          alert("Нельзя поставить цену ниже 1000р (кроме 0)");
          toast.error("Нельзя поставить цену ниже 1000р (кроме 0)");
          return;
        }
      }
    }

    try {
      setSaving(String(variant.id));

      const payload = {
        price: variant.price !== "" ? Number(variant.price) : 0,
        oldPrice: variant.oldPrice !== "" ? Number(variant.oldPrice) : null,
        discount: variant.discount !== "" ? Number(variant.discount) : null,
        isAvailable: !!variant.isAvailable,
      };

      if (product.categoryId === 1 || product.categoryId === 2) {
        const simTypesData = (variant.simTypes || []).map((st) => ({
          simTypeId: st.simTypeId || st.id,
          price: st.price ? Number(st.price) : Number(variant.price),
        }));
        payload.simTypes = simTypesData;
      }

      await $axiosAdmin.patch(`/product/variant/${variant.id}`, payload);

      const key = String(variant.id);
      setModifiedVariants((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });

      toast.success("Цена обновлена!");
      getProducts();
    } catch (err) {
      console.error("Save error:", err);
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

    let isPriceInvalid = false;
    products.forEach((product) => {
      (product.variants || []).forEach((variant) => {
        const key = String(variant.id);
        if (modifiedVariants.has(key) && variant.id) {
          const strPrice = String(variant.price ?? "").trim();
          const mainPrice = Number(variant.price);
          if (strPrice === "" || isNaN(mainPrice) || mainPrice < 0 || (mainPrice > 0 && mainPrice < 1000)) {
            isPriceInvalid = true;
          }
          if (product.categoryId === 1 || product.categoryId === 2) {
            (variant.simTypes || []).forEach(st => {
              const simPrice = (st.price !== null && st.price !== undefined && String(st.price).trim() !== "") ? Number(st.price) : mainPrice;
              if (isNaN(simPrice) || simPrice < 0 || (simPrice > 0 && simPrice < 1000)) {
                isPriceInvalid = true;
              }
            });
          }
        }
      });
    });

    if (isPriceInvalid) {
      alert("Нельзя поставить цену ниже 1000р (кроме 0)");
      toast.error("Нельзя поставить цену ниже 1000р (кроме 0)");
      return;
    }

    try {
      const updates = [];

      products.forEach((product) => {
        (product.variants || []).forEach((variant) => {
          const key = String(variant.id);
          if (modifiedVariants.has(key) && variant.id) {
            const payload = {
              price: Number(variant.price) || 0,
              oldPrice: variant.oldPrice ? Number(variant.oldPrice) : null,
              discount: variant.discount ? Number(variant.discount) : null,
              isAvailable: !!variant.isAvailable,
            };

            if (product.categoryId === 1 || product.categoryId === 2) {
              const simTypesData = (variant.simTypes || []).map((st) => ({
                simTypeId: st.simTypeId || st.id,
                price: st.price ? Number(st.price) : Number(variant.price),
              }));
              payload.simTypes = simTypesData;
            }

            updates.push($axiosAdmin.patch(`/product/variant/${variant.id}`, payload));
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

  const normalizeNumberTokensByUnits = (searchTerm, numberTokens) => {
    const raw = normalize(searchTerm).replace(/гб/g, "gb").replace(/тб/g, "tb");
    const hasTB = /\btb\b/.test(raw);
    if (!hasTB) return numberTokens;
    return numberTokens.map((n) => (n === 1 ? 1024 : n));
  };

  const titleHasNumberToken = (titleText, n) => {
    const re = new RegExp(`\\b${n}\\b`, "i");
    return re.test(titleText);
  };

  // ===== Main filter =====
  const filteredProducts = products
    .filter((product) => {
      if (currentCategoryId !== "all" && String(product.categoryId) !== String(currentCategoryId)) {
        return false;
      }
      return true;
    })
    .map((product) => {
      if (!searchTerm.trim()) return product;

      const titleText = normalize(product.title);
      const tokens = tokenize(searchTerm);

      const UNIT_SET = new Set(["gb", "tb", "гб", "тб"]);
      const numberTokens = tokens.filter((t) => /^\d+$/.test(t)).map(Number);

      const textTokens = tokens
        .filter((t) => !/^\d+$/.test(t))
        .filter((t) => !UNIT_SET.has(t));

      const normalizedNumberTokens = normalizeNumberTokensByUnits(searchTerm, numberTokens);

      const MEMORY_SET = new Set([64, 128, 256, 500, 512, 1024, 2048]);

      const memoryNumbers = normalizedNumberTokens.filter((n) => MEMORY_SET.has(n));
      const modelNumbers = normalizedNumberTokens.filter((n) => !MEMORY_SET.has(n));

      const textOk = textTokens.length === 0 ? true : textTokens.every((t) => titleText.includes(t));
      const modelOk =
        modelNumbers.length === 0 ? true : modelNumbers.every((n) => titleHasNumberToken(titleText, n));

      if (!textOk || !modelOk) return null;

      const filteredVariants = (product.variants || []).filter((variant) => {
        const memoryName = variant.memory?.name || "";
        const colorName = variant.color?.name || "";
        const memoryGb = extractGBFromMemoryName(memoryName);

        if (memoryNumbers.length > 0) {
          if (!memoryGb) return false;
          const okMemory = memoryNumbers.some((n) => memoryGb === n);
          if (!okMemory) return false;
        }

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

  const getCategoryName = (categoryId) => {
    const category = categories.find((c) => String(c.id) === String(categoryId));
    return category?.name || `Категория ID: ${categoryId}`;
  };

  const isSmartphoneOrTablet = (categoryId) => categoryId === 1 || categoryId === 2;

  if (loading && products.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    );
  }

  let totalVariants = 0;
  filteredProducts.forEach((product) => {
    product.variants?.forEach(() => {
      totalVariants++;
    });
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Управление ценами</h1>
          <p className="text-gray-500 text-sm">
            {filteredProducts.length} продуктов • {totalVariants} вариантов • {modifiedVariants.size} изменений
            {currentCategoryId !== "all" && <span className="ml-2">• Категория: {getCategoryName(currentCategoryId)}</span>}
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
                  {categories.map((category) => (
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

          {currentCategoryId !== "all" && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600">Выбрана категория:</span>
              <Badge variant="secondary">{getCategoryName(currentCategoryId)}</Badge>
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
                  {currentCategoryId !== "all" && <div className="mt-2 text-sm">Категория: {getCategoryName(currentCategoryId)}</div>}
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts
                .filter((product) => (product.variants || []).length > 0)
                .flatMap((product) =>
                  (product.variants || []).map((variant) => {
                    console.log(variant)
                    const variantKey = String(variant.id);
                    const isVariantModified = modifiedVariants.has(variantKey);
                    const isVariantSaving = saving === variantKey;
                    const showSimTypes = isSmartphoneOrTablet(product.categoryId);
                    const diagonal = variant.diagonal ? `(${variant.diagonal})` : "";

                    return (
                      <TableRow key={variantKey} className={isVariantModified ? "bg-yellow-50" : ""}>
                        <TableCell>
                          <div className="font-medium">
                            {product.title} {product.categoryId > 2 && diagonal}
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge variant="outline">
                            {getCategoryName(product.categoryId)}
                            {showSimTypes && (
                              <span className="ml-1">
                                {product.categoryId === 1 ? <Smartphone className="w-3 h-3 inline" /> : <Tablet className="w-3 h-3 inline" />}
                              </span>
                            )}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          <Badge variant="secondary">{variant.memory?.name || "-"}</Badge>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-2">
                            {variant.color?.name && (
                              <>
                                <div className="w-4 h-4 rounded-full border" style={{ backgroundColor: variant.color.hex }} />
                                <span>{variant.color.name}</span>
                              </>
                            )}
                          </div>
                        </TableCell>

                        {showSimTypes && (
                          <TableCell>
                            <div className="space-y-2">
                              {(variant.simTypes || []).length === 0 ? (
                                <div className="text-xs text-gray-400 italic">Нет SIM типов</div>
                              ) : (
                                (variant.simTypes || []).map((simType, simTypeIndex) => {
                                  const simTypeName = simType.name || simType.simType?.name || `SIM ${simTypeIndex + 1}`;
                                  const isCustomPrice =
                                    simType.price !== null &&
                                    simType.price !== undefined &&
                                    simType.price !== Number(variant.price);

                                  return (
                                    <div key={simTypeIndex} className="p-2 border border-gray-200 rounded text-sm">
                                      <div className="flex justify-between items-center mb-1">
                                        <span className="font-medium">{simTypeName}</span>
                                        {isCustomPrice && (
                                          <Badge variant="outline" className="text-xs">
                                            спец. цена
                                          </Badge>
                                        )}
                                      </div>

                                      <Input
                                        type="number"
                                        value={simType.price ?? ""}
                                        onChange={(e) => handleSimTypeChange(product.id, variant.id, simTypeIndex, e.target.value)}
                                        className="h-8 text-sm w-full"
                                        placeholder={variant.price || "0"}
                                      />

                                      <div className="text-xs text-gray-500 mt-1">
                                        {isCustomPrice ? `Основаная: ${variant.price || 0} ₽` : "= основная цена"}
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </TableCell>
                        )}

                        <TableCell>
                          <Input
                            type="number"
                            value={variant.price ?? ""}
                            onChange={(e) => handleVariantChange(product.id, variant.id, "price", e.target.value)}
                            className={`h-8 ${isVariantModified ? "border-yellow-400" : ""}`}
                          />
                        </TableCell>

                        <TableCell>
                          <Input
                            type="number"
                            value={variant.oldPrice ?? ""}
                            onChange={(e) => handleVariantChange(product.id, variant.id, "oldPrice", e.target.value)}
                            className="h-8"
                            placeholder="—"
                          />
                        </TableCell>

                        <TableCell>
                          <Input
                            type="number"
                            value={variant.discount ?? ""}
                            onChange={(e) => handleVariantChange(product.id, variant.id, "discount", e.target.value)}
                            className="h-8"
                            min="0"
                            max="100"
                          />
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Checkbox
                              checked={!!variant.isAvailable}
                              onCheckedChange={(val) => handleVariantChange(product.id, variant.id, "isAvailable", val === true)}
                            />
                            <span className="text-sm">В наличии</span>
                          </div>
                        </TableCell>

                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => saveVariant(variant, product)}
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
