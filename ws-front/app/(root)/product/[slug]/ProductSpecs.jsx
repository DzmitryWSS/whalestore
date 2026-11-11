"use client"
const ProductSpecs = ({ item }) => {
  const specs = [
    {
      title: "Общие характеристики",
      items: [
        { name: "Тип", value: item?.type || "" },
        { name: "Класс", value: item?.class || "" },
        { name: "Линейка", value: item?.line || "" },
        { name: "Серия", value: item?.series || "" },
        { name: "Модель", value: item?.model?.name || "" },
      ],
    },
    {
      title: "Система",
      items: [
        { name: "Операционная система", value: item?.system || "" },
        { name: "Версия операционной системы", value: item?.version || "" },
      ],
    },
    {
      title: "Экран",
      items: [
        { name: "Диагональ", value: item?.diagonal || "" },
        { name: "Размеры смартфона", value: item?.size || "" },
        { name: "Тип экрана", value: item?.screenType || "" },
        { name: "Разрешение", value: item?.resolution || "" },
        { name: "Частота обновления экрана", value: item?.refreshRate || "" },
        { name: "Плотность пикселей", value: item?.density || "" },
        { name: "Максимальная яркость экрана", value: item?.brightness || "" },
        { name: "Стекло", value: item?.glass || "" },
        { name: "Always On Display", value: item?.aod || "" },
      ],
    },
  ]

  return (
    <div className="w-full flex flex-col gap-2.5 xl:gap-[15px]">
      {specs.map((section) => (
        <div key={section.title}>
          {/* Jadval */}
          <div className="space-y-3">
            {section.items.map((item, index) => item?.value && (
              <div
                key={item.name}
                className={"flex text-[13px] flex-col xl:text-[16px]"
                  }
              >
                <p className="text-[#141615] font-semibold text-[16px] xl:text-[20px]">{item.name}</p>
                <p className="text-[#71829A] text-[13px] xl:text-[14px]">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default ProductSpecs
