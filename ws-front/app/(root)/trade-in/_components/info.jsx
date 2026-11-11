import React from 'react'

const Info = () => {
    return (
        <div className='w-full flex flex-col gap-[15px] xl:gap-[30px]'>
            <h2 className='text-[20px] font-semibold text-[#141615] xl:text-[32px] laptop:text-[36px]'>Важно знать перед оценкой устройства</h2>

            <div className='w-full flex flex-col gap-2.5 xl:gap-6'>
                <div className='w-full p-2.5 py-[15px] px-6 bg-[#F5F5F5] rounded-[10px] xl:rounded-[15px] flex flex-col gap-2.5 xl:gap-[15px]'>
                    <p className='text-[16px] font-bold text-[#26486C] xl:text-[20px] leading-[100%]'>Какие устройства принимаем</p>
                    <span className='text-[13px] xl:text-[14px] text-[#71829A]'>
                        Apple — iPhone, iPad, Watch <br /> Samsung — Galaxy серии <br /> Xiaomi — смартфоны и аксессуары <br /> Другие бренды обсуждаются индивидуально. <br />
                        Принимаем устройства с люфтом, потёртостями, слабой батареей — главное, чтобы телефон включался. <br />
                        Не принимаем: полностью нерабочие, сильно утопленные или с заблокированными аккаунтами.
                    </span>
                </div>

                <div className='w-full grid xl:grid-cols-2 gap-2.5 xl:gap-6'>
                    <div className='w-full p-2.5 py-[15px] px-6 bg-[#F5F5F5] rounded-[10px] xl:rounded-[15px] flex flex-col gap-2.5 xl:gap-[15px]'>
                        <p className='text-[16px] font-bold text-[#26486C] xl:text-[20px] leading-[100%]'>Что влияет на цену</p>
                        <span className='text-[13px] xl:text-[14px] text-[#71829A]'>
                            <ul>
                                <li>— Текущее состояние устройства</li>
                                <li>— Ёмкость аккумулятора</li>
                                <li>— Наличие коробки и комплекта</li>
                                <li>— Версия памяти</li>
                                <li>— Год выпуска</li>
                            </ul> <br />
                            Мы используем открытые рыночные данные и честные чек-листы диагностики — поэтому цена всегда прозрачная.
                        </span>
                    </div>
                    <div className='w-full p-2.5 py-[15px] px-6 bg-[#F5F5F5] rounded-[10px] xl:rounded-[15px] flex flex-col gap-2.5 xl:gap-[15px]'>
                        <p className='text-[16px] font-bold text-[#26486C] xl:text-[20px] leading-[100%]'>Что нужно взять с собой</p>
                        <span className='text-[13px] xl:text-[14px] text-[#71829A]'>
                            <ul>
                                <li>— Само устройство</li>
                                <li>— Документы (если есть)</li>
                                <li>— Коробку / комплект (если есть)</li>
                                <li>— Пароль/код разблокировки*</li>
                            </ul> <br />
                            *Без кода доступа диагностика невозможна.
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Info