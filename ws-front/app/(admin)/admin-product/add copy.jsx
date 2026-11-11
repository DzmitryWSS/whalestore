"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import { $axiosAdmin } from "@/http/axios"
import { Plus, Trash2, X, Upload } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DndContext,
  closestCenter
} from "@dnd-kit/core"

import {
  SortableContext,
  arrayMove,
  rectSortingStrategy
} from "@dnd-kit/sortable"

import { SortableImage } from "./SortableImage"

export function AddProduct({ create, setCreate, getData }) {
  const [loading, setLoading] = useState(false)
  const [brands, setBrands] = useState([])
  const [categories, setCategories] = useState([])
  const [memoriesList, setMemoriesList] = useState([])
  const [condition, setCondition] = useState([])
  const [color, setColor] = useState([])
  const [model, setModel] = useState([])
  const [variants, setVariants] = useState([])
  const [simTypes, setSimTypes] = useState([])

  const [formData, setFormData] = useState({
    title: "",
    rating: 0,
    description: "",
    article: "",
    brandId: "",
    categoryId: "",
    conditionId: "",
    modelId: "",
    simTypeId: "",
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
    isNew: false,
    isHit: false,
  })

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
    fetchData()
  }, [])

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }))
  }

  const addVariant = () => {
    setVariants(prev => [...prev, {
      memoryId: "",
      price: "",
      oldPrice: "",
      discount: "",
      isAvailable: true,
      stock: 0,
      colorId: "",
      images: [], // ✅ Har bir variant uchun alohida images array,
      diagonal: "",
      size: "",
      simTypeId: "",
    }])
  }

  const updateVariant = (index, field, value) => {
    setVariants(prev => prev.map((variant, i) =>
      i === index ? { ...variant, [field]: value } : variant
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
            file, // Asl File object
            preview: URL.createObjectURL(file)
          }))
        ]
      } : variant
    ))
  }

  const removeVariantImage = (variantIndex, imageIndex) => {
    setVariants(prev => prev.map((variant, i) =>
      i === variantIndex ? {
        ...variant,
        images: variant.images.filter((_, j) => j !== imageIndex)
      } : variant
    ))
  }

  const removeVariant = (index) => {
    setVariants(prev => prev.filter((_, i) => i !== index))
  }

  const handleDragEnd = (variantIndex, event) => {
    const { active, over } = event
    if (!over) return

    if (active.id !== over.id) {
      setVariants(prev => prev.map((variant, i) => {
        if (i === variantIndex) {
          const oldIndex = variant.images.findIndex(f => f._id === active.id)
          const newIndex = variant.images.findIndex(f => f._id === over.id)
          const newImages = arrayMove(variant.images, oldIndex, newIndex)
          return { ...variant, images: newImages }
        }
        return variant
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    // Validatsiya
    if (variants.length === 0) {
      toast.error("Добавьте хотя бы один вариант")
      setLoading(false)
      return
    }

    // Har bir variantda rang tanlanganligini tekshirish
    const invalidVariants = variants.filter(v => !v.colorId || v.colorId === "")
    if (invalidVariants.length > 0) {
      toast.error("Выберите цвет для каждого варианта")
      setLoading(false)
      return
    }

    try {
      const data = new FormData()

      // Asosiy form ma'lumotlari
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          if (key === "isNew" || key === "isHit") {
            data.append(key, value.toString())
          } else {
            data.append(key, value.toString())
          }
        }
      })

      // ✅ VARIANTLARNI YUBORISH (RASMLARSIZ)
      // Avval variant ma'lumotlarini JSON formatida yuborish
      const variantsData = variants.map((variant, index) => ({
        memoryId: formData.categoryId < 4 ? Number(variant.memoryId) : 6,
        price: Number(variant.price),
        colorId: Number(variant.colorId),
        oldPrice: variant.oldPrice ? Number(variant.oldPrice) : null,
        discount: variant.discount ? Number(variant.discount) : null,
        isAvailable: variant.isAvailable,
        stock: Number(variant.stock || 0),
        diagonal: (variant.diagonal),
        size: (variant.size),
        simTypeId: (variant.simTypeId),
        // images: [] // Serverga fayllarni keyin yuboramiz
      }))

      data.append('variants', JSON.stringify(variantsData))

      // ✅ VARIANT RASMLARINI YUBORISH
      // Har bir variant uchun alohida fayllar
      variants.forEach((variant, variantIndex) => {
        variant.images.forEach((img, imgIndex) => {
          // Fayl nomini variant va rasmlar orasida farqlash uchun
          data.append(`variant_${variantIndex}_image_${imgIndex}`, img.file)
        })
      })

      // Debug uchun console
      for (let [key, value] of data.entries()) {
        console.log(key, typeof value === 'string' ? value : `File: ${value.name}`)
      }

      const response = await $axiosAdmin.post("/product", data, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      console.log('Server response:', response.data)
      toast.success("Продукт успешно добавлен!")

      // Formani tozalash
      setFormData({
        title: "",
        rating: 0,
        description: "",
        article: "",
        brandId: "",
        categoryId: "",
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
        isNew: false,
        isHit: false,
      })
      setVariants([])
      setCreate(false)
      getData()
    } catch (err) {
      console.error('Error:', err)
      toast.error("Ошибка при добавлении продукта: " + (err.response?.data?.message || err.message))
    } finally {
      setLoading(false)
    }
  }

  // Variant rasmlari komponenti
  const VariantImages = ({ variant, variantIndex }) => (
    <div className="mt-4">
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

      {variant.images.length > 0 && (
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={(e) => handleDragEnd(variantIndex, e)}
        >
          <SortableContext
            items={variant.images.map(f => f._id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-3">
              {variant.images.map((img, imgIndex) => (
                <div key={img._id} className="relative group border rounded-lg overflow-hidden">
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
                  <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1">
                    {imgIndex + 1}
                  </div>
                </div>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {variant.images.length === 0 && (
        <div className="text-center py-6 border-2 border-dashed rounded-lg">
          <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
          <p className="text-gray-500 text-sm">Нет загруженных изображений</p>
          <p className="text-gray-400 text-xs mt-1">Загрузите изображения для этого варианта</p>
        </div>
      )}
    </div>
  )

  return (
    <Sheet open={create} onOpenChange={setCreate}>
      <SheetContent className="w-full sm:min-w-[70%] lg:min-w-[60%] px-6 pb-8 overflow-y-auto max-h-screen">
        <SheetHeader className="border-b pb-4">
          <SheetTitle className="text-2xl font-bold">Добавить новый продукт</SheetTitle>
          <SheetDescription>
            Заполните информацию о продукте и добавьте варианты с ценами и изображениями
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          {/* Основная информация */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Основная информация</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title" className="text-sm font-medium mb-2 block">
                    Название продукта *
                  </Label>
                  <Input
                    id="title"
                    disabled={loading}
                    value={formData.title}
                    onChange={e => handleChange("title", e.target.value)}
                    className="h-11"
                    placeholder="Например: iPhone 15 Pro"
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
              </div>

              <div>
                <Label htmlFor="description" className="text-sm font-medium mb-2 block">
                  Описание
                </Label>
                <Textarea
                  id="description"
                  disabled={loading}
                  value={formData.description}
                  onChange={e => handleChange("description", e.target.value)}
                  rows={3}
                  placeholder="Подробное описание продукта"
                  className="resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Категории и бренды */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Категория и бренд</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              </div>
            </CardContent>
          </Card>

          {/* Варианты */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">Варианты продукта *</CardTitle>
                <Button type="button" onClick={addVariant} size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  Добавить вариант
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {variants.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <p className="text-gray-500">Нет добавленных вариантов</p>
                  <p className="text-sm text-gray-400 mt-1">Добавьте хотя бы один вариант (память + цвет + цена)</p>
                </div>
              ) : (
                <Tabs defaultValue="0" className="w-full">
                  <TabsList className="flex items-center flex-wrap gap-2 mb-4">
                    {variants.map((_, index) => (
                      <TabsTrigger key={index} value={index.toString()}>
                        Вар.{index + 1}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  {variants.map((variant, index) => (
                    <TabsContent key={index} value={index.toString()} className="space-y-4 mt-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

                        {/* sim type */}
                        {formData.categoryId < 3 && (
                          <div>
                            <Label htmlFor="simTypeId" className="text-sm font-medium mb-1 block">Тип SIM карты</Label>
                            <select
                              id="simTypeId"
                              disabled={loading}
                              value={variant.simTypeId}
                              onChange={e => updateVariant(index, "simTypeId", e.target.value)}
                              className="w-full h-10 border border-gray-300 rounded-md px-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              required
                            >
                              <option value="">Выберите тип SIM карты</option>
                              {simTypes.map(simType => (
                                <option key={simType.id} value={simType.id}>
                                  {simType.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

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
                        {formData?.categoryId == 6 && (
                          <>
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

                            {/* diagonal */}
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
                          </>
                        )}

                        {/* Старая цена */}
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
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

                        {/* В наличии */}
                        <div className="flex items-end">
                          <Label className="flex items-center gap-2 text-sm h-full pt-2 xl:pt-5">
                            <Checkbox
                              checked={variant.isAvailable}
                              onCheckedChange={val => updateVariant(index, "isAvailable", val)}
                            />
                            В наличии
                          </Label>
                        </div>
                      </div>

                      {/* Изображения для варианта */}
                      < VariantImages variant={variant} variantIndex={index} />

                      {/* Удалить вариант */}
                      <div div className="flex justify-end pt-4 border-t" >
                        <Button
                          type="button"
                          onClick={() => removeVariant(index)}
                          variant="destructive"
                          size="sm"
                          className="gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Удалить вариант
                        </Button>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              )}

              {variants.length > 0 && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-700">
                    <strong>Добавленные варианты:</strong> {variants.length} варианта
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    Каждый вариант имеет свою память, цвет, цену и изображения
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Дополнительные характеристики */}
          {(formData.categoryId < 4) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Дополнительные характеристики</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                </div>

                {/* Технические характеристики */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  {[
                    { label: "Тип", key: "type" },
                    { label: "Класс", key: "class" },
                    { label: "Линия", key: "line" },
                    { label: "Серия", key: "series" },
                    { label: "Система", key: "system" },
                    { label: "Версия", key: "version" },
                    { label: "Диагональ", key: "diagonal" },
                    { label: "Размер", key: "size" },
                    { label: "Тип экрана", key: "screenType" },
                    { label: "Разрешение", key: "resolution" },
                    { label: "Частота обновления", key: "refreshRate" },
                    { label: "Плотность", key: "density" },
                    { label: "Яркость", key: "brightness" },
                    { label: "Стекло", key: "glass" },
                    { label: "AOD", key: "aod" },
                    { label: "Рейтинг", key: "rating" },
                  ].map(({ label, key }) => (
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
                        placeholder={label}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Настройки продукта */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Настройки продукта</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Чекбоксы */}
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
                    checked={formData.isHit}
                    onCheckedChange={val => handleChange("isHit", val)}
                  />
                  <span className="text-sm font-medium">Хит продаж</span>
                </Label>
              </div>

              {/* Рейтинг */}
              <div>
                <Label htmlFor="rating" className="text-sm font-medium mb-2 block">
                  Рейтинг
                </Label>
                <Input
                  id="rating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  disabled={loading}
                  value={formData.rating}
                  onChange={e => handleChange("rating", Number(e.target.value))}
                  className="h-10"
                  placeholder="От 0 до 5"
                />
              </div>
            </CardContent>
          </Card>


          {/* Кнопки отправки */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreate(false)}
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
                  Добавление...
                </>
              ) : (
                "Добавить продукт"
              )}
            </Button>
          </div>
        </form>
      </SheetContent >
    </Sheet >
  )
}