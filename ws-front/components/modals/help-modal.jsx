"use client"
import React from 'react'
import { useHelp } from '../store/use-help'
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { cn } from '@/lib/utils'
import { styles } from '../helpers/helpers'
import { axiosClient } from '@/http/axios'
import { toast } from 'sonner'
import { AvitoBtn, TgBtn, VkBtn } from '@/app/(root)/_components/btn'
import CustomImage from '../shared/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { sendLead } from '@/lib/lead'
import { reachMetrikaGoal } from "@/components/helpers/metrika"
import { MAX_URL } from '@/lib/site-links'

// Zod schema
const formSchema = z.object({
    name: z.string().min(2, {
        message: "Имя должно содержать минимум 2 символа",
    }),
    phone: z.string().min(10, {
        message: "Введите корректный номер телефона",
    }),
    consent: z.boolean().refine((val) => val === true, {
        message: "Необходимо дать согласие на обработку данных",
    }),
})


const HelpModal = () => {
    const { open, setOpen } = useHelp()
    const router = useRouter()

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting, isValid },
        reset,
        watch,
    } = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            phone: "",
            consent: false,
        },
        mode: "onChange", // Важно: валидация при каждом изменении
    })

    // Отслеживаем значения полей в реальном времени
    const watchedFields = watch();
    
    // Проверяем, заполнены ли все поля корректно
    const isFormValid = () => {
        const isNameValid = watchedFields.name?.trim().length >= 2;
        const isPhoneValid = watchedFields.phone?.trim().length >= 10;
        const isConsentChecked = watchedFields.consent === true;
        
        return isNameValid && isPhoneValid && isConsentChecked;
    };

    const onSubmit = async (data) => {
        // Дополнительная проверка перед отправкой
        if (!isFormValid()) {
            toast.error('Пожалуйста, заполните все поля корректно');
            return;
        }
        
        try {
            await sendLead('HELP', [['Имя', data.name], ['Телефон', data.phone], ['Согласие на обработку данных', 'Да']], { name: data.name, phone: data.phone, consent: data.consent })

            // muvaffaqiyatli yuborildi
            reachMetrikaGoal("help_request_success");
            toast.success('Заявка отправлена!');
            reset();
            setOpen(false);
            router.push('/thank-you?type=request');
        } catch (error) {
            console.error(error);
            toast.error('Ошибка при отправке формы');
        }
    };


    return (
        <Dialog open={open} onOpenChange={setOpen} showCloseButton={false}>
            <DialogContent className="sm:max-w-[560px] rounded-[15px] p-6 flex flex-col gap-0">
                <DialogClose className={`absolute right-6 top-6 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none ${styles.active}`}>
                    <svg width={24} height={24} className='' viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4.95801" y="6.68457" width="1.69287" height="16.9287" rx="0.846436" transform="rotate(-45 4.95801 6.68457)" fill="#71829A" />
                        <rect x="16.9287" y="5.48779" width="1.69287" height="16.9287" rx="0.846436" transform="rotate(45 16.9287 5.48779)" fill="#71829A" />
                    </svg>
                    <span className="sr-only">Закрыть</span>
                </DialogClose>

                <DialogHeader className="mt-4">
                    <DialogTitle className={``}>
                        <p className='text-[27px] font-semibold leading-8 text-[#26486C] font-poppins'>
                            Заполните форму, <br /> и мы свяжемся с вами
                        </p>
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-5">
                    {/* Имя поле */}
                    <div className="flex flex-col gap-2">
                        <input
                            id="name"
                            type="text"
                            placeholder="Имя"
                            className={cn(
                                "w-full h-[50px] px-5 text-[15px] placeholder:text-[15px] rounded-[10px] outline-none transition-all",
                                errors.name
                                    ? "border-red-500 bg-red-50"
                                    : "border-[#E5E9F0] bg-[#F5F5F5]"
                            )}
                            {...register("name")}
                        />
                        {errors.name && (
                            <p className="text-red-500 text-sm">{errors.name.message}</p>
                        )}
                    </div>

                    {/* Телефон поле */}
                    <div className="flex flex-col gap-2">
                        <input
                            id="phone"
                            type="tel"
                            placeholder="Телефон"
                            className={cn(
                                "w-full h-[50px] px-5 text-[15px] placeholder:text-[15px] rounded-[10px] outline-none transition-all",
                                errors.phone
                                    ? "border-red-500 bg-red-50"
                                    : "border-[#E5E9F0] bg-[#F5F5F5]"
                            )}
                            {...register("phone")}
                        />
                        {errors.phone && (
                            <p className="text-red-500 text-sm">{errors.phone.message}</p>
                        )}
                    </div>

                    {/* Checkbox */}
                    <div className="flex items-start gap-3">
                        <div className="relative mt-0.5">
                            <input
                                id="consent"
                                type="checkbox"
                                className="absolute opacity-0 w-0 h-0"
                                {...register("consent")}
                            />
                            <label
                                htmlFor="consent"
                                className={cn(
                                    "flex items-center justify-center w-5 h-5 rounded border cursor-pointer transition-all",
                                    errors.consent
                                        ? "border-red-500"
                                        : "border-[#E5E9F0]"
                                )}
                            >
                                <svg
                                    className="check-icon"
                                    width="12"
                                    height="9"
                                    viewBox="0 0 12 9"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M1 4L4.5 7.5L11 1"
                                        stroke="white"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="opacity-0 transition-opacity"
                                    />
                                </svg>
                            </label>
                            <style jsx>{`
                                input:checked + label {
                                    background-color: #26486C;
                                    border-color: #26486C;
                                }
                                input:checked + label .check-icon path {
                                    opacity: 1;
                                }
                            `}</style>
                        </div>
                        <div className="flex-1">
                            <label
                                htmlFor="consent"
                                className="text-[#71829A] text-[13px] leading-[120%] cursor-pointer"
                            >
                                Я даю согласие на обработку моих персональных данных в соответствии с{" "}
                                <a
                                    href="/doc/Политика конфиденциальности.docx"
                                    className="text-[#71829A] underline hover:no-underline m-0 p-0 text-[13px] leading-[120%] "
                                >
                                    Политикой в отношении обработки персональных данных
                                </a>
                            </label>
                            {errors.consent && (
                                <p className="text-red-500 text-sm mt-1">{errors.consent.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Кнопка отправки - НЕАКТИВНА пока не заполнены все поля */}
                    <button
                        type="submit"
                        disabled={isSubmitting || !isFormValid()}
                        className={`w-full h-[60px] bg-[#FF0B66] text-white text-base font-semibold rounded-[10px] hover:bg-[#FF0B66] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center ${styles.active}`}
                    >
                        {isSubmitting ? (
                            <span className="flex items-center gap-2">
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Отправка...
                            </span>
                        ) : (
                            "Отправить заявку"
                        )}
                    </button>
                </form>
                <div className="mt-6 flex flex-col items-center gap-3 text-center">
                    <p className="text-[14px] text-[#71829A]">
                        Или напишите нам прямо сейчас
                    </p>

                    <div className="flex items-center gap-4">
                        <div className='w-full grid grid-cols-3 md:flex items-center gap-2.5'>
                            <TgBtn />
                            <VkBtn />
                            {/* <AvitoBtn /> */}
                            <Link href={MAX_URL} target='_blank' className='w-7 h-9 relative ml-6'>
                                <CustomImage image={'/images/new-w.svg'} fill title='phone' className='w-full h-full object-contain' />
                            </Link>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default HelpModal