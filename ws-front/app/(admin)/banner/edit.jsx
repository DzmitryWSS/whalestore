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
import { $axiosAdmin, NEXT_PUBLIC_URL } from "@/http/axios"

// Schema for validation
const categorySchema = z.object({
    title: z.string().min(1, "Title is required").max(150, "Title is too long"),
    description: z.string().optional(),
})

export function EditBanner({ edit, setEdit, getData, id }) {
    const [loading, setLoading] = useState(false)
    const [filePc, setFilePc] = useState(null)
    const [fileMobile, setFileMobile] = useState(null)
    const [currentPc, setCurrentPc] = useState("")
    const [currentMobile, setCurrentMobile] = useState("")

    // Form setup
    const form = useForm({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            title: "",
            description: "",
        },
    })

    // Fetch existing data
    const getOldData = async () => {
        try {
            if (!id) return
            const { data } = await $axiosAdmin.get(`/banner/${id}`)
            form.setValue("title", data.title)
            form.setValue("description", data.description || "")
            setCurrentPc(data.imgPc || "")
            setCurrentMobile(data.imgMobile || "")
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
        formData.append("title", values.title)
        formData.append("description", values.description || "")
        if (filePc) formData.append("imgPc", filePc)
        if (fileMobile) formData.append("imgMobile", fileMobile)

        const promise = $axiosAdmin
            .patch(`/banner/${id}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then(() => {
                toast.success("Баннер успешно обновлен")
                form.reset()
                setFilePc(null)
                setFileMobile(null)
                setCurrentPc("")
                setCurrentMobile("")
                setEdit(false)
                getData()
            })
            .catch(() => {
                toast.error("Не удалось обновить баннер")
            })
            .finally(() => setLoading(false))

        toast.promise(promise, {
            loading: "Обновление...",
        })
    }

    return (
        <Sheet open={edit} onOpenChange={setEdit}>
            <SheetContent className="w-full sm:min-w-[30%] px-4 overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Редактировать баннер</SheetTitle>
                </SheetHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 mt-6">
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
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* PC Image */}
                        {currentPc && !filePc && (
                            <div>
                                <FormLabel>Текущее изображение для ПК</FormLabel>
                                <img
                                    src={`${NEXT_PUBLIC_URL}/${currentPc}`}
                                    alt="Current PC"
                                    className="h-20 w-20 object-cover rounded-md mt-2"
                                />
                            </div>
                        )}
                        <div>
                            <FormLabel>{currentPc ? "Заменить изображение для ПК" : "Изображение для ПК"}</FormLabel>
                            <FormControl>
                                <input
                                    type="file"
                                    disabled={loading}
                                    accept="image/*"
                                    onChange={(e) => e.target.files && setFilePc(e.target.files[0])}
                                    className="w-full border p-2 rounded-md"
                                />
                            </FormControl>
                            {filePc && (
                                <img
                                    src={URL.createObjectURL(filePc)}
                                    alt="Preview PC"
                                    className="h-20 w-20 object-cover rounded-md mt-2"
                                />
                            )}
                        </div>

                        {/* Mobile Image */}
                        {currentMobile && !fileMobile && (
                            <div>
                                <FormLabel>Текущее изображение для мобильного</FormLabel>
                                <img
                                    src={`${NEXT_PUBLIC_URL}/${currentMobile}`}
                                    alt="Current Mobile"
                                    className="h-20 w-20 object-cover rounded-md mt-2"
                                />
                            </div>
                        )}
                        <div>
                            <FormLabel>{currentMobile ? "Заменить изображение для мобильного" : "Изображение для мобильного"}</FormLabel>
                            <FormControl>
                                <input
                                    type="file"
                                    disabled={loading}
                                    accept="image/*"
                                    onChange={(e) => e.target.files && setFileMobile(e.target.files[0])}
                                    className="w-full border p-2 rounded-md"
                                />
                            </FormControl>
                            {fileMobile && (
                                <img
                                    src={URL.createObjectURL(fileMobile)}
                                    alt="Preview Mobile"
                                    className="h-20 w-20 object-cover rounded-md mt-2"
                                />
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
