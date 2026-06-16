// app/context/LanguageContext.tsx
"use client";

import { createContext, useContext, useState, ReactNode } from "react";

// 1. สร้าง Context
const LanguageContext = createContext<any>(null);

// 2. สร้างตัว Provider (ตัวกระจายสัญญาณ)
export function LanguageProvider({ children }: { children: ReactNode }) {
  // ตั้งค่าเริ่มต้นเป็นภาษาอังกฤษ
  const [lang, setLang] = useState("th");

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

// 3. สร้าง Hook พิเศษไว้ให้หน้าอื่นๆ เรียกใช้ง่ายๆ
export function useLanguage() {
  return useContext(LanguageContext);
}