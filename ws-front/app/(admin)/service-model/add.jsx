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
const modelSchema = z.object({
  name: z.string().min(1, "Название обязательно"),
  serviceBrandId: z.string().min(1, "Бренд обязательно"),
})

export function AddBlog({ create, setCreate, getData }) {
  const [loading, setLoading] = useState(false)
  const [brand, setBrand] = useState([])

  const form = useForm({
    resolver: zodResolver(modelSchema),
    defaultValues: {
      name: "",
      serviceBrandId: "",
    },
  })

  const onSubmit = async (values) => {
    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("title", values.title)

      await $axiosAdmin.post("/service-model", values)

      toast.success("успешно добавленo")
      form.reset()
      setCreate(false)
      getData()
    } catch (error) {
      console.error(error)
      toast.error("Не удалось добавить")
    } finally {
      setLoading(false)
    }
  }

  const getCategory = async () => {
    try {
      const { data } = await $axiosAdmin.get(`/service-brand/page/1/100`)
      setBrand(data?.data)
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

            {/* Категория */}
            <FormField
              control={form.control}
              name="serviceBrandId"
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
                      {brand?.map((cat) => (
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
