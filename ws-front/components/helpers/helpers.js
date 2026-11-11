export const styles = {
   active: "active:opacity-[0.65] transition-all duration-400 ease-linear cursor-pointer active:scale-[0.97]",
   hover: "relative cursor-pointer transition-all duration-300 ease-in-out after:content-[''] after:absolute after:left-0 after:bottom-[-0.5px] after:w-0 after:h-[1.5px] after:bg-[#106FFF] hover:text-[#106FFF] after:transition-all after:duration-300 hover:after:w-full",
};

export const dt = {
   dt: "transition-all duration-300 ease-linear"
}

export const topFunction = () => {
   document.body.scrollTop = 0;
   document.documentElement.scrollTop = 0;
};


export const toggleFunction = (
   setState,
   id
) => {
   setState((prev) =>
      prev.map((item) =>
         item.id === id ? { ...item, isActive: true } : { ...item, isActive: false }
      )
   );
};

export const toggleFunction2 = (
   setState,
   id
) => {
   setState((prev) =>
      prev.map((item) =>
         item.id === id ? { ...item, isActive: !item.isActive } : { ...item }
      )
   );
};

export const Collage = () => {
   return (
      <div>
         <svg width={17} height={18} viewBox="0 0 17 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="0.242188" y="0.786743" width="4.00735" height="4.00735" rx="0.801471" fill="#121212" />
            <rect x="6.38672" y="0.786743" width="4.00735" height="4.00735" rx="0.801471" fill="#121212" />
            <rect x="12.5312" y="0.786743" width="4.00735" height="4.00735" rx="0.801471" fill="#121212" />
            <rect x="0.242188" y="6.93127" width="4.00735" height="4.00735" rx="0.801471" fill="#121212" />
            <rect x="6.38672" y="6.93127" width="4.00735" height="4.00735" rx="0.801471" fill="#121212" />
            <rect x="12.5312" y="6.93127" width="4.00735" height="4.00735" rx="0.801471" fill="#121212" />
            <rect x="0.242188" y="13.0759" width="4.00735" height="4.00735" rx="0.801471" fill="#121212" />
            <rect x="6.38672" y="13.0759" width="4.00735" height="4.00735" rx="0.801471" fill="#121212" />
            <rect x="12.5312" y="13.0759" width="4.00735" height="4.00735" rx="0.801471" fill="#121212" />
         </svg>
      </div>
   )
}

export const Line = () => {
   return (
      <div>
         <svg width={17} height={12} viewBox="0 0 17 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5.45193 10.8069H15.7565M5.45193 5.99902H15.7565M5.45193 1.19116H15.7565M1.33209 10.8069V10.8088L1.33008 10.8088V10.8069H1.33209ZM1.33209 5.99902V6.00095L1.33008 6.0009V5.99902H1.33209ZM1.33209 1.19116V1.19309L1.33008 1.19304V1.19116H1.33209Z" stroke="#121212" strokeWidth="1.60294" strokeLinecap="round" strokeLinejoin="round" />
         </svg>
      </div>
   )
}
export const flattenProductsAll = (products) => {
   if (!products) return [];
   return products.flatMap(p => {
      if (!p.variants || p.variants.length === 0) {
         return [p];
      }

      const flattened = [];
      const totalCombinations = p.variants.reduce((acc, v) => acc + (v.simTypes?.length > 0 ? v.simTypes.length : 1), 0);
      const isSimpleProduct = totalCombinations === 1;

      p.variants.forEach(v => {
         // Agar simTypes mavjud bo'lsa, har bir simType uchun alohida kartochka
         if (v.simTypes && v.simTypes.length > 0) {
            v.simTypes.forEach(st => {
               flattened.push({
                  ...p,
                  isSimpleProduct,
                  slug: `${p.slug}?variant=${v.id}&sim=${st.simTypeId}`,
                  variants: [{
                     ...v,
                     simTypes: [st] // Faqat shu simType qoladi
                  }]
               });
            });
         } else {
            // Agar simType bo'lmasa, variantning o'zi uchun alohida kartochka
            flattened.push({
               ...p,
               isSimpleProduct,
               slug: `${p.slug}?variant=${v.id}`,
               variants: [v]
            });
         }
      });

      return flattened;
   });
};
