"use client"
import React from "react"
import { motion } from "framer-motion"
import { Collage, Line } from "@/components/helpers"
import { useViewStore } from "@/components/store/useViewStore"

const ViewToggle = () => {
   const { active, setActive } = useViewStore()

   const items = [
      { id: "grid", icon: <Collage /> },
      { id: "list", icon: <Line /> },
   ]

   return (
      <div className="relative hidden xl:flex items-center bg-white-gray p-[6.41px] rounded-[16.03px]">
         <motion.div
            layout
            className="absolute top-[6.41px] left-[6.41px] bg-white rounded-[12.02px]"
            initial={false}
            animate={{
               x: active === "grid" ? 0 : 41.29 + 6.41,
               width: 48.09,
               height: 44.88,
            }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
         />
         {items.map((item) => (
            <button
               key={item.id}
               onClick={() => setActive(item.id)}
               className="relative z-10 w-[48.09px] h-[44.88px] flex items-center justify-center cursor-pointer"
            >
               {item.icon}
            </button>
         ))}
      </div>
   )
}

export default ViewToggle
