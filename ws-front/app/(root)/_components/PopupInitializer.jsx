"use client";

import { usePopap } from "@/components/store/use-popap";
import { useEffect } from "react";

export default function PopupInitializer() {
  const { setOpen, open } = usePopap();

  useEffect(() => {
    const popupShown = sessionStorage.getItem("popupShown");

    if (!popupShown) {
      const timer = setTimeout(() => {
        setOpen(true);
        sessionStorage.setItem("popupShown", "true");
      }, 30000);

      return () => clearTimeout(timer);
    }
  }, [setOpen]);

  return null;
}
