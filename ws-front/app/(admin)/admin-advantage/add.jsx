"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useState } from "react"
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

export function AddInfo({ create, setCreate, getData }) {
  const [loading, setLoading] = useState(false)

  // Form setup
  const form = useForm({
    resolver: zodResolver(infoSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  })

  const onSubmit = async (values) => {
    setLoading(true)

    const promise = $axiosAdmin
      .post(`/info`, values)
      .then(() => {
        toast.success("Информация успешно добавлена")
        form.reset()
        setCreate(false)
        getData()
      })
      .catch((error) => {
        console.error(error)
        toast.error("Не удалось добавить информацию")
      })
      .finally(() => setLoading(false))

    toast.promise(promise, {
      loading: "Добавление...",
    })
  }

  return (
    <Sheet open={create} onOpenChange={setCreate}>
      <SheetContent className="w-full sm:min-w-[40%] px-4 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Добавить информацию</SheetTitle>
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
              {loading ? "Добавление..." : "Добавить"}
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}