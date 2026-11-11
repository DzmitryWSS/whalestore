import React from 'react'
import { AdressBtn, AvitoBtn, EmailBtn, PhoneBtn, TgBtn, VkBtn } from '../_components/btn'

const Contact = () => {
    return (
        <div className="w-[94%] laptop:w-[1296px] mx-auto space-y-4 xl:space-y-6">

            <div className='w-full flex items-center xl:flex-row flex-col gap-[15px] xl:gap-6 overflow-hidden'>
                <div className='w-full flex flex-col gap-2.5 xl:gap-6 xl:max-w-[348px]'>
                    <div className='border rounded-[10px] xl:rounded-[15px] border-[#F5F5F5]'>
                        <PhoneBtn />
                    </div>
                    <div className='border rounded-[10px] xl:rounded-[15px] border-[#F5F5F5]'>
                        <EmailBtn />
                    </div>
                    <div className='border rounded-[10px] xl:rounded-[15px] border-[#F5F5F5]'>
                        <AdressBtn />
                    </div>
                    <div className='w-full grid grid-cols-3 md:flex items-center gap-2.5'>
                        <div className='border rounded-[10px] xl:rounded-[15px] border-[#F5F5F5]'>
                            <TgBtn />
                        </div>
                        <div className='border rounded-[10px] xl:rounded-[15px] border-[#F5F5F5]'>
                            <VkBtn />
                        </div>
                        <div className='border rounded-[10px] xl:rounded-[15px] border-[#F5F5F5]'>
                            <AvitoBtn />
                        </div>
                    </div>
                </div>

                <div className='w-full h-[335px] relative'>
                    <div style={{
                        position: 'relative', overflow: 'hidden', borderRadius: 20
                    }}>
                        <a href="https://yandex.ru/maps/2/saint-petersburg/?utm_medium=mapframe&utm_source=maps" style={{ color: '#eee', fontSize: 12, position: 'absolute', top: 0, }}>Санкт‑Петербург</a><a href="https://yandex.ru/maps/2/saint-petersburg/house/bukharestskaya_ulitsa_94k1/Z0kYdQ5hTUEEQFtjfXR3cH1lbQ==/inside/?ll=30.391443%2C59.861169&tab=inside&utm_medium=mapframe&utm_source=maps&z=16" style={{ color: '#eee', fontSize: 12, position: 'absolute', top: 14 }}>Бухарестская улица, 94к1 на карте Санкт‑Петербурга, ближайшее метро Проспект Славы — Яндекс&nbsp;Карты</a><iframe src="https://yandex.ru/map-widget/v1/?ll=30.391443%2C59.861169&mode=whatshere&tab=inside&whatshere%5Bpoint%5D=30.391443%2C59.861169&whatshere%5Bzoom%5D=17&z=16" width={"100%"} height={335} frameBorder={1} allowFullScreen={true} style={{ position: 'relative' }} />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Contact