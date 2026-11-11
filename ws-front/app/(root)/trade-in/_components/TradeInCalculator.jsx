"use client"

import { useEffect, useState } from "react"
import { Info, Loader2, RefreshCw, CheckCircle2, ArrowLeft, Plus, Trash2, Smartphone } from "lucide-react"
import axios from "axios"

const formatMemory = (mem) => {
    if (!mem) return "";
    const str = String(mem).trim();
    if (str.toLowerCase().includes("гб") || str.toLowerCase().includes("тб")) return str;
    if (str === "1024") return "1 ТБ";
    return `${str} ГБ`;
};

const TradeInCalculator = () => {
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [submitted, setSubmitted] = useState(false)

    const [data, setData] = useState([])
    const [error, setError] = useState(null)

    const [devices, setDevices] = useState([])

    const [selected, setSelected] = useState({
        category: null,
        brand: null,
        model: null,
        memory: null,
        price: null
    })

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        tgUsername: ""
    })

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        try {
            const res = await axios.get("/api/trade-in/data")
            setData(res.data)
        } catch (err) {
            console.error(err)
            setError("Не удалось загрузить данные")
        } finally {
            setLoading(false)
        }
    }

    const reset = () => {
        setSelected({ category: null, brand: null, model: null, memory: null, price: null })
        setDevices([])
        setStep(1)
        setSubmitted(false)
        setFormData({ name: "", phone: "", tgUsername: "" })
    }

    const handleBack = () => {
        if (step === 2) {
            setSelected({ ...selected, category: null })
            setStep(1)
        } else if (step === 3) {
            setSelected({ ...selected, brand: null })
            setStep(2)
        } else if (step === 4) {
            setSelected({ ...selected, model: null })
            setStep(3)
        } else if (step === 5) {
            if (!selected.category) {
                setStep(1)
            } else {
                setSelected({ ...selected, memory: null, price: null })
                setStep(4)
            }
        }
    }

    const handleClick = (item) => {
        if (step === 1) {
            setSelected({ ...selected, category: item })
            setStep(2)
        }
        if (step === 2) {
            setSelected({ ...selected, brand: item })
            setStep(3)
        }
        if (step === 3) {
            setSelected({ ...selected, model: item })
            setStep(4)
        }
        if (step === 4) {
            const memoryId = item.id;
            const price = selected.model.prices[memoryId];
            setSelected({ ...selected, memory: memoryId, price })
            setStep(5)
        }
    }

    const handleAddAnother = () => {
        if (selected.memory) {
            setDevices([...devices, selected])
            setSelected({ category: null, brand: null, model: null, memory: null, price: null })
            setStep(1)
        }
    }

    const removeDevice = (indexToRemove) => {
        setDevices(devices.filter((_, i) => i !== indexToRemove))
        if (devices.length === 1 && !selected.memory) {
            setStep(1)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            const allDevices = selected.memory ? [...devices, selected] : devices;

            const payloadDevices = allDevices.map(d => ({
                category: d.category.title,
                brand: d.brand.title,
                model: d.model.title,
                memory: formatMemory(d.memory),
                price: d.price
            }))

            await axios.post("/api/trade-in/submit", {
                devices: payloadDevices,
                name: formData.name,
                phone: formData.phone,
                tgUsername: formData.tgUsername
            })
            setSubmitted(true)
        } catch (err) {
            console.error(err)
            alert("Произошла ошибка при отправке заявки")
        } finally {
            setSubmitting(false)
        }
    }

    const handlePhoneChange = (e) => {
        const val = e.target.value;
        const input = val.replace(/\D/g, '');
        let formatted = '';

        if (!input) {
            setFormData({ ...formData, phone: '' });
            return;
        }

        if (['7', '8', '9'].indexOf(input[0]) > -1) {
            let num = input;
            if (num[0] === '7' || num[0] === '8') num = num.substring(1);

            formatted = '+7';
            if (num.length > 0) formatted += ' (' + num.substring(0, 3);
            if (num.length >= 4) formatted += ') ' + num.substring(3, 6);
            if (num.length >= 7) formatted += '-' + num.substring(6, 8);
            if (num.length >= 9) formatted += '-' + num.substring(8, 10);
        } else {
            formatted = '+' + input.substring(0, 15);
        }

        setFormData({ ...formData, phone: formatted });
    }

    const card = "p-4 rounded-2xl border text-center transition-all duration-300 bg-white border-[#ECECEC] hover:shadow-md"
    const selectedStyle = "border-[#26486C] bg-[#26486C]/10 scale-[1.03]"

    const getStepData = () => {
        if (step === 1) return data
        if (step === 2) return selected.category?.brands || []
        if (step === 3) return selected.brand?.models || []
        if (step === 4) return Object.keys(selected.model?.prices || {}).map(m => ({ id: m, title: formatMemory(m) }))
        return []
    }

    const allDevices = selected.memory ? [...devices, selected] : devices;
    const totalPrice = allDevices.reduce((sum, d) => sum + (d.price || 0), 0);
    const allPricesKnown = allDevices.every(d => d.price !== null && d.price !== undefined);

    if (error) {
        return <div className="text-red-500 p-5 text-center">{error}</div>
    }

    return (
        <section
            id="calculator"
            className="scroll-mt-[180px] mt-10 p-5 sm:p-6 rounded-[25px] border relative bg-[#f8f9fa] border-[#ECECEC]"
        >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                <h2 className="text-[22px] sm:text-[26px] font-medium">
                    Трейд-ин Выкуп
                </h2>
                {devices.length > 0 && step < 5 && (
                    <button
                        onClick={() => setStep(5)}
                        className="px-4 py-2 rounded-xl bg-[#26486C] text-white text-sm font-medium hover:bg-[#1a334d] transition-colors"
                    >
                        Устройств в заявке: {devices.length} → Оформить
                    </button>
                )}
            </div>

            {/* SELECTED BAR */}
            {(selected.category || selected.brand || selected.model || selected.memory) && step < 5 && (
                <div className="flex flex-wrap gap-2 p-3 rounded-xl mb-6 border items-center bg-white border-[#ECECEC]">
                    <span className="text-[#71829A] text-sm">Вы выбрали:</span>

                    {[selected.category, selected.brand, selected.model, { title: formatMemory(selected.memory) }]
                        .filter(item => item && item.title)
                        .map((item, i) => (
                            <span key={i} className="text-sm font-medium">
                                {item.title}
                            </span>
                        ))}

                    <div className="ml-auto flex items-center gap-3">
                        <button
                            onClick={handleBack}
                            className="text-[#71829A] hover:text-[#26486C] transition-colors text-sm flex gap-1 items-center"
                        >
                            <ArrowLeft size={14} /> Назад
                        </button>
                        <button
                            onClick={reset}
                            className="text-[#71829A] hover:text-[#26486C] transition-colors text-sm flex gap-1 items-center"
                        >
                            <RefreshCw size={14} /> Сбросить
                        </button>
                    </div>
                </div>
            )}

            {/* GRID */}
            {loading ? (
                <div className="flex justify-center py-10">
                    <Loader2 className="animate-spin text-[#26486C]" />
                </div>
            ) : step < 5 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                    {getStepData().map((item) => {
                        const isSelected =
                            selected.category?.id === item.id ||
                            selected.brand?.id === item.id ||
                            selected.model?.id === item.id ||
                            selected.memory === item.id

                        return (
                            <button
                                key={item.id}
                                onClick={() => handleClick(item)}
                                className={`${card} ${isSelected ? selectedStyle : ""}`}
                            >
                                <span className="text-sm sm:text-base font-medium">
                                    {item.title}
                                </span>
                            </button>
                        )
                    })}
                </div>
            ) : (
                /* RESULT BLOCK */
                <div className="mt-6 p-6 rounded-2xl border text-center relative overflow-hidden bg-white border-[#26486C]/20 shadow-sm">
                    {submitted ? (
                        <div className="py-10 flex flex-col items-center gap-4">
                            <CheckCircle2 size={64} className="text-[#26486C]" />
                            <h3 className="text-2xl font-semibold">Заявка отправлена!</h3>
                            <p className="text-[#71829A]">Наш менеджер свяжется с вами в ближайшее время.</p>
                            <button
                                onClick={reset}
                                className="mt-4 px-6 py-3 rounded-xl border border-[#26486C] text-[#26486C] hover:bg-[#26486C] hover:text-white transition-colors"
                            >
                                Оценить новое устройство
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                            <div className="flex flex-col h-full text-left">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-[#71829A] text-sm">Ваши устройства</p>
                                    <button
                                        onClick={handleAddAnother}
                                        className="text-[#26486C] text-sm font-medium flex items-center gap-1 hover:underline"
                                    >
                                        <Plus size={16} /> Добавить еще
                                    </button>
                                </div>

                                <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-[#26486C]/20">
                                    {devices.map((dev, i) => (
                                        <div key={i} className="p-4 rounded-xl border flex items-center justify-between gap-4 bg-[#f8f9fa] border-[#ECECEC]">
                                            <div>
                                                <p className="font-medium">{dev.model?.title}</p>
                                                <p className="text-sm text-[#71829A]">{dev.category?.title} • {formatMemory(dev.memory)}</p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="font-semibold whitespace-nowrap">{dev.price ? `${dev.price.toLocaleString()} ₽` : 'По запросу'}</span>
                                                <button onClick={() => removeDevice(i)} className="text-red-400 hover:text-red-600 transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {selected.memory && (
                                        <div className="p-4 rounded-xl border flex items-center justify-between gap-4 bg-[#f8f9fa] border-[#26486C]/30">
                                            <div>
                                                <p className="font-medium">{selected.model?.title}</p>
                                                <p className="text-sm text-[#71829A]">{selected.category?.title} • {formatMemory(selected.memory)}</p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="font-semibold whitespace-nowrap text-[#26486C]">{selected.price ? `${selected.price.toLocaleString()} ₽` : 'По запросу'}</span>
                                                <button onClick={() => {
                                                    setSelected({ category: null, brand: null, model: null, memory: null, price: null })
                                                    if (devices.length === 0) setStep(1)
                                                }} className="text-red-400 hover:text-red-600 transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-auto">
                                    <p className="text-[#71829A] text-sm mb-1">Общая максимальная стоимость</p>
                                    <p className="text-4xl sm:text-5xl font-bold text-[#26486C]">
                                        {allPricesKnown && totalPrice > 0 ? `${totalPrice.toLocaleString()} ₽` : "Цена по запросу"}
                                    </p>
                                </div>

                                <div className="mt-6 pt-6">
                                    <div className="px-4 py-3 rounded-xl flex items-start gap-2 text-sm text-left bg-[#f8f9fa] border border-[#ECECEC] text-[#71829A]">
                                        <Info size={20} className="mt-[2px] opacity-70 shrink-0 text-[#26486C]" />
                                        <p className="leading-[140%] text-xs">
                                            Цена указана максимальная. Точную стоимость менеджер назовёт после проверки устройств в магазине.
                                        </p>
                                    </div>
                                    <button
                                        onClick={handleBack}
                                        className="mt-4 text-[#71829A] hover:text-[#26486C] transition-colors text-sm flex gap-1 items-center w-fit"
                                    >
                                        <ArrowLeft size={14} /> Назад к выбору
                                    </button>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="text-left flex flex-col h-full bg-[#f8f9fa] p-6 rounded-2xl border border-[#ECECEC]">
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium mb-2">Оформить заявку</h3>
                                    <div>
                                        <label className="text-sm text-[#71829A] mb-1 block">Ваше имя</label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full px-4 py-3 rounded-xl outline-none border transition-colors bg-white border-[#ECECEC] focus:border-[#26486C]"
                                            placeholder="Иван Иванов"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm text-[#71829A] mb-1 block">Телефон</label>
                                        <input
                                            required
                                            type="tel"
                                            value={formData.phone}
                                            onChange={handlePhoneChange}
                                            maxLength={18}
                                            className="w-full px-4 py-3 rounded-xl outline-none border transition-colors bg-white border-[#ECECEC] focus:border-[#26486C]"
                                            placeholder="+7 (999) 000-00-00"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm text-[#71829A] mb-1 block">Telegram (необязательно)</label>
                                        <input
                                            type="text"
                                            value={formData.tgUsername}
                                            onChange={e => setFormData({ ...formData, tgUsername: e.target.value })}
                                            className="w-full px-4 py-3 rounded-xl outline-none border transition-colors bg-white border-[#ECECEC] focus:border-[#26486C]"
                                            placeholder="@username или номер"
                                        />
                                    </div>
                                </div>
                                <div className="mt-auto pt-6">
                                    <button
                                        disabled={submitting || allDevices.length === 0}
                                        type="submit"
                                        className="w-full px-6 py-3 rounded-xl bg-[#26486C] text-white font-medium hover:bg-[#1a334d] disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
                                    >
                                        {submitting ? <Loader2 className="animate-spin mx-auto" /> : "Отправить заявку"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </section>
    )
}

export default TradeInCalculator
