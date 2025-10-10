import { useEffect, useState } from "react";

export function useIsMobile(breakpoint = 1024) {
  // Deteksi awal langsung menggunakan window.innerWidth (kalau sudah tersedia)
  const getInitialValue = () => {
    if (typeof window === "undefined") return false; // SSR safety
    return window.innerWidth < breakpoint;
  };

  const [isMobile, setIsMobile] = useState(getInitialValue);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [breakpoint]);

  return isMobile;
}
