"use client";
import { flattenProductsAll } from "@/components/helpers/helpers";
import ProductCart from "@/components/shared/product-cart";
import SpecialOrderStrip from "@/components/shared/special-order-strip";

const normalize = (s = "") => s.replace(/\s+/g, " ").trim();

const variantPriority = {
  // iPhone
  "": 0,
  "Plus": 1,
  "Pro": 2,
  "Pro Max": 3,
  "Air": 4,

  // Samsung
  "FE": 1,
  "Edge": 2,
  "+": 3,
  "Ultra": 4,
};

const familyPriority = {
  // Samsung
  "S": 3,
  "Z Fold": 2,
  "Z Flip": 1,

  // iPhone
  "iPhone": 10,
};

const parseModel = (rawName) => {
  const name = normalize(rawName);

  // iPhone: iPhone 17 Pro Max / iPhone 16 / iPhone Air ...
  let m = name.match(/iPhone\s*(\d+)?\s*(Pro Max|Pro|Plus|Air)?/i);
  if (m) {
    return { family: "iPhone", gen: m[1] ? Number(m[1]) : 0, variant: normalize(m[2] || "") };
  }

  // Samsung S: Galaxy S25 Ultra / S25 FE / S25 +
  m = name.match(/Galaxy\s*S\s*(\d+)\s*(Ultra|FE|Edge|\+)?/i);
  if (m) {
    return { family: "S", gen: Number(m[1]), variant: normalize(m[2] || "") };
  }

  // Z Fold
  m = name.match(/Galaxy\s*Z\s*Fold\s*(\d+)\s*(FE)?/i);
  if (m) {
    return { family: "Z Fold", gen: Number(m[1]), variant: normalize(m[2] || "") };
  }

  // Z Flip
  m = name.match(/Galaxy\s*Z\s*Flip\s*(\d+)\s*(FE)?/i);
  if (m) {
    return { family: "Z Flip", gen: Number(m[1]), variant: normalize(m[2] || "") };
  }

  return { family: "Other", gen: -1, variant: "" };
};

const parseMemory = (rawName) => {
  const name = typeof rawName === 'string' ? rawName.toLowerCase() : "";
  let m = name.match(/(\d+)\s*(тб|tb)/);
  if (m) return Number(m[1]) * 1024;
  
  m = name.match(/(\d+)\s*(гб|gb)/);
  if (m) return Number(m[1]);
  
  return 0;
};

const MIN_VALID_PRICE = 500;
const CATEGORY_WITH_MIN_LIMIT = [1, 2];

const getMinPrice = (item) => {
    const variants = item?.variants ?? [];
    if (!variants.length) return 0;

    const useMinLimit = CATEGORY_WITH_MIN_LIMIT.includes(item.categoryId);

    const prices = variants.flatMap((variant) => {
        if (!variant?.isAvailable) return [];

        if (variant.simTypes?.length) {
            const simPrices = variant.simTypes
                .map((s) => Number(s.price))
                .filter((p) => (useMinLimit ? p >= MIN_VALID_PRICE : p > 0));

            if (simPrices.length) return simPrices;
        }

        const basePrice = Number(variant.price);
        if (useMinLimit) {
            return basePrice >= MIN_VALID_PRICE ? [basePrice] : [];
        } else {
            return basePrice > 0 ? [basePrice] : [];
        }
    });

    return prices.length ? Math.min(...prices) : 0;
};


const sortModels = (a, b) => {
  const minPriceA = getMinPrice(a);
  const minPriceB = getMinPrice(b);
  const isAvailableA = minPriceA > 0;
  const isAvailableB = minPriceB > 0;

  // 0) Availability first
  if (isAvailableA && !isAvailableB) return -1;
  if (!isAvailableA && isAvailableB) return 1;

  const A = parseModel(a?.name || a?.model?.name || a?.modelName || a?.title);
  const B = parseModel(b?.name || b?.model?.name || b?.modelName || b?.title);

  // 1) avval family priority (iPhone birinchi)
  const fa = familyPriority[A.family] ?? 0;
  const fb = familyPriority[B.family] ?? 0;
  if (fa !== fb) return fb - fa;

  // 2) keyin yangi avlod tepada
  if (A.gen !== B.gen) return B.gen - A.gen;

  // 3) variant priority (Pro Max / Ultra tepada)
  const va = variantPriority[A.variant] ?? 0;
  const vb = variantPriority[B.variant] ?? 0;
  if (va !== vb) return vb - va;

  // 4) memory size (katta xotira birinchi)
  const memA_str = a.variants?.[0]?.memory?.name || "";
  const memB_str = b.variants?.[0]?.memory?.name || "";
  const memA = parseMemory(memA_str);
  const memB = parseMemory(memB_str);
  if (memA !== memB) return memB - memA;

  // 5) color alphabet
  const colorA = a.variants?.[0]?.color?.name || "";
  const colorB = b.variants?.[0]?.color?.name || "";
  const colorCmp = colorA.localeCompare(colorB, "ru", { sensitivity: "base" });
  if (colorCmp !== 0) return colorCmp;

  // 6) oxiri alphabet (title bo'yicha)
  const nameA = a?.name || a?.model?.name || a?.modelName || a?.title || "";
  const nameB = b?.name || b?.model?.name || b?.modelName || b?.title || "";
  return normalize(nameA).localeCompare(
    normalize(nameB),
    "ru",
    { sensitivity: "base" }
  );
};

const PList = ({ data }) => {
  const items = flattenProductsAll([...(data?.data ?? [])]).sort((a, b) =>
    sortModels(a, b)
  );

  return (
    <div className="w-full flex flex-col gap-5">
      <div className="w-full grid grid-cols-2 lg:grid-cols-3 gap-2.5 xl:gap-6 product-swiper">
        {items.map((c, index) => (
          <ProductCart item={c} key={index + 1} />
        ))}

        {items.length === 0 && (
          <p className="text-[22px] text-center">Ничего не найдено</p>
        )}
      </div>

      <SpecialOrderStrip />
    </div>
  );
};

export default PList;
