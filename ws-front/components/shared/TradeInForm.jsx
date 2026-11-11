// components/trade-in-modal.jsx
"use client";

import { useMemo, useState } from "react";
import { create } from "zustand";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { User, Phone, Smartphone, RefreshCw, Send } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { axiosClient } from "@/http/axios";
import { sendLead } from '@/lib/lead'
import { reachMetrikaGoal } from "@/components/helpers/metrika"

// --- Store for Trade-in Modal ---
export const useTradeInModal = create((set) => ({
    isOpen: false,
    productTitle: null,
    productId: null,
    open: (productTitle, productId) => set({ isOpen: true, productTitle, productId }),
    close: () => set({ isOpen: false, productTitle: null, productId: null }),
}));

// --- Phone formatter ---
function formatRuPhone(input) {
    let digits = input.replace(/\D/g, "");
    if (digits.startsWith("8")) digits = "7" + digits.slice(1);
    if (!digits.startsWith("7")) digits = "7" + digits;
    digits = digits.slice(0, 11);

    const p1 = digits.slice(1, 4);
    const p2 = digits.slice(4, 7);
    const p3 = digits.slice(7, 9);
    const p4 = digits.slice(9, 11);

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
const tradeInSchema = z.object({
    name: z.string().min(1, "Введите ваше имя"),
    phone: z
        .string()
        .min(1, "Введите телефон")
        .refine((v) => digitsCount(v) >= 11, "Введите полный номер телефона"),
    tgUsername: z.string().optional(),
    oldDevice: z.string().optional(),
    desiredDevice: z.string().optional(),
    agreeToPrivacy: z.boolean().refine((val) => val === true, {
        message: "Необходимо согласие с политикой конфиденциальности",
    }),
});

export function TradeInModal() {
    const { isOpen, close, productTitle, productId } = useTradeInModal();
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const defaultValues = useMemo(
        () => ({
            name: "",
            phone: "+7",
            tgUsername: "",
            oldDevice: "",
            desiredDevice: "",
            agreeToPrivacy: false,
        }),
        []
    );

    const form = useForm({
        resolver: zodResolver(tradeInSchema),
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
        const isPrivacyAccepted = values.agreeToPrivacy === true;
        
        // oldDevice - необязательное поле, не проверяем
        
        return isNameValid && isPhoneValid && isPrivacyAccepted;
    };

    const onSubmit = async (values) => {
        // ✅ Дополнительная проверка перед отправкой
        if (!isFormValid()) {
            toast.error("Пожалуйста, заполните все обязательные поля корректно");
            return;
        }

        try {
            setIsLoading(true);

            await sendLead('TRADE', [
                ['Имя', values.name],
                ['Телефон', values.phone],
                ['Telegram', values.tgUsername],
                ['Старое устройство', values.oldDevice],
                ['Хочет купить', productTitle || values.desiredDevice],
            ], { name: values.name, phone: values.phone, consent: values.agreeToPrivacy, payload: { productId } });

            reachMetrikaGoal("tradein_success");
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
                <div className="relative overflow-hidden rounded-2xl">
                    {/* Gradient header */}
                    <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-[#106FFF]/25 via-[#106FFF]/10 to-transparent" />
                    
                    <div className="relative px-6 pt-6 pb-4 sm:px-8">
                        <DialogHeader className="space-y-2">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#A978FA]/10">
                                <RefreshCw className="h-6 w-6 text-[#106FFF]" />
                            </div>

                            <DialogTitle className="text-center text-2xl font-semibold tracking-tight">
                                Trade-in
                            </DialogTitle>

                            <DialogDescription className="text-center text-sm leading-5 text-muted-foreground">
                                Сдайте старое устройство и получите скидку на новое
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    <div className="px-6 pb-6 sm:px-8">
                        {/* Product info if exists */}
                        {productTitle && (
                            <div className="mb-4 rounded-xl bg-[#A978FA]/5 p-3 text-center">
                                <p className="text-xs text-[#71829A]">Выбранный товар:</p>
                                <p className="text-sm font-medium text-[#141615]">
                                    {productTitle.length > 60 ? productTitle.slice(0, 60) + "..." : productTitle}
                                </p>
                            </div>
                        )}

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                {/* Name */}
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-sm">Ваше имя *</FormLabel>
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

                                {/* Phone */}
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

                                {/* Telegram */}
                                <FormField
                                    control={form.control}
                                    name="tgUsername"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-sm">Telegram для связи (необязательно)</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Send className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                    <Input
                                                        {...field}
                                                        placeholder="@username или ссылка"
                                                        className="h-11 pl-10 rounded-xl"
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Old Device (optional) */}
                                <FormField
                                    control={form.control}
                                    name="oldDevice"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-sm">Старое устройство (необязательно)</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Smartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                    <Input
                                                        {...field}
                                                        placeholder="Например: iPhone 13 Pro"
                                                        className="h-11 pl-10 rounded-xl"
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Desired Device (only if productTitle is not set) */}
                                {!productTitle && (
                                    <FormField
                                        control={form.control}
                                        name="desiredDevice"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-sm">Какой товар вы хотите приобрести? (необязательно)</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Smartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                        <Input
                                                            {...field}
                                                            placeholder="Например: iPhone 15 Pro Max"
                                                            className="h-11 pl-10 rounded-xl"
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                )}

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
                                    className={`h-11 w-full rounded-xl bg-gradient-to-r from-[#106FFF] to-[#1D4ED8] text-white hover:opacity-95 ${
                                        (!isFormValid() && !isLoading) ? "opacity-50 cursor-not-allowed" : ""
                                    }`}
                                >
                                    {isLoading ? (
                                        "Отправка..."
                                    ) : (
                                        <>
                                            <Send className="mr-2 h-4 w-4" />
                                            Отправить заявку
                                        </>
                                    )}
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