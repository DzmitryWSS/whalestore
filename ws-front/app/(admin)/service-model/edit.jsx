"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { toast } from "sonner"
import { $axiosAdmin } from "@/http/axios"

// ✅ Zod schema — backenddagi UpdateServiceModelDto'ga mos
const modelSchema = z.object({
  name: z.string().min(1, "Название обязательно"),
  serviceBrandId: z.string().min(1, "Бренд обязателен"),
})

export function EditServiceModel({ edit, setEdit, getData, id }) {
  const [loading, setLoading] = useState(false)
  const [brand, setBrand] = useState([])

  const form = useForm({
    resolver: zodResolver(modelSchema),
    defaultValues: {
      name: "",
      serviceBrandId: "",
    },
  })

  // 🔹 Eski ma'lumotni olish
  const getOldData = async () => {
    if (!id) return
    try {
      const { data } = await $axiosAdmin.get(`/service-model/${id}`)
      form.setValue("name", data.name)
      form.setValue("serviceBrandId", data.serviceBrandId)
    } catch (error) {
      console.error("Ошибка при получении данных", error)
    }
  }

  // 🔹 Brandlar ro‘yxatini olish
  const getBrands = async () => {
    try {
      const { data } = await $axiosAdmin.get(`/service-brand/page/1/100`)
      setBrand(data?.data)
    } catch (error) {
      console.error("Ошибка при получении брендов", error)
    }
  }

  useEffect(() => {
    getOldData()
    getBrands()
  }, [id])

  // 🔹 Yuborish funksiyasi
  const onSubmit = async (values) => {
    try {
      setLoading(true)
      await $axiosAdmin.patch(`/service-model/${id}`, values)
      toast.success("Успешно обновлено")
      setEdit(false)
      getData()
    } catch (error) {
      console.error(error)
      toast.error("Не удалось обновить")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sheet open={edit} onOpenChange={setEdit}>
      <SheetContent className="w-full sm:min-w-[35%] px-4 overflow-y-auto pb-8">
        <SheetHeader>
          <SheetTitle>Редактировать модель</SheetTitle>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">
            {/* Название */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Название</FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="Введите название"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Категория */}
            <FormField
              control={form.control}
              name="serviceBrandId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Бренд</FormLabel>
                  <FormControl>
                    <select
                      disabled={loading}
                      {...field}
                      className="w-full border p-2 rounded-md custom-select"
                    >
                      <option value="">Выберите бренд</option>
                      {brand?.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit */}
            <Button type="submit" disabled={loading}>
              {loading ? "Сохранение..." : "Сохранить"}
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
