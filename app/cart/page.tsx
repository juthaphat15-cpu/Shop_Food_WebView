"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "../components/NavbarComponents";
import Tabbar from "../components/TapbarComponents";
import { useCart } from "../components/context/CartContext";
import Translate from "../components/common/translate";
// ✅ เพิ่มไอคอน Plus, Minus, Trash2 เข้ามาใช้งาน
import { ShoppingBag, ChevronRight, Loader2, Plus, Minus, Trash2 } from "lucide-react";
import Link from "next/link";

import { Get, Post } from "../api/https";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

export default function CartPage() {
    // ✅ ดึงฟังก์ชัน updateQuantity และ removeFromCart ออกมาจาก useCart() 
    // (หากใน CartContext ของคุณตั้งชื่อเป็นอย่างอื่น เช่นดึงเป็นบรรทัดเดียว สามารถปรับเปลี่ยนชื่อให้ตรงกันได้ครับ)
    const { cart, totalPrice, clearCart, updateQuantity, removeFromCart } = useCart();
    const [isLoading, setIsLoading] = useState(false);
    const [modalAlert, setModalAlert] = useState({ show: false, type: "", message: "" });

    const [menuDataList, setMenuDataList] = useState<any[]>([]);

    const GetMenu = async () => {
        const data = await Get(`${supabaseUrl}/rest/v1/menu`);
        if (data) {
            setMenuDataList(data);
            console.log("อาหาร:", data);
        } else {
            console.error("ดึงข้อมูลอาหารไม่ได้");
        }
    }

    const GetDataMenuName = (id: number | string, lang: 'th' | 'en' = 'th') => {
        const found = menuDataList.find((item) => String(item.id) === String(id));
        if (!found) return "-";
        return found[`name_${lang}`] || "-";
    };

    const GetOptionNames = (menuId: string | number, optionsText: string, lang: 'th' | 'en' = 'th') => {
        if (!optionsText || optionsText === "-") return "-";

        // 1. ค้นหาเมนูที่ตรงกับ menuId ที่ส่งเข้ามาตัวเดียวพอ ไม่ต้องวนลูปทุกเมนูแล้ว
        const currentMenu = menuDataList.find((menu: any) => String(menu.id) === String(menuId));

        // ถ้าไม่เจอเมนู หรือเมนูนั้นไม่มีข้อมูลตัวเลือก ให้ส่งกลับเป็น "-"
        if (!currentMenu || !currentMenu.options_data || !Array.isArray(currentMenu.options_data)) {
            return "-";
        }

        const idArray = optionsText.split(",").map(id => id.trim());

        const convertedNames = idArray.map((id) => {
            // 2. ค้นหากลุ่มตัวเลือก "เฉพาะในเมนูนี้" เท่านั้น
            for (const group of currentMenu.options_data) {
                const foundSub = group.subOptions?.find((sub: any) => String(sub.id) === String(id));
                if (foundSub) {
                    return foundSub[`name_${lang}`] || "-";
                }
            }
            return null;
        }).filter(Boolean);

        return convertedNames.length > 0 ? convertedNames.join(", ") : "-";
    };

    const handleCheckout = async () => {
        const tableId = sessionStorage.getItem("table_id") || "1";

        if (!tableId) {
            alert("ไม่พบข้อมูลโต๊ะ");
            return;
        }

        if (cart.length === 0) {
            alert("ไม่มีรายการอาหาร");
            return;
        }

        setIsLoading(true);

        try {
            await new Promise((resolve) => setTimeout(resolve, 2000));

            // 1. สร้าง Order
            const totalItemsQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
            const orderPayload = {
                table_id: Number(tableId),
                total: totalPrice,
                total_quantity: totalItemsQuantity,
                orderer: "ลูกค้า",
                status: 0,
                created_at: new Date().toISOString(),
            };

            console.log(orderPayload, "ข้อมูล Order")
            const orderResponse = await Post(`${supabaseUrl}/rest/v1/orders`, "POST", orderPayload);
            const orderId = orderResponse?.[0]?.id;

            if (!orderId) throw new Error("ไม่สามารถสร้างเลขออเดอร์ได้");

            // 2. สร้าง Order Items พร้อม Options
            const itemsPayload = cart.map((item) => ({
                order_id: orderId,
                menu_id: Number(item.menuId),
                quantity: item.quantity,
                price: item.price,
                options: item.options_text || "",
                note: item.note || "",
                status: 0
            }));

            console.log(itemsPayload, "ข้อมูลรายการ")
            const itemsResponse = await Post(`${supabaseUrl}/rest/v1/order_items`, "POST", itemsPayload);

            if (itemsResponse) {
                clearCart();
                setModalAlert({ show: true, type: "success", message: "สั่งซื้อเรียบร้อยแล้ว!" });
            } else {
                throw new Error("บันทึกรายการสินค้าไม่สำเร็จ");
            }
        } catch (error: any) {
            console.error("Checkout Error:", error);
            setModalAlert({
                show: true,
                type: "error",
                message: error.message || "เกิดข้อผิดพลาดในการสั่งซื้อ"
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        GetMenu();
    }, []);

    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-36">
            <Navbar title={<Translate en="Order summary" th="สรุปรายการสั่งซื้อ" />} showBackButton={true} />

            <main className="max-w-full  mx-auto p-4 space-y-6">
                {cart.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                        <div className="bg-gray-100 p-6 rounded-full">
                            <ShoppingBag size={64} className="text-gray-400" />
                        </div>
                        <div className="text-center">
                            <h3 className="text-lg font-bold text-gray-900">
                                <Translate en={"Your shopping cart is still empty"} th={"ตะกร้าของคุณยังว่างเปล่า"} />
                            </h3>
                            <p className="text-gray-500 text-sm">
                                <Translate en={"It seems you haven't chosen a menu item you like yet"} th={"ดูเหมือนว่าคุณยังไม่ได้เลือกเมนูที่ถูกใจ"} />
                            </p>
                        </div>
                        <Link href="/" className="bg-orange-500 text-white px-8 py-2.5 rounded-full font-bold shadow-md">
                            <Translate en={"Choose a food menu"} th={"เลือกเมนูอาหาร"} />
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* รายการอาหาร */}
                        <section className="space-y-3">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Translate en="Food list" th="รายการอาหาร" /> ({cart.length})
                            </h2>
                            {cart.map((item, index) => (
                                <div key={`${item.id}-${index}`} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4">
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <h3 className="font-bold text-gray-900">
                                                <Translate en={GetDataMenuName(item.menuId, 'en')} th={GetDataMenuName(item.menuId)} />
                                            </h3>

                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                className="text-red-400 hover:text-red-600 transition-colors p-1"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        {item.options_text && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                <span className="font-medium">
                                                    <Translate en="choice: " th="ตัวเลือก: " />
                                                </span>
                                                <Translate
                                                    en={GetOptionNames(item.menuId, item.options_text, 'en')}
                                                    th={GetOptionNames(item.menuId, item.options_text, 'th')}
                                                />
                                            </p>
                                        )}
                                        {item.note && (
                                            <div className="bg-orange-50 text-orange-700 text-xs p-2 rounded-lg mt-2">
                                                <span className="font-bold">
                                                    <Translate en="Note:" th="โน้ต:" />
                                                </span> {item.note}
                                            </div>
                                        )}

                                        {/* ยอดเงินและส่วนควบคุมการ เพิ่ม/ลด จำนวน */}
                                        <div className="flex justify-between items-center pt-2 border-t border-gray-50">
                                            <p className="text-sm font-medium text-gray-700">
                                                <Translate en="Price: " th="ราคา: " />
                                                <span>
                                                    ฿{item.price.toLocaleString()}
                                                </span>
                                            </p>

                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-2">
                                                    <button
                                                        onClick={() => {
                                                            if (item.quantity > 1) {
                                                                updateQuantity(item.id, item.quantity - 1);
                                                            } else {
                                                                removeFromCart(item.id);
                                                            }
                                                        }}
                                                        className="w-7 h-7 bg-white rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-50 shadow-sm transition-all"
                                                    >
                                                        <Minus size={14} />
                                                    </button>
                                                    <span className="text-sm font-bold text-gray-800 w-6 text-center">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="w-7 h-7 bg-white rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-50 shadow-sm transition-all"
                                                    >
                                                        <Plus size={14} />
                                                    </button>
                                                </div>

                                                <p className="font-bold text-gray-900 min-w-[60px] text-right">
                                                    <Translate en="Total: " th="รวม: " />
                                                    ฿{(item.price * item.quantity).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </section>

                        {/* สรุปยอดเงิน */}
                        <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex justify-between text-gray-600 text-sm mb-4">
                                <span>
                                    <Translate en="Food Total" th="ยอดรวมอาหาร" />
                                </span>
                                <span>฿{totalPrice.toLocaleString()}</span>
                            </div>
                            <div className="border-t border-dashed pt-3 flex justify-between items-center">
                                <span className="font-bold text-gray-900">
                                    <Translate en="Payment Amount" th="ยอดชำระสุทธิ" />
                                </span>
                                <span className="text-2xl font-black text-orange-600">฿{totalPrice.toLocaleString()}</span>
                            </div>
                        </section>

                        {/* ปุ่มสั่งซื้อ */}
                        <div className="fixed bottom-24 left-0 w-full px-4 z-40">
                            <button
                                onClick={handleCheckout}
                                disabled={isLoading}
                                className={`max-w-md mx-auto w-full py-4 rounded-2xl font-bold text-lg shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${isLoading
                                    ? "bg-gray-400 cursor-not-allowed text-white"
                                    : "bg-orange-500 hover:bg-orange-600 text-white shadow-orange-200"
                                    }`}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 size={24} className="animate-spin" />
                                        <span>
                                            <Translate en="Processing..." th="กำลังประมวลผล..." />
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <span>
                                            <Translate en="Order now!" th="สั่งซื้อเลย" />
                                        </span>
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                )}
            </main>

            {/* ส่วนของ Modal แสดงผล */}
            {modalAlert.show && (
                <div className="fixed inset-0 bg-black/60 z-[99] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white p-8 rounded-[2rem] max-w-xs w-full text-center shadow-2xl transform transition-all animate-in zoom-in-95 duration-300">
                        <div className={`mx-auto w-16 h-16 mb-4 rounded-full flex items-center justify-center ${modalAlert.type === "success" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}>
                            {modalAlert.type === "success" ? (
                                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                            ) : (
                                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                            )}
                        </div>

                        <h2 className={`text-xl font-black mb-2 ${modalAlert.type === "success" ? "text-green-600" : "text-red-600"}`}>
                            {modalAlert.type === "success" ? "สำเร็จ!" : "ผิดพลาด"}
                        </h2>

                        <p className="text-gray-500 mb-8 leading-relaxed">
                            {modalAlert.message}
                        </p>

                        <button
                            onClick={() => setModalAlert({ ...modalAlert, show: false })}
                            className="bg-orange-500 hover:bg-orange-700 active:scale-95 text-white w-full py-3.5 rounded-2xl font-bold transition-all shadow-lg"
                        >
                            ตกลง
                        </button>
                    </div>
                </div>
            )}

            <Tabbar />
        </div>
    );
}