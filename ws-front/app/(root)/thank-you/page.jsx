"use client";

import { CheckCircle2, FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { styles } from "@/components/helpers/helpers";
import { useEffect, Suspense } from "react";
import { reachMetrikaGoal } from "@/components/helpers/metrika"

function ThankYouContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get("type");

  const isOrder = type === "order";

  useEffect(() => {
    reachMetrikaGoal(isOrder ? "thank_you_order" : "thank_you_request");
  }, [isOrder]);

  const title = isOrder ? "Спасибо за заказ!" : "Заявка отправлена!";
  const description = isOrder 
    ? "Ваш заказ успешно оформлен. В ближайшее время наш менеджер свяжется с вами для подтверждения деталей." 
    : "Ваша заявка успешно принята. Мы свяжемся с вами в ближайшее время.";
  
  const Icon = isOrder ? CheckCircle2 : FileCheck2;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] py-12 px-4 space-y-6 text-center">
      <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-2">
        <Icon className="w-14 h-14" />
      </div>
      <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
      <p className="text-gray-500 max-w-md text-lg mt-2">
        {description}
      </p>
      <Button 
        onClick={() => router.push("/")}
        className={`w-full max-w-xs bg-[#71829A] hover:bg-[#26486C] text-white h-12 text-lg mt-8 ${styles.active}`}
      >
        Вернуться на главную
      </Button>
    </div>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center">Загрузка...</div>}>
      <ThankYouContent />
    </Suspense>
  );
}
