// app/rassrochka-i-kredit/page.jsx

import React from "react";
import Link from "next/link";
import {
    ChevronRight,
    Percent,
    Building2,
    FileText,
    Clock,
    CheckCircle,
    AlertCircle,
    CreditCard,
} from "lucide-react";
import Help from "../_components/help";
import { withSeo } from "@/lib/seo";

// without its own <head> the page inherited the home page's title, description and canonical
export const metadata = withSeo({
    title: "Рассрочка и кредит на технику в Санкт-Петербурге | Whale Store",
    description: "Рассрочка Халва 0-0-36 без первого взноса, Яндекс Сплит и Долями на смартфоны, ноутбуки и другую технику в Whale Store. Санкт-Петербург, Бухарестская 94к1.",
}, "/rassrochka-i-kredit");

const RassrochkaPage = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm">
                <div className="w-full max-w-[1400px] mx-auto px-4 py-4">
                    <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
                        <Link
                            href="/"
                            className="text-xs md:text-sm text-[#71829A] hover:text-[#26486C] whitespace-nowrap"
                        >
                            Главная
                        </Link>
                        <ChevronRight size={14} className="text-[#71829A] flex-shrink-0" />
                        <span className="text-xs md:text-sm text-[#26486C] font-medium whitespace-nowrap">
                            Рассрочка и кредит
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="laptop:w-[1400px] w-[94%] mx-auto py-6">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                        Рассрочка и кредит
                    </h1>
                    <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                        Выгодная рассрочка с Whale store — мы сотрудничаем с самыми надежными
                        банками-партнерами и предоставляем лучшие условия на покупку любой
                        техники в нашем магазине.
                    </p>
                </div>

                {/* Main Card */}
                <div className="bg-white rounded-2xl xl:rounded-[30px] shadow-lg overflow-hidden mb-8">
                    {/* Intro Section */}
                    <section className="p-3 xl:p-5 md:p-6 border-b">
                        <div className="flex items-center mb-6">
                            <div className="bg-blue-50 p-2.5 rounded-lg mr-3">
                                <Building2 className="text-blue-600" size={22} />
                            </div>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                                Выгодная рассрочка с Whale store
                            </h2>
                        </div>

                        <div className="bg-gray-50 rounded-xl p-5">
                            <p className="text-gray-700 text-sm md:text-base leading-relaxed">
                                При оформлении вашей заявки мы отсылаем запросы сразу в{" "}
                                <span className="font-semibold">7 банков</span>, чтобы предложить
                                вам самый подходящий вариант и сделать покупку еще выгоднее!
                            </p>
                        </div>

                        {/* Highlight */}
                        <div className="mt-5 bg-green-50 border border-green-100 rounded-xl p-4">
                            <div className="flex items-start">
                                <Percent className="text-green-600 mr-3 mt-0.5 flex-shrink-0" size={18} />
                                <div>
                                    <h4 className="font-semibold text-gray-800 mb-1">
                                        Без переплат и лишних затрат
                                    </h4>
                                    <p className="text-gray-700 text-sm">
                                        Рассрочка <span className="font-semibold">0%</span> на любые
                                        покупки.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Steps Section */}
                    <section className="p-5 md:p-6 border-b">
                        <div className="flex items-center mb-6">
                            <div className="bg-purple-50 p-2.5 rounded-lg mr-3">
                                <FileText className="text-purple-600" size={22} />
                            </div>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                                Как оформить рассрочку
                            </h2>
                        </div>

                        <div className="bg-gray-50 rounded-xl p-5">
                            <div className="space-y-5">
                                <div className="flex items-start">
                                    <div className="bg-white p-2 rounded-lg shadow-xs mr-3 flex-shrink-0">
                                        <CheckCircle className="text-green-500" size={16} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-1">Шаг 1</h4>
                                        <p className="text-gray-700 text-sm">
                                            Оставляйте заявку на рассрочку онлайн или приезжайте в наш
                                            магазин, чтобы менеджер помог вам с оформлением.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start">
                                    <div className="bg-white p-2 rounded-lg shadow-xs mr-3 flex-shrink-0">
                                        <FileText className="text-blue-500" size={16} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-1">Шаг 2</h4>
                                        <p className="text-gray-700 text-sm">
                                            Подготовьте паспорт, заполните анкету и выберите срок
                                            платежей{" "}
                                            <span className="font-semibold">от 10 до 36 месяцев</span>.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start">
                                    <div className="bg-white p-2 rounded-lg shadow-xs mr-3 flex-shrink-0">
                                        <Clock className="text-blue-500" size={16} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-1">Шаг 3</h4>
                                        <p className="text-gray-700 text-sm">
                                            Подождите несколько минут пока банк примет решение —
                                            одобрение приходит на{" "}
                                            <span className="font-semibold">99% заявок</span>.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start">
                                    <div className="bg-white p-2 rounded-lg shadow-xs mr-3 flex-shrink-0">
                                        <CreditCard className="text-purple-500" size={16} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-800 mb-1">Шаг 4</h4>
                                        <p className="text-gray-700 text-sm">
                                            Забирайте товар в магазине или оформите доставку до двери
                                            и наслаждайтесь покупкой!
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Note */}
                        <div className="mt-5 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                            <div className="flex items-start">
                                <AlertCircle className="text-yellow-600 mr-3 mt-0.5 flex-shrink-0" size={18} />
                                <div>
                                    <h4 className="font-semibold text-gray-800 mb-1">
                                        Важно
                                    </h4>
                                    <p className="text-gray-700 text-sm">
                                        Условия, список банков и итоговое решение зависят от
                                        банка-партнёра и данных в анкете.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            <Help />
        </div>
    );
};

export default RassrochkaPage;
