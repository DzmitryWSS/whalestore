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

// ✅ Zod schema — backenddagi CreateBlogDto'ga mos
const brandSchema = z.object({
  name: z.string().min(1, "Название обязательно"),
})

export function AddBlog({ create, setCreate, getData }) {
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState(null)

  const form = useForm({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      name: "",
    },
  })

  const onSubmit = async (values) => {
    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("name", values.name)
      if (file) formData.append("image", file)

      await $axiosAdmin.post("/service-brand", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      toast.success("Бренд успешно добавлен")
      form.reset()
      setCreate(false)
      getData()
    } catch (error) {
      console.error(error)
      toast.error("Не удалось добавить бренд")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sheet open={create} onOpenChange={setCreate}>
      <SheetContent className="w-full sm:min-w-[35%] px-4 overflow-y-auto pb-8">
        <SheetHeader>
          <SheetTitle>Добавить бренд</SheetTitle>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">
            {/* Название */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Заголовок</FormLabel>
                  <FormControl>
                    <Input
                      disabled={loading}
                      placeholder="Введите заголовок"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Изображение */}
            <div className="space-y-2">
              <FormLabel>Изображение</FormLabel>
              <FormControl>
                <input
                  type="file"
                  disabled={loading}
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) setFile(e.target.files[0])
                  }}
                  className="w-full border p-2 rounded-md"
                />
              </FormControl>
            </div>

            {/* Submit */}
            <Button type="submit" disabled={loading}>
              {loading ? "Добавление..." : "Добавить"}
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
