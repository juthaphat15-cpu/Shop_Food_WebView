"use client";

import React, {
  useState,
  useEffect,
  useRef
} from "react";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Get } from "../api/https";
import { useLanguage } from "./context/LanguageContext";
import Translate from "./common/translate";

interface NavbarProps {
  title: React.ReactNode;
  showBackButton?: boolean;
  isLoading?: boolean;
  backPath?: string;
}

export const Navbar = ({
  title = "เมนูอาหาร",
  showBackButton = true,
  isLoading = false,
  backPath
}: NavbarProps) => {

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(true);
  // table_id จาก sessionStorage
  const [tableId, setTableId] = useState("");
  // ชื่อโต๊ะ
  const [tableName, setTableName] = useState<{
    name_th: string;
    name_en: string;
  } | null>(null);

  const lastScrollY = useRef(0);
  const scrollTimeout = useRef<NodeJS.Timeout | null>(null);

  // โหลด table_id
  useEffect(() => {
    const id =
      sessionStorage.getItem("table_id");
    if (id) {
      setTableId(id);
    }
  }, []);

  // ดึงข้อมูลโต๊ะจาก database
  useEffect(() => {
    if (!tableId) return;
    const GetDataTable = async () => {
      try {
        const data = await Get(`${supabaseUrl}/rest/v1/table?id=eq.${tableId}`);
        if (data && data.length > 0) {
          // เช็ก id ตรงกัน
          const table = data.find(
            (item: any) =>
              item.id.toString() === tableId);
          if (table) {
            setTableName({
              name_th: table.name_th,
              name_en: table.name_en
            });
          }
        }
      } catch (error) {
        console.error(
          "โหลดข้อมูลโต๊ะไม่สำเร็จ",
          error
        );
      }
    };

    GetDataTable();

  }, [tableId, supabaseUrl]);

  // scroll navbar
  useEffect(() => {

    const handleScroll = () => {

      const currentScrollY =
        window.scrollY;

      if (scrollTimeout.current) {
        clearTimeout(
          scrollTimeout.current
        );
      }

      if (
        currentScrollY < lastScrollY.current && currentScrollY > 50
      ) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      lastScrollY.current = currentScrollY;
      scrollTimeout.current =
        setTimeout(() => {
          setIsVisible(true);
        }, 500);

    };

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );

      if (scrollTimeout.current) {
        clearTimeout(
          scrollTimeout.current
        );
      }
    };

  }, []);

  // ปุ่มย้อนกลับ
  const handleBack = () => {
    if (backPath) {
      router.push(backPath);
    } else {
      router.back();
    }

  };

  const { lang, setLang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const languages = [
    { code: "th", label: "TH", name: "ไทย", flagUrl: "https://flagcdn.com/w40/th.png" },
    { code: "en", label: "EN", name: "EN", flagUrl: "https://flagcdn.com/w40/us.png" },
  ];
  const currentLang = languages.find((l) => l.code === lang) || languages[0];

  return (
    <nav className={`bg-white h-14 flex items-center justify-between pl-4 pr-2 sticky top-0 z-50 shadow-sm transition-transform duration-300 ease-in-out
        ${isVisible
        ? "translate-y-0"
        : "-translate-y-full"
      }
      `}
    >
      {/* ปุ่มย้อนกลับ */}
      <div className="flex items-center min-w-[40px]">
        {showBackButton && (
          <button
            onClick={handleBack}
            className="
              p-1 hover:bg-gray-100 rounded-full transition-colors active:scale-90"
          >
            <ChevronLeft
              size={28}
              className="text-gray-700"
            />
          </button>
        )}
      </div>

      {/* Title */}
      <div className="absolute left-1/2 -translate-x-1/2 flex justify-center items-center">
        {isLoading ? (
          <div className="w-24 h-6 bg-gray-200 rounded-md animate-pulse" />
        ) : (
          <h1 className="text-lg font-bold text-gray-800 whitespace-nowrap">
            {tableName ? (
              <span className="text-orange-500">
                {tableName && (
                  <Translate
                    en={tableName.name_en}
                    th={tableName.name_th}
                  />
                )}
              </span>
            ) : (
              title
            )}
          </h1>
        )}
      </div>

      {/* แปลภาษา */}
      {isLoading ? (
        <div className="w-13 h-6 bg-gray-200 rounded-md animate-pulse" />
      ) : (
        <div className="relative flex text-left items-center font-prompt text-xs md:text-sm lg:text-base xl:text-2xl text-gray-800">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 px-2 py-1 md:px-4 md:py-2 bg-white hover:bg-gray-300 border-b-2 rounded-sm  md:border-b-4 lg:border-b-6 border-gray-600 md:rounded-lg shadow shadow-gray-500 transition-colors focus:outline-none"
          >
            <span className="text-xl">
              <img src={currentLang.flagUrl} alt={currentLang.name} className="w-4.5 h-4.5 md:w-6 md:h-6 rounded-full " />
            </span>
            <span className="font-bold ">{currentLang.label}</span>

          </button>

          {isOpen && (
            <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-lg shadow-lg overflow-hidden z-50 border border-gray-200">
              {languages.map((item) => (
                <button
                  key={item.code}
                  onClick={() => {
                    setLang(item.code);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-300 transition-colors ${lang === item.code
                    ? "bg-blue-100 text-blue-600 font-bold"
                    : "text-gray-700"
                    }`}
                >
                  <span className="text-xl">
                    <img src={item.flagUrl} alt={item.name} className="w-6 h-6 rounded-full" />
                  </span>
                  <span className="font-bold">{item.name}</span>
                </button>
              ))}
            </div>
          )}

        </div>
      )}

    </nav>
  );
};