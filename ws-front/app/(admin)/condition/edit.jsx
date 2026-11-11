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

// Schema for validation
const categorySchema = z.object({
    name: z.string().min(1, "Title is required").max(150, "Title is too long"),
})

export function EditCategory({ edit, setEdit, getData, id }) {
    const [loading, setLoading] = useState(false)
    const [file, setFile] = useState(null)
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
            const { data } = await $axiosAdmin.get(`/condition/${id}`)
            form.setValue("name", data.name)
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
            .patch(`/condition/${id}`, {
                name: values.name,
            })
            .then(() => {
                toast.success("Обновлено")
                form.reset()
                setEdit(false)
                getData()
            })
            .catch(() => {
                toast.error("Не удалось обновить")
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
                    <SheetTitle>Редактировать</SheetTitle>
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


                        <Button type="submit" disabled={loading}>
                            {loading ? "Сохранение..." : "Сохранить"}
                        </Button>
                    </form>
                </Form>
            </SheetContent>
        </Sheet>
    )
}
