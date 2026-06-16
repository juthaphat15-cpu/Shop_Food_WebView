"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Get } from "@/app/api/https";
import { useCart } from "../../../components/context/CartContext";
import CartComponents from "../../../components/common/CartComponents";
import Translate from "../../../components/common/translate";

export default function MenuDetailPage() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const router = useRouter();
    const params = useParams();

    const [isLoading, setIsLoading] = useState(true);
    const [showNavbar, setShowNavbar] = useState(false);
    const [showTableAlert, setShowTableAlert] = useState(false);

    const [formData, setFormData] = useState({
        name_th: "",
        name_en: "",
        category_id: "",
        type_id: "",
        price: "",
        image: null as string | null,
        status: 0
    });

    const { addToCart } = useCart();
    const [note, setNote] = useState("");

    const handleAddToCart = () => {
        
        // const tableId = sessionStorage.getItem("table_id");
        const tableId = 2;

        if (!tableId) {
            setShowTableAlert(true);
            return;
        }

        const selectedOptionIds = groups
            .map((group, idx) => {
                const selectedData = selectedOptionPrices[idx] as { id: any; name: string; price: number; }[] | undefined;

                if (!selectedData || selectedData.length === 0) return null;

                const ids = selectedData
                    .map((item) => item.id) 
                    .filter(Boolean);

                return ids.length > 0 ? ids.join(", ") : null;
            })
            .filter(Boolean)
            .join(", "); 

        const itemToAdd = {
            id: `${params.id}-${Date.now()}`,
            menuId: String(params.id),
            name: formData.name_th,
            price: basePrice + totalOptionsPrice,
            quantity: quantity,
            image: formData.image,
            note: note,
            options_text: selectedOptionIds 
        };

        addToCart(itemToAdd);
        console.log("Item added:", itemToAdd);
        router.back();
    };
    
    const [groups, setGroups] = useState<any[]>([]);
    const [quantity, setQuantity] = useState(1);
    const [selectedOptionPrices, setSelectedOptionPrices] =
        useState<{ [key: number]: { name: string; price: number }[] }>({});

    const isOptionsIncomplete = groups
        .filter(g => g.status !== 0) // กรองเฉพาะกลุ่มที่ใช้งาน
        .some((_, index) => selectedOptionPrices[index] === undefined);

    // --- 2. ฟังก์ชันคำนวณและปุ่มต่างๆ ---
    const handleIncrease = () => setQuantity((prev) => prev + 1);
    const handleDecrease = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

    const basePrice = Number(formData.price) || 0;
    const totalOptionsPrice = Object.values(selectedOptionPrices).reduce(
        (sum: number, price) => {
            if (Array.isArray(price)) {
                // ดึงค่า .price ออกมาจาก Object ใน Array แล้วนำมาบวกกัน
                const arrayTotal = price.reduce(
                    (a: number, b: any) => a + (b.price || 0),
                    0
                );
                return sum + arrayTotal;
            }
            return sum + (price as number);
        },
        0
    );

    const totalPrice =
        (basePrice + totalOptionsPrice) * quantity;

    // --- 3. ดึงข้อมูลจาก API ---
    const GetByid = async () => {
        setIsLoading(true);
        try {
            const data = await Get(`${supabaseUrl}/rest/v1/menu?id=eq.${params.id}`);
            if (data && data.length > 0) {
                const item = data[0];
                setFormData({
                    name_th: item.name_th || "",
                    name_en: item.name_en || "",
                    category_id: String(item.category_id || ""),
                    type_id: String(item.type_id || ""),
                    price: String(item.price || ""),
                    image: item.cover_img || "",
                    status: item.status || 0
                });

                if (item.options_data) {
                    try {
                        const parsedGroups = typeof item.options_data === "string"
                            ? JSON.parse(item.options_data)
                            : item.options_data;
                        setGroups(parsedGroups);
                    } catch (error) {
                        console.error("แปลง JSON options_data ไม่ผ่าน:", error);
                    }
                }
            }
        } catch (error) {
            console.error("เกิดข้อผิดพลาดในการดึงข้อมูล:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        GetByid();
    }, [params.id]);

    // --- 4. ตรวจจับการเลื่อนหน้าจอ (Scroll) สำหรับ Navbar ---
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 280) {
                setShowNavbar(true);
            } else {
                setShowNavbar(false);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);


    // Skeleton (โชว์ตอนกำลังโหลด)
    if (isLoading) {
        return (
            <div className="bg-white w-full min-h-screen">
                <div className="w-full h-[240px] bg-gray-200 animate-pulse" />
                <div className="p-5 space-y-4">
                    <div className="flex justify-between items-center">
                        <div className="h-8 bg-gray-200 rounded-md w-2/3 animate-pulse" />
                        <div className="h-8 bg-gray-200 rounded-md w-1/4 animate-pulse" />
                    </div>
                    <div className="flex justify-end">
                        <div className="h-4 bg-gray-200 rounded-md w-1/5 animate-pulse" />
                    </div>
                </div>
                <div className="border-gray-200 border-t w-full" />
                {[1, 2].map((i) => (
                    <div key={i} className="px-5 pt-5 mb-6">
                        <div className="flex justify-between items-end mb-4">
                            <div className="h-6 bg-gray-200 rounded-md w-1/2 animate-pulse" />
                            <div className="h-6 bg-gray-200 rounded-md w-16 animate-pulse" />
                        </div>
                        <div className="space-y-4 mt-4">
                            {[1, 2, 3].map((j) => (
                                <div key={j} className="flex justify-between items-center">
                                    <div className="flex items-center space-x-3 w-2/3">
                                        <div className="w-5 h-5 bg-gray-200 rounded-full animate-pulse" />
                                        <div className="h-5 bg-gray-200 rounded-md w-full animate-pulse" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-100 p-4 z-50">
                    <div className="flex justify-between gap-4 max-w-md mx-auto">
                        <div className="w-28 h-12 bg-gray-200 rounded-full animate-pulse" />
                        <div className="flex-1 h-12 bg-gray-200 rounded-full animate-pulse" />
                    </div>
                </div>
            </div>
        );
    }

    // หน้าจอหลัก
    return (
        <div className="bg-white">

            <nav className={`fixed top-0 left-0 w-full bg-white/95 backdrop-blur-sm z-[60] border-b border-gray-100 transition-all duration-300 transform ${showNavbar ? 'translate-y-0 opacity-100 shadow-sm' : '-translate-y-full opacity-0'
                }`}>
                <div className="flex items-center h-14 px-4 relative max-w-md mx-auto">
                    <button
                        onClick={() => router.back()}
                        className="absolute left-4 p-2 text-gray-700 active:scale-90 transition-transform"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 18l-6-6 6-6" />
                        </svg>
                    </button>
                    <h2 className="w-full text-center font-bold text-gray-900 text-base truncate px-12">
                        <Translate en={formData.name_en} th={formData.name_th} />
                    </h2>
                </div>
            </nav>

            <div className="w-full min-h-screen relative pb-28">

                {/* Banner */}
                <div className="relative w-full h-[240px] overflow-hidden bg-gray-100">
                    <img
                        src={formData.image || "/placeholder.jpg"}
                        alt={formData.name_th}
                        className="absolute inset-0 w-full h-full object-cover object-center"
                    />

                    <button
                        onClick={() => router.back()}
                        className="absolute top-4 left-4 w-10 h-10 flex items-center justify-center bg-white/80 text-gray-800 rounded-full shadow-sm backdrop-blur-sm active:scale-90 transition-all z-10"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 18l-6-6 6-6" />
                        </svg>
                    </button>
                </div>

                <div className="p-5">
                    <div className="flex justify-between items-center mb-1">
                        <h1 className="text-2xl font-bold">
                            <Translate en={formData.name_en} th={formData.name_th} />
                        </h1>
                        <h1 className="text-2xl font-bold">฿{formData.price}</h1>
                    </div>
                    <div className="flex justify-end items-center mb-5">
                        <h1 className="text-sm text-gray-500">
                            <Translate en="Starting Price" th="ราคาเริ่มต้น" />
                        </h1>
                    </div>
                </div>

                <div className="border-gray-300 border-t w-full"></div>

                <div className="mb-2 px-5 mt-5">
                    {groups && groups
                        .filter((group: any) => group.status !== 0)
                        .map((group: any, groupIndex: number) => {

                            const activeSubOptions = (group.subOptions || []).filter((sub: any) => sub.status !== 0);

                            if (activeSubOptions.length === 0) return null;

                            return (
                                <div key={groupIndex} className="mb-6">
                                    <div className="mb-3 flex justify-between items-end">
                                        <div>
                                            <h2 className="text-lg font-bold text-gray-900 leading-none mb-1">
                                                <Translate en={group.title_en} th={group.title_th} />
                                            </h2>
                                        </div>
                                        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                                            {group.type_options === "1" ? (
                                                <Translate
                                                    en="Choose 1 item"
                                                    th="เลือก 1 อย่าง"
                                                />
                                            ) : (
                                                <Translate
                                                    en="Choose multiple items"
                                                    th="เลือกได้หลายอย่าง"
                                                />
                                            )}
                                        </span>
                                    </div>

                                    <div className="space-y-4 mt-4">
                                        {[...activeSubOptions]
                                            .sort((b, a) => Number(b.price) - Number(a.price))
                                            .map((sub: any, subIndex: number) => {
                                                // เช็คว่าออปชันย่อยนี้ถูกเลือกอยู่หรือไม่ (รองรับทั้ง Radio และ Checkbox)
                                                const isChecked = Array.isArray(selectedOptionPrices[groupIndex]) &&
                                                    selectedOptionPrices[groupIndex].some((item: any) => item.name === sub.name_th);

                                                return (
                                                    <label
                                                        key={subIndex}
                                                        className="flex items-center justify-between cursor-pointer group"
                                                    >
                                                        <div className="flex items-center">
                                                            <input
                                                                type={group.type_options === "1" ? "radio" : "checkbox"}
                                                                name={`option-group-${groupIndex}`}
                                                                className="w-5 h-5 text-orange-600 border-gray-300 focus:ring-orange-500"
                                                                checked={isChecked}
                                                                onChange={(e) => {
                                                                    // 1. กรณีเลือกได้อันเดียว (Radio)
                                                                    if (group.type_options === "1") {
                                                                        setSelectedOptionPrices((prev) => ({
                                                                            ...prev,
                                                                            // เพิ่ม id: sub.id ลงไป
                                                                            [groupIndex]: [{ id: sub.id, name: sub.name_th, price: Number(sub.price) || 0 }]
                                                                        }));
                                                                    }
                                                                    // 2. กรณีเลือกได้หลายอัน (Checkbox)
                                                                    else {
                                                                        setSelectedOptionPrices((prev) => {
                                                                            const current = Array.isArray(prev[groupIndex]) ? prev[groupIndex] : [];
                                                                            if (e.target.checked) {
                                                                                return {
                                                                                    ...prev,
                                                                                    [groupIndex]: [
                                                                                        ...current,
                                                                                        // เพิ่ม id: sub.id ลงไปตรงนี้ด้วย
                                                                                        { id: sub.id, name: sub.name_th, price: Number(sub.price) || 0 }
                                                                                    ]
                                                                                };
                                                                            } else {
                                                                                return {
                                                                                    ...prev,
                                                                                    [groupIndex]: current.filter((item: any) => item.name !== sub.name_th)
                                                                                };
                                                                            }
                                                                        });
                                                                    }
                                                                }}
                                                            />

                                                            <div className="ml-3">
                                                                <span className="block text-gray-800">
                                                                    <Translate
                                                                        en={sub.name_en}
                                                                        th={sub.name_th}
                                                                    />
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <span className="text-gray-600 text-sm font-medium">
                                                            {sub.price > 0
                                                                ? `+฿${sub.price}`
                                                                : <Translate en="Free" th="ฟรี" />
                                                            }
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                    </div>
                                    <div className="border-gray-300 border-t w-full my-5"></div>
                                </div>
                            );
                        })
                    }
                </div>

                <div className="px-5 my-5 ">
                    <div className="flex items-center mb-3">
                        <h3 className="text-lg font-bold text-gray-900">
                            <Translate en="More details" th="รายละเอียดเพิ่มเติม" />
                        </h3>
                    </div>
                    <textarea
                        rows={3}
                        placeholder="ระบุรายละเอียดเพิ่มเติม (ถ้ามี)"
                        className="w-full p-4 text-gray-700 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all resize-none placeholder:text-gray-400"
                        onChange={(e) => setNote(e.target.value)}
                    />
                    <p className="mt-2 text-xs text-gray-400 text-right">
                        <Translate en="Maximum 150 characters" th="สูงสุด 150 ตัวอักษร" />
                    </p>
                </div>

                {/* --- Tapbar ด้านล่างสุด --- */}
                <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 p-4 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)] z-50">
                    <div className="flex items-center justify-between gap-4 max-w-md mx-auto">

                        {/* ปุ่มลด/เพิ่มจำนวน */}
                        <div className="flex items-center space-x-3 bg-gray-100 rounded-full px-2 py-1.5 border border-gray-200">
                            <button
                                onClick={handleDecrease}
                                disabled={quantity <= 1}
                                className="w-9 h-9 flex items-center justify-center text-orange-600 font-bold text-2xl rounded-full bg-white shadow-sm disabled:opacity-40 disabled:cursor-not-allowed active:bg-gray-50 transition-all"
                            >
                                −
                            </button>
                            <span className="font-bold text-gray-800 w-6 text-center text-lg">{quantity}</span>
                            <button
                                onClick={handleIncrease}
                                className="w-9 h-9 flex items-center justify-center text-orange-600 font-bold text-2xl rounded-full bg-white shadow-sm active:bg-gray-50 transition-all"
                            >
                                +
                            </button>
                        </div>

                        {/* ปุ่มเพิ่มลงตะกร้า */}
                        <button
                            onClick={handleAddToCart}
                            disabled={isOptionsIncomplete}
                            className={`flex-1 bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 px-6 rounded-full flex justify-between items-center shadow-lg active:scale-95 transition-all
                                ${isOptionsIncomplete
                                    ? "bg-gray-300 cursor-not-allowed opacity-70"
                                    : "bg-orange-600 hover:bg-orange-700 active:scale-95 text-white"
                                }`}
                        >
                            <span className="text-base">เพิ่มลงตะกร้า</span>
                            <span className="text-lg">฿{totalPrice.toLocaleString()}</span>

                        </button>

                    </div>
                </div>

            </div>
            {showTableAlert && (
                <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white p-8 rounded-[2.5rem] max-w-xs w-full text-center shadow-2xl animate-in zoom-in-95 duration-300">
                        {/* Icon Warning */}
                        <div className="mx-auto w-20 h-20 mb-6 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center">
                            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                            </svg>
                        </div>

                        <h2 className="text-2xl font-black text-gray-900 mb-2">
                            <Translate en="Table number not found" th="ไม่พบหมายเลขโต๊ะ" />
                        </h2>
                        <p className="text-gray-500 mb-8 leading-relaxed">
                            <Translate en="Please scan the QR code on the table again to begin ordering" th="กรุณาสแกน QR Code ที่โต๊ะใหม่อีกครั้ง เพื่อเริ่มสั่งอาหารครับ" />
                        </p>

                        <button
                            onClick={() => setShowTableAlert(false)}
                            className="bg-orange-500 hover:bg-orange-600 active:scale-95 text-white w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-lg shadow-orange-200"
                        >
                            <Translate en="OK" th="เข้าใจแล้ว" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}