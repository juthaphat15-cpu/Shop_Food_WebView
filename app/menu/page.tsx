"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Plus, ArrowUpDown, RefreshCcw, UtensilsCrossed, Loader2 } from "lucide-react";
import { Navbar } from "../components/NavbarComponents"
import Tabbar from "../components/TapbarComponents";
import CartComponents from "../components/common/CartComponents";
import Translate from "../components/common/translate";
import { useLanguage } from "../components/context/LanguageContext";

import { Get } from "../api/https"
interface TypeFood {
    id: string | number;
    name_th: string;
    cover_img: string;
}

// แยก Component ออกมาเพื่อใช้ useSearchParams (ป้องกัน Error จาก Next.js)
function MenuPageContent() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const router = useRouter();
    const { lang } = useLanguage();

    // ดึงค่า type จาก URL (เช่น /menu?type=1)
    const searchParams = useSearchParams();
    const typeParam = searchParams.get("type") || "";

    const [isInitialLoad, setIsInitialLoad] = useState(true);
    const [isMenuLoading, setIsMenuLoading] = useState(true);

    const [typeFoodData, setTypeFoodData] = useState<any[]>([]);
    const [dataList, setDataList] = useState([]);

    // กำหนดค่าเริ่มต้นของ typefood จาก URL
    const [filters, setFilters] = useState({
        search: "",
        typefood: typeParam,
    });

    const ClearFilter = () => {
        setFilters({ search: "", typefood: "" });
        setSortOrder("default");
    };

    const GetTypeFoodData = async () => {
        try {
            const data = await Get(`${supabaseUrl}/rest/v1/type` +
                `?status=neq.0` +
                `&order=id.asc`
            ) as TypeFood[];

            if (data) {
                const recommendType = { id: "recommend", name_th: "เมนูแนะนำ", name_en: "Recommend", cover_img: "/images/recommend.png" };
                setTypeFoodData([recommendType, ...data]);
            }
        } catch (error) { console.error(error); }
    };

    const GetMenuData = async () => {
        setIsMenuLoading(true);
        try {
            let filterQuery = "";
            if (filters.search) {
                const keyword = encodeURIComponent(`%${filters.search}%`);
                filterQuery +=
                    `&or=(` +
                    `name_th.ilike.${keyword},` +
                    `name_en.ilike.${keyword}` +
                    `)`;
            }
            if (filters.typefood) {
                if (filters.typefood === "recommend") filterQuery += `&recommend=gt.0`;
                else filterQuery += `&type_id=eq.${filters.typefood}`;
            }

            const url =
                `${supabaseUrl}/rest/v1/menu` +
                `?select=*` +
                `&status=neq.0` +
                `&order=id.asc` +
                `${filterQuery}`;
            const data = await Get(url);
            if (data) setDataList(data);
            else setDataList([]);
        } catch (error) {
            console.error(error);
        } finally {
            setIsMenuLoading(false);
            setIsInitialLoad(false);
        }
    };

    const [sortOrder, setSortOrder] = useState<"default" | "asc" | "desc">("default");

    const sortedDataList = [...dataList].sort((a: { price: number }, b: { price: number }) => {
        if (sortOrder === "asc") return a.price - b.price;
        if (sortOrder === "desc") return b.price - a.price;
        return 0;
    });

    useEffect(() => { GetTypeFoodData(); }, []);

    useEffect(() => {
        if (!filters.typefood || typeFoodData.length === 0) return;

        const scrollToCategory = () => {
            const activeElement = document.getElementById(`category-${filters.typefood}`);
            if (activeElement) {
                activeElement.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest",
                    inline: "center",
                });
                return true; 
            }
            return false;
        };

        let attempts = 0;
        const scrollInterval = setInterval(() => {
            const isSuccess = scrollToCategory();
            attempts++;

            if (isSuccess || attempts >= 10) {
                clearInterval(scrollInterval);
            }
        }, 100);

        return () => clearInterval(scrollInterval);

    }, [filters.typefood, typeFoodData, searchParams]);
    
    useEffect(() => {
        const t = setTimeout(() => { GetMenuData(); }, 300);
        return () => clearTimeout(t);
    }, [filters]);

    return (
        <div className="bg-gray-100 ">
            <div className="bg-orange-300 min-h-screen flex flex-col shadow-2xl">
                <Navbar title={<Translate en="Menu" th="รายการเมนู" />}
                    backPath="/"
                    isLoading={isInitialLoad}
                />
                <CartComponents />

                {isInitialLoad ? (
                    <div className="flex-1">
                        <div className="bg-gradient-to-b from-orange-500 to-orange-300">
                            <div className="pt-4 px-4 mb-4">
                                <div className="w-full md:w-[400px] h-11 bg-white/50 animate-pulse rounded-full" />
                            </div>

                            <div className="bg-white mx-2 shadow-xl rounded-2xl mb-4 h-[116px] flex items-center px-4 overflow-hidden gap-6">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <div key={i} className="flex flex-col items-center gap-2 min-w-[70px]">
                                        <div className="w-16 h-16 bg-gray-200 animate-pulse rounded-full" />
                                        <div className="w-12 h-3 bg-gray-200 animate-pulse rounded-full" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white rounded-t-4xl min-h-screen p-4">
                            <div className="flex justify-between items-center mb-4 pt-2">
                                <div className="w-24 h-7 bg-gray-200 animate-pulse rounded-md" />
                                <div className="flex items-center gap-2">
                                    <div className="w-32 h-8 bg-gray-200 animate-pulse rounded-md" />
                                    <div className="w-8 h-8 bg-gray-200 animate-pulse rounded-full" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                {[1, 2, 3, 4, 5, 6].map((i) => (
                                    <div key={i} className="bg-white border border-gray-200 shadow-md rounded-xl overflow-hidden">
                                        <div className="w-full h-40 bg-gray-200 animate-pulse" />
                                        <div className="p-3">
                                            <div className="w-3/4 h-4 bg-gray-200 animate-pulse rounded-md mb-2" />
                                            <div className="w-1/2 h-3 bg-gray-200 animate-pulse rounded-md mb-4" />
                                            <div className="flex justify-end">
                                                <div className="w-12 h-5 bg-gray-200 animate-pulse rounded-md" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    /* --- ข้อมูลจริง --- */
                    <div className="flex-1 flex flex-col">
                        <div className="bg-gradient-to-b from-orange-500 to-orange-300">
                            <div className="pt-4 px-4 mb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="relative w-full md:w-auto">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-700 items-center" size={20} />
                                    <input
                                        type="text"
                                        placeholder={lang === "en" ? "Search for the menu..." : "ค้นหาชื่อเมนูอาหาร..."}
                                        value={filters.search}
                                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                                        className="bg-white w-full md:w-[400px] text-gray-700 pl-10 pr-4 py-2 border-2  rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <div className="bg-white mx-2 shadow-xl rounded-2xl mb-4">
                                <div className="pt-2 px-2">
                                    <div className="flex overflow-x-auto gap-8 pb-2 snap-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                                        {typeFoodData?.map((type: any) => {
                                            const isActive = filters.typefood === String(type.id);
                                            const hasFilter = !!filters.typefood;
                                            return (
                                                <div
                                                    key={type.id}
                                                    id={`category-${type.id}`}
                                                    onClick={() => {
                                                        const newType = filters.typefood === String(type.id) ? "" : type.id;
                                                        router.push(`/menu${newType ? `?type=${newType}` : ''}`, { scroll: false });
                                                        setFilters(prev => ({ ...prev, typefood: String(newType) }));
                                                    }}
                                                    className="min-w-[90px] snap-start"
                                                >
                                                    <div className={`flex flex-col items-center cursor-pointer rounded-xl p-2 transition-all duration-200 active:scale-95 ${hasFilter ? isActive ? "scale-110" : "opacity-40 scale-95" : "hover:scale-105"}`}>
                                                        <div className={`w-16 h-16 mb-2 rounded-full overflow-hidden border shadow-sm ${isActive ? 'border-orange-500 ring-2 ring-orange-200' : 'border-gray-100'}`}>
                                                            <img
                                                                src={type.cover_img}
                                                                alt={type.name_th}
                                                                className="w-full h-full object-cover bg-gray-100"
                                                            />
                                                        </div>
                                                        <span className={`text-xs font-bold text-center w-full line-clamp-2 ${isActive ? 'text-orange-600' : 'text-gray-700'}`}>
                                                            <Translate en={type.name_en} th={type.name_th} />
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-t-4xl min-h-screen flex flex-col flex-1">
                            <div className="flex justify-between mb-2 px-4 pt-4 gap-3 items-center">
                                <div>
                                    <p className="text-xl text-gray-700 font-bold">
                                        <Translate en={"Food list"} th={"รายการอาหาร"} />
                                    </p>
                                </div>
                                <div className="flex items-center">
                                    <div className="relative inline-block mr-2">
                                        <select
                                            value={sortOrder}
                                            onChange={(e) => setSortOrder(e.target.value as "default" | "asc" | "desc")}
                                            className="appearance-none w-full md:w-auto bg-white text-gray-700 text-sm font-medium px-3 py-1.5 pr-8 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer shadow-sm hover:bg-gray-50 transition-colors"
                                        >
                                            <option value="default">
                                                {<Translate en={"Sorted normally"} th={"เรียงตามปกติ"} raw />}
                                            </option>
                                            <option value="asc">
                                                {<Translate en={"Price:Low - High"} th={"ราคา: ต่ำ - สูง"} raw />}
                                            </option>
                                            <option value="desc">
                                                {<Translate en={"Price: High - Low"} th={"ราคา: สูง - ต่ำ"} raw />}
                                            </option>
                                        </select>
                                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500"><ArrowUpDown size={14} /></div>
                                    </div>
                                    <button onClick={() => { ClearFilter(); router.push('/menu', { scroll: false }) }} className="text-blue-500 text-xl font-medium hover:text-blue-700 transition-colors bg-blue-50 p-1.5 rounded-full" title="ล้างตัวกรอง">
                                        <RefreshCcw size={20} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1">
                                {isMenuLoading ? (
                                    <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
                                        <Loader2 className="animate-spin text-orange-500 mb-4" size={48} />
                                        <p className="text-gray-500 font-medium">
                                            <Translate en={"search for the menu..."} th={"กำลังค้นหาเมนูอาหาร..."} />
                                        </p>
                                    </div>
                                ) : sortedDataList.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
                                        <div className="bg-orange-100 p-5 rounded-full mb-4">
                                            <UtensilsCrossed className="text-orange-500" size={48} />
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                                            <Translate en={"No food items found"} th={"ไม่พบรายการอาหาร"} />
                                        </h3>
                                        <p className="text-gray-500 max-w-sm">
                                            <Translate en={"Sorry, no menu found."} th={"ขออภัย ไม่พบเมนู"} />
                                            {filters.search ? `"${filters.search}"` : ""}
                                            <Translate en={"There are no menu available in the category you are looking for."} th={"ที่คุณกำลังค้นหา หรือหมวดหมู่นี้ยังไม่มีสินค้า"} />
                                        </p>
                                        <button onClick={() => { ClearFilter(); router.push('/menu', { scroll: false }) }} className="mt-6 px-6 py-2.5 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition-colors shadow-md font-medium">
                                            <Translate en={"All Menu"} th={"ดูเมนูทั้งหมด"} />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-16 p-4">
                                        {sortedDataList.map((item: any) => (
                                            <div
                                                key={item.id}
                                                onClick={() => router.push(`/menu/detail/${item.id}`)}
                                                className="bg-white border border-gray-200 shadow-lg rounded-xl overflow-hidden cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all"
                                            >
                                                <div className="relative">
                                                    <img
                                                        src={item.cover_img}
                                                        alt={item.name_th}
                                                        className="w-full h-40 object-cover bg-gray-100"
                                                        onError={(e) => (e.currentTarget.src = "/images/fallback-food.png")}
                                                    />
                                                    <button onClick={() => router.push(`/menu/detail/${item.id}`)} className="absolute bottom-2 right-2 bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-md hover:bg-orange-600 active:scale-95 transition-all">
                                                        <Plus size={20} />
                                                    </button>
                                                </div>
                                                <div className="p-3">
                                                    <h2 className="text-sm font-bold text-gray-800 line-clamp-1">
                                                        <Translate en={item.name_en} th={item.name_th} />
                                                    </h2>
                                                    <p className="text-right text-base font-black text-orange-500 mt-2">฿{item.price}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                <Tabbar />
            </div>
        </div>
    );
}

// แรป Component ด้วย Suspense ตามข้อบังคับของ Next.js เมื่อใช้ useSearchParams
export default function MenuPage() {
    return (
        <Suspense fallback={<div className="bg-orange-300 min-h-screen"></div>}>
            <MenuPageContent />
        </Suspense>
    )
}