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
const blogSchema = z.object({
  title: z.string().min(1, "Название обязательно"),
  content: z.string().min(1, "Контент обязателен"),
  blogCategoryId: z.string().min(1, "Выберите категорию"),
})

export function AddBlog({ create, setCreate, getData }) {
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState(null)
  const [category, setCategory] = useState([])
  const [steps, setSteps] = useState([{ title: "", content: "" }])

  const form = useForm({
    resolver: zodResolver(blogSchema),
    defaultValues: {
      title: "",
      content: "",
      blogCategoryId: "",
    },
  })

  // Qo'shish va o'chirish funksiyalari steps uchun
  const addStep = () => setSteps([...steps, { title: "", content: "" }])
  const removeStep = (index) =>
    setSteps(steps.filter((_, i) => i !== index))
  const updateStep = (index, key, value) => {
    const newSteps = [...steps]
    newSteps[index][key] = value
    setSteps(newSteps)
  }

  const onSubmit = async (values) => {
    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("title", values.title)
      formData.append("content", values.content)
      formData.append("blogCategoryId", values.blogCategoryId)
      if (file) formData.append("image", file)

      // 1. Blog yaratish
      const { data: blog } = await $axiosAdmin.post("/blog", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      // 2. Steps yaratish
      for (const step of steps) {
        if (step.title || step.content) {
          await $axiosAdmin.post("/blog-steps", {
            title: step.title,
            content: step.content,
            blogId: blog.id,
          })
        }
      }

      toast.success("Блог успешно добавлен")
      form.reset()
      setSteps([{ title: "", content: "" }])
      setCreate(false)
      getData()
    } catch (error) {
      console.error(error)
      toast.error("Не удалось добавить блог")
    } finally {
      setLoading(false)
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
    getCategory()
  }, [])

  return (
    <Sheet open={create} onOpenChange={setCreate}>
      <SheetContent className="w-full sm:min-w-[35%] px-4 overflow-y-auto pb-8">
        <SheetHeader>
          <SheetTitle>Добавить блог</SheetTitle>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-6">
            {/* Название */}
            <FormField
              control={form.control}
              name="title"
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

            {/* Контент */}
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Контент</FormLabel>
                  <FormControl>
                    <Textarea
                      disabled={loading}
                      placeholder="Введите содержимое статьи"
                      rows={6}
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
              name="blogCategoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Категория</FormLabel>
                  <FormControl>
                    <select
                      disabled={loading}
                      {...field}
                      className="w-full border p-2 rounded-md custom-select"
                    >
                      <option value="">Выберите категорию</option>
                      {category?.map((cat) => (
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

            {/* Steps */}
            <div className="space-y-4">
              <h4 className="font-semibold">Steps</h4>
              {steps.map((step, index) => (
                <div key={index} className="space-y-2 border p-3 rounded-md">
                  <Input
                    placeholder="Step title"
                    value={step.title}
                    onChange={(e) => updateStep(index, "title", e.target.value)}
                  />
                  <Textarea
                    placeholder="Step content"
                    value={step.content}
                    rows={3}
                    onChange={(e) => updateStep(index, "content", e.target.value)}
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    type="button"
                    onClick={() => removeStep(index)}
                  >
                    Удалить шаг
                  </Button>
                </div>
              ))}
              <Button type="button" onClick={addStep}>
                Добавить шаг
              </Button>
            </div>

            {/* Изображение */}
            <div>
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
