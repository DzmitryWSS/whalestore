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
import { $axiosAdmin, NEXT_PUBLIC_URL } from "@/http/axios"

// Schema for validation
const categorySchema = z.object({
    name: z.string().min(1, "Title is required").max(150, "Title is too long"),
})

export function EditCategory({ edit, setEdit, getData, id }) {
    const [loading, setLoading] = useState(false)
    const [file, setFile] = useState(null)
    const [currentIcon, setCurrentIcon] = useState("")

    // Form setup
    const form = useForm({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            name: "",
        },
    })

    // Fetch existing data
    const getOldData = async () => {
        try {
            if (!id) return
            const { data } = await $axiosAdmin.get(`/category/${id}`)
            form.setValue("name", data.name)
            setCurrentIcon(data.icon || "") // Set current icon if exists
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

        const formData = new FormData()
        formData.append("name", values.name)
        if (file) formData.append("icon", file)

        const promise = $axiosAdmin
            .patch(`/category/${id}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then(() => {
                toast.success("Категория успешно обновлена")
                form.reset()
                setFile(null)
                setCurrentIcon("")
                setEdit(false)
                getData()
            })
            .catch(() => {
                toast.error("Не удалось обновить категорию")
            })
            .finally(() => setLoading(false))

        toast.promise(promise, {
            loading: "Обновление...",
        })
    }

    // Handle file change
    const handleFileChange = (e) => {
        if (e.target.files?.[0]) {
            setFile(e.target.files[0])
        }
    }

    return (
        <Sheet open={edit} onOpenChange={setEdit}>
            <SheetContent className="w-full sm:min-w-[30%] px-4 overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Редактировать категорию</SheetTitle>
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

                        {/* Current Icon Preview */}
                        {currentIcon && !file && (
                            <div>
                                <FormLabel>Текущее изображение</FormLabel>
                                <div className="mt-2">
                                    <img 
                                        src={`${NEXT_PUBLIC_URL}/${currentIcon}`} 
                                        alt="Current icon" 
                                        className="h-20 w-20 object-cover rounded-md"
                                    />
                                </div>
                            </div>
                        )}

                        {/* New Icon Upload */}
                        <div>
                            <FormLabel>
                                {currentIcon ? "Заменить изображение" : "Изображение"}
                            </FormLabel>
                            <FormControl>
                                <input
                                    type="file"
                                    disabled={loading}
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="w-full border p-2 rounded-md"
                                />
                            </FormControl>
                            {file && (
                                <div className="mt-2">
                                    <p className="text-sm text-green-600">Новое изображение выбрано</p>
                                    <img 
                                        src={URL.createObjectURL(file)} 
                                        alt="Preview" 
                                        className="h-20 w-20 object-cover rounded-md mt-2"
                                    />
                                </div>
                            )}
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