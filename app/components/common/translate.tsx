"use client";

import { useLanguage } from "../context/LanguageContext";

interface TranslateProps {
  en: string;
  th: string;
  enClassName?: string; // class สำหรับภาษาอังกฤษ
  thClassName?: string; // class สำหรับภาษาไทย
  raw?: boolean;
}

export default function Translate({ en, th, enClassName, thClassName, raw = false }: TranslateProps) {
  const { lang } = useLanguage();

  const text = lang === "th" ? th : en;

  if (raw) {
    return text;
  }

  return (
    <span className={lang === "th" ? thClassName : enClassName}>
      {text}
    </span>
  );
}