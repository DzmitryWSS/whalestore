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
const categorySchema = z.object({
    title: z.string().min(1, "Title is required").max(150, "Title is too long"),
    description: z.string().optional(),
})

export function AddCategory({ create, setCreate, getData }) {
    const [loading, setLoading] = useState(false)
    const [file, setFile] = useState(null)
    const [file2, setFile2] = useState(null)

    // Form setup
    const form = useForm({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            title: "",
            description: "",
        },
    })

    const onSubmit = async (values) => {
        setLoading(true)

        const formData = new FormData()
        formData.append("title", values.title)
        formData.append("description", values.description || "")
        if (file) formData.append("imgPc", file)
        if (file2) formData.append("imgMobile", file2)

        const promise = $axiosAdmin
            .post(`/banner`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then(() => {
                toast.success("Баннеры успешно добавлена")
                form.reset()
                setCreate(false)
                getData() // Обновляем данные
            })
            .catch(() => {
                toast.error("Не удалось добавить баннеры")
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
                    <SheetTitle>Добавить баннер</SheetTitle>
                </SheetHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 mt-6">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem className={`space-y-2`}>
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

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem className={`space-y-2`}>
                                    <FormLabel>Описание</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            disabled={loading}
                                            placeholder="Введите описание"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Изображение */}
                        <div>
                            <FormLabel>Изображение для ПК</FormLabel>
                            <FormControl>
                                <input
                                    type="file"
                                    disabled={loading}
                                    accept="image/*"
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) setFile2(e.target.files[0])
                                    }}
                                    className="w-full border p-2 rounded-md"
                                />
                            </FormControl>
                        </div>

                        {/* Изображение */}
                        <div>
                            <FormLabel>Изображение для мобильного</FormLabel>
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
