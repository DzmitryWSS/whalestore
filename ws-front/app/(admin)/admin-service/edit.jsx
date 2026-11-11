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

// ✅ Zod schema (UpdateServiceDto bilan mos)
const serviceSchema = z.object({
  name: z.string().min(1, "Название обязательно"),
  laborOnly: z.coerce.number().min(0, "Поле обязательно"),
  laborWithPart: z.coerce.number().min(0, "Поле обязательно"),
  serviceModelId: z.string().min(1, "Модель обязательна"),
})

export function EditService({ edit, setEdit, getData, id }) {
  const [loading, setLoading] = useState(false)
  const [models, setModels] = useState([])

  const form = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: "",
      laborOnly: 0,
      laborWithPart: 0,
      serviceModelId: "",
    },
  })

  // 🔹 Eski ma'lumotni olish
  const getOldData = async () => {
    if (!id) return
    try {
      const { data } = await $axiosAdmin.get(`/service/${id}`)
      form.setValue("name", data.name)
      form.setValue("laborOnly", data.laborOnly)
      form.setValue("laborWithPart", data.laborWithPart)
      form.setValue("serviceModelId", data.serviceModelId)
    } catch (error) {
      console.error("Ошибка при получении данных", error)
    }
  }

  // 🔹 Model ro‘yxatini olish
  const getModels = async () => {
    try {
      const { data } = await $axiosAdmin.get(`/service-model/page/1/100`)
      setModels(data?.data)
    } catch (error) {
      console.error("Ошибка при получении моделей", error)
    }
  }

  useEffect(() => {
    getOldData()
    getModels()
  }, [id])

  // 🔹 Yuborish funksiyasi
  const onSubmit = async (values) => {
    try {
      setLoading(true)
      await $axiosAdmin.patch(`/service/${id}`, values)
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
          <SheetTitle>Редактировать услугу</SheetTitle>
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
                      placeholder="Введите название услуги"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Только работа */}
            <FormField
              control={form.control}
              name="laborOnly"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Только работа (сумма)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      disabled={loading}
                      placeholder="Введите стоимость работы"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Работа с запчастью */}
            <FormField
              control={form.control}
              name="laborWithPart"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Работа с запчастью (сумма)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      disabled={loading}
                      placeholder="Введите стоимость с запчастью"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Модель */}
            <FormField
              control={form.control}
              name="serviceModelId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Модель</FormLabel>
                  <FormControl>
                    <select
                      disabled={loading}
                      {...field}
                      className="w-full border p-2 rounded-md custom-select"
                    >
                      <option value="">Выберите модель</option>
                      {models?.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit */}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Сохранение..." : "Сохранить"}
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
