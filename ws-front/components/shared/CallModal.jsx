"use client";

import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
   DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { sendLead } from "@/lib/lead";
import { reachMetrikaGoal } from "@/components/helpers/metrika"

const formSchema = z.object({
   name: z.string().min(1, "Поле обязательно для заполнения"),
   phone: z.string().min(1, "Поле обязательно для заполнения"),
   consent: z.boolean().refine((val) => val, {
      message: "Необходимо согласие на обработку данных",
   }),
});

export function CallModal() {
   const { isOpen, close } = useCallModal();

   const form = useForm({
      resolver: zodResolver(formSchema),
      defaultValues: { name: "", phone: "", consent: false },
   });

   const onSubmit = async (values) => {
      try {
         await sendLead("HELP", [["Имя", values.name], ["Телефон", values.phone], ["Согласие на обработку данных", "Да"]], { name: values.name, phone: values.phone, consent: values.consent });
         reachMetrikaGoal("help_request_success");
         toast("Форма успешно отправлена!");
         form.reset();
         close();
      } catch (e) {
         toast.error("Ошибка при отправке формы");
      }
   };

   return (
      <Dialog open={isOpen} onOpenChange={close}>
         <DialogContent
            className="
          w-[90%] max-w-[420px]
          rounded-2xl
          px-4 py-6 sm:px-8 sm:py-6
        "
         >
            <DialogHeader>
               <DialogTitle className="text-xl font-semibold text-center">
                  Заказать звонок
               </DialogTitle>
               <DialogDescription className="text-center text-gray-500 xl:px-16">
                  Пожалуйста, представьтесь, и мы вам перезвоним в ближайшее время.
               </DialogDescription>
            </DialogHeader>

            <form
               onSubmit={form.handleSubmit(onSubmit)}
               className="space-y-4 mt-4 text-sm"
            >
               {/* Имя */}
               <div>
                  <Input
                     placeholder="Имя *"
                     {...form.register("name")}
                     className={`h-11 ${form.formState.errors.name ? "border-red-500" : ""}`}
                  />
                  {form.formState.errors.name && (
                     <p className="text-xs text-red-500 mt-1">
                        {form.formState.errors.name.message}
                     </p>
                  )}
               </div>

               {/* Телефон */}
               <div>
                  <Input
                     placeholder="Телефон *"
                     {...form.register("phone")}
                     className={`h-11 ${form.formState.errors.phone ? "border-red-500" : ""}`}
                  />
                  {form.formState.errors.phone && (
                     <p className="text-xs text-red-500 mt-1">
                        {form.formState.errors.phone.message}
                     </p>
                  )}
               </div>

               {/* Согласие */}
               <div className="flex items-start space-x-2 text-xs leading-snug text-gray-600">
                  <input
                     type="checkbox"
                     {...form.register("consent")}
                     className="mt-[2px] accent-sky-500"
                  />
                  <span >
                     Нажимая кнопку «Жду звонка», я даю согласие на обработку моих
                     персональных данных в соответствии с Федеральным законом
                     №152-ФЗ «О персональных данных».
                  </span>
               </div>

               {form.formState.errors.consent && (
                  <p className="text-xs text-red-500">
                     {form.formState.errors.consent.message}
                  </p>
               )}

               {/* Tugma */}
               <Button
                  type="submit"
                  className="w-full bg-sky-500 hover:bg-sky-600 text-white h-11 text-base mt-2"
               >
                  Жду звонка
               </Button>
            </form>
         </DialogContent>
      </Dialog>
   );
}
