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

// Schema for validation
const categorySchema = z.object({
    name: z.string().min(1, "Title is required").max(150, "Title is too long"),
})

export function AddCategory({ create, setCreate, getData }) {
    const [loading, setLoading] = useState(false)
    const [file, setFile] = useState(null)

    // Form setup
    const form = useForm({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            name: "",
        },
    })

    const onSubmit = async (values) => {
        setLoading(true)

        const formData = new FormData()
        formData.append("name", values.name)
        if (file) formData.append("icon", file)

        const promise = $axiosAdmin
            .post(`/category`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then(() => {
                toast.success("Категория успешно добавлена")
                form.reset()
                setCreate(false)
                getData() // Обновляем данные
            })
            .catch(() => {
                toast.error("Не удалось добавить категорию")
            })
            .finally(() => setLoading(false))

        toast.promise(promise, {
            loading: "Добавление...",
        })
    }



    return (
        <Sheet open={create} onOpenChange={setCreate}>
            <SheetContent className="w-full sm:min-w-[30%] px-4 overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Добавить категорию</SheetTitle>
                </SheetHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 mt-6">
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

                        <Button type="submit" disabled={loading}>
                            {loading ? "Добавление..." : "Добавить"}
                        </Button>
                    </form>
                </Form>
            </SheetContent>
        </Sheet>
    )
}
