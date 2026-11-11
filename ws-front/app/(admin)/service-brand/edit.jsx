"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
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

// Schema for validation
const brandSchema = z.object({
  name: z.string().min(1, "Название обязательно"),
})

export function EditBlog({ edit, setEdit, getData, id }) {
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState(null)

  const form = useForm({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      name: "",
    },
  })

  // Fetch blog and steps
  const getOldData = async () => {
    if (!id) return
    try {
      const { data } = await $axiosAdmin.get(`/service-brand/${id}`)
      form.setValue("name", data.name)
    } catch (error) {
      console.error("Failed to fetch blog", error)
    }
  }

  useEffect(() => {
    getOldData()
  }, [id])


  const onSubmit = async (values) => {
    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("name", values.name)
      if (file) formData.append("image", file)

      // 1. Update blog
      await $axiosAdmin.patch(`/service-brand/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      toast.success("Бренд успешно обновлен")
      setEdit(false)
      getData()
    } catch (error) {
      console.error(error)
      toast.error("Не удалось обновить бренд")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sheet open={edit} onOpenChange={setEdit}>
      <SheetContent className="w-full sm:min-w-[35%] px-4 overflow-y-auto pb-8">
        <SheetHeader>
          <SheetTitle>Редактировать бренд</SheetTitle>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">
            {/* Title */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Заголовок</FormLabel>
                  <FormControl>
                    <Input {...field} disabled={loading} placeholder="Введите заголовок" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Image */}
            <div className="space-y-2">
              <FormLabel>Изображение (опционально)</FormLabel>
              <FormControl>
                <input
                  type="file"
                  disabled={loading}
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
                  className="w-full border p-2 rounded-md"
                />
              </FormControl>
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? "Сохранение..." : "Сохранить"}
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
