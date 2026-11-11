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
    hex: z.string().min(3).max(7),
})

export function AddCategory({ create, setCreate, getData }) {
    const [loading, setLoading] = useState(false)

    // Form setup
    const form = useForm({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            name: "",
            hex: "",
        },
    })

    const onSubmit = async (values) => {
        setLoading(true)

        const promise = $axiosAdmin
            .post(`/color`, {
                name: values.name,
                hex: values.hex,
            })
            .then(() => {
                toast.success("Добавлено")
                form.reset()
                setCreate(false)
                getData() // Обновляем данные
            })
            .catch(() => {
                toast.error("Не удалось добавить")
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
                    <SheetTitle>Добавить</SheetTitle>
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

                        <FormField
                            control={form.control}
                            name="hex"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Цвет</FormLabel>
                                    <FormControl>
                                        <Input
                                            disabled={loading}
                                            placeholder="Введите цвет (hex) #ffffff"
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
