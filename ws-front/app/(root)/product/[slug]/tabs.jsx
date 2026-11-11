import { styles } from '@/components/helpers/helpers'
import React from 'react'
import ProductSpecs from './ProductSpecs'

const Tabs = ({ item, activeTab, setActiveTab, tabs, selectedVariant }) => {
    return (
        <div className='w-full grid xl:grid-cols-2 gap-2.5 xl:gap-6'>
            {/* Tabs */}
            <div className="flex flex-col p-2.5 xl:p-6 border rounded-[15px] border-[#F5F5F5] bg-white">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`text-[13px] xl:text-[16px] h-[54px] xl:h-[60px] ${styles.active} sm:text-[16px] transition-colors duration-200 ${activeTab === tab
                            ? "text-[#141615] font-medium bg-[#F5F5F5] rounded-[10px] text-start px-[15px]"
                            : "text-[#71829A] hover:text-[#0E131A] bg-white rounded-[10px] text-start px-[15px]"
                            }`}
                    >
                        {tab}

                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="text-[13px] sm:text-[15px] leading-[150%]">
                {activeTab === "Описание" && (
                    <div className='border rounded-[15px] border-[#F5F5F5] bg-white p-2.5 xl:p-6 space-y-2.5 xl:space-y-[15px]'>
                        <p className='text-[16px] xl:text-[20px] text-[#141615] font-semibold'>Описание</p>
                        <p className="font-medium text-[#0E131A]">
                            {selectedVariant?.description && (
                                <>
                                {selectedVariant.description}
                                <br />
                                </>
                            )}
                            {item?.description}
                        </p>
                    </div>
                )}
                {activeTab === "Доставка" && (
                    <div className='border rounded-[15px] border-[#F5F5F5] bg-white p-2.5 xl:p-6 space-y-2.5 xl:space-y-[15px]'>
                        <p className='text-[16px] xl:text-[20px] text-[#141615] font-semibold'>Условия и сроки доставки</p>
                        <ul class="space-y-2 text-[13px] xl:text-[14px] leading-[140%] text-[#71829A]">
                            <li>— Доставка по городу: от 1 до 3 часов</li>
                            <li>— Доставка по России: 1–7 дней (зависит от региона и ТК)</li>
                            <li>— Проверка устройства обязательна при получении</li>
                            <li>— Все товары проходят предпродажную диагностику</li>
                        </ul>

                    </div>
                )}
                {activeTab === "Оплата" && (
                    <div className='border rounded-[15px] border-[#F5F5F5] bg-white p-2.5 xl:p-6 space-y-2.5 xl:space-y-[15px]'>
                        {/* <p className='text-[16px] xl:text-[20px] text-[#141615] font-semibold'>Способы оплаты</p> */}

                        <div className='space-y-4 xl:space-y-6'>
                            {/* 1. Оплата при получении */}
                            <div>
                                <h3 className='text-[14px] xl:text-[16px] font-semibold text-[#141615] mb-1.5'>1. Оплата при получении</h3>
                                <ul className='space-y-1 text-[13px] xl:text-[14px] leading-[140%] text-[#71829A]'>
                                    <li>— Курьеру наличными</li>
                                    <li>— Оплата картой через терминал (если доступно)</li>
                                    <li>— Проверка устройства перед оплатой</li>
                                </ul>
                            </div>

                            {/* 2. Онлайн-оплата */}
                            <div>
                                <h3 className='text-[14px] xl:text-[16px] font-semibold text-[#141615] mb-1.5'>2. Онлайн-оплата</h3>
                                <ul className='space-y-1 text-[13px] xl:text-[14px] leading-[140%] text-[#71829A]'>
                                    <li>— Банковские карты</li>
                                    <li>— Быстрые платежи (SBP)</li>
                                    <li>— Электронные кошельки</li>
                                </ul>
                            </div>

                            {/* 3. Безналичная оплата для юрлиц */}
                            <div>
                                <h3 className='text-[14px] xl:text-[16px] font-semibold text-[#141615] mb-1.5'>3. Безналичная оплата для юрлиц</h3>
                                <ul className='space-y-1 text-[13px] xl:text-[14px] leading-[140%] text-[#71829A]'>
                                    <li>— Работаем с организациями</li>
                                    <li>— Закрывающие документы по запросу</li>
                                </ul>
                            </div>

                            {/* 4. Рассрочка / частичная оплата */}
                            <div>
                                <h3 className='text-[14px] xl:text-[16px] font-semibold text-[#141615] mb-1.5'>4. Рассрочка / частичная оплата</h3>
                                <ul className='space-y-1 text-[13px] xl:text-[14px] leading-[140%] text-[#71829A]'>
                                    <li>— Через партнёрские сервисы банков (если актуально)</li>
                                    <li>— Возможен резерв товара по предоплате</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
                {activeTab === "Технические характеристики" && (
                    <div className='border rounded-[15px] border-[#F5F5F5] bg-white p-2.5 xl:p-6 space-y-2.5 xl:space-y-[15px]'>
                        {/* <p className='text-[16px] xl:text-[20px] text-[#141615] font-semibold'>Способы оплаты</p> */}

                        <ProductSpecs item={item} />
                    </div>
                )}
            </div>
        </div>
    )
}

export default Tabs