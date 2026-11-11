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
import { Textarea } from "@/components/ui/textarea"

// Schema for validation
const infoSchema = z.object({
  name: z.string().min(1, "Название обязательно").max(150, "Название слишком длинное"),
  description: z.string().min(1, "Описание обязательно").max(500, "Описание слишком длинное"),
})

export function EditInfo({ edit, setEdit, getData, id }) {
  const [loading, setLoading] = useState(false)

  // Form setup
  const form = useForm({
    resolver: zodResolver(infoSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  })

  // Fetch existing data
  const getOldData = async () => {
    try {
      if (!id) return
      const { data } = await $axiosAdmin.get(`/info/${id}`)
      form.setValue("name", data.name)
      form.setValue("description", data.description || "")
    } catch (error) {
      console.error("Failed to fetch data", error)
    }
  }

  useEffect(() => {
    getOldData()
  }, [id])

  // Submit handler
  const onSubmit = async (values) => {
    setLoading(true)

    const promise = $axiosAdmin
      .patch(`/info/${id}`, values)
      .then(() => {
        toast.success("Информация успешно обновлена")
        form.reset()
        setEdit(false)
        getData()
      })
      .catch((error) => {
        console.error(error)
        toast.error("Не удалось обновить информацию")
      })
      .finally(() => setLoading(false))

    toast.promise(promise, {
      loading: "Обновление...",
    })
  }

  return (
    <Sheet open={edit} onOpenChange={setEdit}>
      <SheetContent className="w-full sm:min-w-[40%] px-4 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Редактировать информацию</SheetTitle>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 mt-6">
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

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Описание</FormLabel>
                  <FormControl>
                    <Textarea
                      disabled={loading}
                      placeholder="Введите описание"
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={loading}>
              {loading ? "Сохранение..." : "Сохранить"}
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}