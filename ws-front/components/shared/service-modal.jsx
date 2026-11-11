"use client";

import { useMemo, useState } from "react";
import { create } from "zustand";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Wrench, Phone, User, Smartphone, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";

import {
    Form,
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormMessage,
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { axiosClient } from "@/http/axios";
import { sendLead } from '@/lib/lead'
import { reachMetrikaGoal } from "@/components/helpers/metrika"

// --- Store for Repair Modal ---
export const useRepairModal = create((set) => ({
    isOpen: false,
    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false }),
}));

// --- Helpers ---
function formatRuPhone(input) {
    // Keep only digits
    let digits = input.replace(/\D/g, "");

    // If user types 8 or 7 at start, normalize to +7
    if (digits.startsWith("8")) digits = "7" + digits.slice(1);
    if (!digits.startsWith("7")) digits = "7" + digits;

    // limit: 11 digits for Russia: 7XXXXXXXXXX
    digits = digits.slice(0, 11);

    const p1 = digits.slice(1, 4); // 3
    const p2 = digits.slice(4, 7); // 3
    const p3 = digits.slice(7, 9); // 2
    const p4 = digits.slice(9, 11); // 2

    let out = "+7";
    if (p1) out += ` (${p1}`;
    if (p1?.length === 3) out += `)`;
    if (p2) out += ` ${p2}`;
    if (p3) out += `-${p3}`;
    if (p4) out += `-${p4}`;

    return out;
}

function digitsCount(phone) {
    return phone.replace(/\D/g, "").length;
}

// --- Validation Schema ---
const repairSchema = z.object({
    name: z.string().min(1, "Введите ваше имя"),
    phone: z
        .string()
        .min(1, "Введите телефон")
        .refine((v) => digitsCount(v) >= 11, "Введите полный номер телефона"),
    model: z.string().min(1, "Введите марку и модель телефона"),
    problem: z.string().min(1, "Опишите неисправность"),
    previouslyServiced: z.enum(["yes", "no"]).optional(),
    agreeToPrivacy: z.boolean().refine((val) => val === true, {
        message: "Необходимо согласие с политикой конфиденциальности",
    }),
});

export function RepairModal() {
    const { isOpen, close } = useRepairModal();
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const defaultValues = useMemo(
        () => ({
            name: "",
            phone: "+7",
            model: "",
            problem: "",
            previouslyServiced: undefined,
            agreeToPrivacy: false,
        }),
        []
    );

    const form = useForm({
        resolver: zodResolver(repairSchema),
        defaultValues,
        mode: "onChange", // ✅ Изменено с "onBlur" на "onChange" для мгновенной валидации
    });

    // ✅ Отслеживаем все поля формы
    const watchedFields = form.watch();
    
    // ✅ Функция проверки валидности формы
    const isFormValid = () => {
        const values = watchedFields;
        
        // Проверка всех обязательных полей
        const isNameValid = values.name?.trim().length >= 1;
        const isPhoneValid = digitsCount(values.phone || "") >= 11;
        const isModelValid = values.model?.trim().length >= 1;
        const isProblemValid = values.problem?.trim().length >= 1;
        const isPrivacyAccepted = values.agreeToPrivacy === true;
        
        // previouslyServiced - необязательное поле, не проверяем
        
        return isNameValid && isPhoneValid && isModelValid && isProblemValid && isPrivacyAccepted;
    };

    const onSubmit = async (values) => {
        // ✅ Дополнительная проверка перед отправкой
        if (!isFormValid()) {
            toast.error("Пожалуйста, заполните все обязательные поля корректно");
            return;
        }

        try {
            setIsLoading(true);

            // TODO: API ga yuborish
            await sendLead('REPAIR', [
                ['Имя', values.name],
                ['Телефон', values.phone],
                ['Устройство', values.model],
                ['Проблема', values.problem],
                ['Раньше обслуживали у нас', values.previouslyServiced === undefined ? '' : (values.previouslyServiced ? 'Да' : 'Нет')],
            ], { name: values.name, phone: values.phone, consent: values.agreeToPrivacy });

            reachMetrikaGoal("repair_request_success");
            toast.success("Заявка отправлена! Мы свяжемся с вами в ближайшее время.");
            form.reset(defaultValues);
            close();
            router.push("/thank-you?type=request");
        } catch (e) {
            console.log(e);
            toast.error("Ошибка при отправке заявки");
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = (open) => {
        if (!open) {
            form.reset(defaultValues);
            close();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="w-[95%] max-h-[92vh] max-w-[520px] overflow-y-auto rounded-2xl border bg-background p-0 shadow-2xl">
                {/* top gradient */}
                <div className="relative overflow-hidden rounded-2xl">
                    <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-[#FF0B66]/25 via-[#FF0B66]/10 to-transparent" />
                    <div className="relative px-6 pt-6 pb-4 sm:px-8">
                        <DialogHeader className="space-y-2">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF0B66]/10">
                                <Wrench className="h-6 w-6 text-[#FF0B66]" />
                            </div>

                            <DialogTitle className="text-center text-2xl font-semibold tracking-tight">
                                Заявка на быстрый ремонт
                            </DialogTitle>

                            <DialogDescription className="text-center text-sm leading-5 text-muted-foreground">
                                Оставьте данные — мы уточним детали и предложим удобное время ремонта.
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    <div className="px-6 pb-6 sm:px-8">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                {/* Имя */}
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-sm">Имя *</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                    <Input
                                                        {...field}
                                                        placeholder="Введите ваше имя"
                                                        className="h-11 pl-10 rounded-xl"
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Телефон */}
                                <FormField
                                    control={form.control}
                                    name="phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-sm">Контактный телефон *</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                    <Input
                                                        value={field.value}
                                                        onChange={(e) => field.onChange(formatRuPhone(e.target.value))}
                                                        onBlur={field.onBlur}
                                                        placeholder="+7 (999) 999-99-99"
                                                        inputMode="tel"
                                                        className="h-11 pl-10 rounded-xl"
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Модель */}
                                <FormField
                                    control={form.control}
                                    name="model"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-sm">Марка и модель *</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Smartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                    <Input
                                                        {...field}
                                                        placeholder="Например: iPhone 14 Pro"
                                                        className="h-11 pl-10 rounded-xl"
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Проблема */}
                                <FormField
                                    control={form.control}
                                    name="problem"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-sm">Опишите неисправность *</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                                    <Textarea
                                                        {...field}
                                                        placeholder="Например: не заряжается, разбит экран, быстро разряжается…"
                                                        className="min-h-[110px] resize-none pl-10 rounded-xl"
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Ранее в сервис */}
                                <FormField
                                    control={form.control}
                                    name="previouslyServiced"
                                    render={({ field }) => (
                                        <FormItem className="rounded-xl border p-4">
                                            <FormLabel className="text-sm">Сдавался ли ранее в сервис?</FormLabel>
                                            <FormControl>
                                                <RadioGroup
                                                    value={field.value}
                                                    onValueChange={field.onChange}
                                                    className="mt-3 flex gap-6"
                                                >
                                                    <label className="flex items-center gap-2 cursor-pointer">
                                                        <RadioGroupItem value="yes" />
                                                        <span className="text-sm">Да</span>
                                                    </label>

                                                    <label className="flex items-center gap-2 cursor-pointer">
                                                        <RadioGroupItem value="no" />
                                                        <span className="text-sm">Нет</span>
                                                    </label>
                                                </RadioGroup>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Privacy */}
                                <FormField
                                    control={form.control}
                                    name="agreeToPrivacy"
                                    render={({ field }) => (
                                        <FormItem className="space-y-2">
                                            <div className="flex items-start gap-3 rounded-xl border p-4">
                                                <FormControl>
                                                    <Checkbox
                                                        checked={field.value}
                                                        onCheckedChange={(v) => field.onChange(!!v)}
                                                        className="mt-0.5"
                                                    />
                                                </FormControl>
                                                <div className="text-sm leading-5">
                                                    Согласен с политикой конфиденциальности и обработкой персональных данных *
                                                </div>
                                            </div>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* ✅ Submit button - НЕАКТИВНА пока форма не валидна */}
                                <Button
                                    type="submit"
                                    disabled={isLoading || !isFormValid()}
                                    className={`h-11 w-full rounded-xl bg-gradient-to-r from-[#FF0B66] to-[#ff3b86] text-white hover:opacity-95 ${
                                        (!isFormValid() && !isLoading) ? "opacity-50 cursor-not-allowed" : ""
                                    }`}
                                >
                                    {isLoading ? "Отправка..." : "Отправить заявку"}
                                </Button>

                                <p className="text-center text-xs text-muted-foreground">
                                    Нажимая кнопку, вы подтверждаете корректность данных.
                                </p>
                            </form>
                        </Form>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}