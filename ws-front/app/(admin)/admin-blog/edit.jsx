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
const blogSchema = z.object({
  title: z.string().min(1, "Название обязательно"),
  content: z.string().min(1, "Контент обязателен"),
  blogCategoryId: z.string().min(1, "Выберите категорию"),
})

export function EditBlog({ edit, setEdit, getData, id }) {
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState(null)
  const [category, setCategory] = useState([])

  const form = useForm({
    resolver: zodResolver(blogSchema),
    defaultValues: {
      title: "",
      content: "",
      blogCategoryId: "",
    },
  })

  // Fetch blog and steps
  const getOldData = async () => {
    if (!id) return
    try {
      const { data: blog } = await $axiosAdmin.get(`/blog/${id}`)
      form.setValue("title", blog.title)
      form.setValue("content", blog.content)
      form.setValue("blogCategoryId", blog.blogCategoryId)
    } catch (error) {
      console.error("Failed to fetch blog", error)
    }
  }

  const getCategory = async () => {
    try {
      const { data } = await $axiosAdmin.get(`/blog-category`)
      setCategory(data)
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    getOldData()
    getCategory()
  }, [id])


  const onSubmit = async (values) => {
    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("title", values.title)
      formData.append("content", values.content)
      formData.append("blogCategoryId", values.blogCategoryId)
      if (file) formData.append("image", file)

      // 1. Update blog
      await $axiosAdmin.patch(`/blog/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      toast.success("Блог успешно обновлен")
      setEdit(false)
      getData()
    } catch (error) {
      console.error(error)
      toast.error("Не удалось обновить блог")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sheet open={edit} onOpenChange={setEdit}>
      <SheetContent className="w-full sm:min-w-[35%] px-4 overflow-y-auto pb-8">
        <SheetHeader>
          <SheetTitle>Редактировать блог</SheetTitle>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">
            {/* Title */}
            <FormField
              control={form.control}
              name="title"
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

            {/* Content */}
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Контент</FormLabel>
                  <FormControl>
                    <Textarea {...field} disabled={loading} rows={6} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Category */}
            <FormField
              control={form.control}
              name="blogCategoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Категория</FormLabel>
                  <FormControl>
                    <select {...field} disabled={loading} className="w-full border p-2 rounded-md">
                      <option value="">Выберите категорию</option>
                      {category.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Image */}
            <div>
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
