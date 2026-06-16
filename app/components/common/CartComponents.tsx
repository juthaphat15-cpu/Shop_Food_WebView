"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";

// --- Configuration Constants ---
const NAVBAR_HEIGHT = 64; // ความสูงของ Navbar ด้านบน
const TABBAR_HEIGHT = 80; // ความสูงของ Tab bar ด้านล่าง
const SCREEN_PADDING = 16; // ระยะห่างจากขอบจอขั้นต่ำที่ยอมให้วางได้

export default function CartComponent() {
    const router = useRouter();
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const { totalItems } = useCart();

    // ใช้ Ref เก็บค่าสำหรับการคำนวณเพื่อเลี่ยง Re-render ที่ไม่จำเป็นขณะลาก
    const dragStartPos = useRef({ x: 0, y: 0 });
    const hasMoved = useRef(false);
    const cartRef = useRef<HTMLDivElement>(null);

    const handlePointerDown = (e: React.PointerEvent) => {
        setIsDragging(true);
        hasMoved.current = false;

        // บันทึกตำแหน่งเริ่มต้นเทียบกับตำแหน่งปัจจุบันของ Component
        dragStartPos.current = {
            x: e.clientX - position.x,
            y: e.clientY - position.y
        };

        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isDragging || !cartRef.current) return;

        // คำนวณระยะที่ลากไป
        let nextX = e.clientX - dragStartPos.current.x;
        let nextY = e.clientY - dragStartPos.current.y;

        // เช็คว่ามีการขยับเกิน 5px หรือไม่ เพื่อแยกแยะการ Click กับ Drag
        if (Math.abs(nextX - position.x) > 5 || Math.abs(nextY - position.y) > 5) {
            hasMoved.current = true;
        }

        const rect = cartRef.current.getBoundingClientRect();

        // --- Boundary Logic (Expert Version) ---
        // หาจุดอ้างอิงเริ่มต้น (Fixed position จาก CSS bottom-20 right-6)
        // เนื่องจากใช้ fixed และ translate เราต้องคำนวณขอบเขตจาก Window

        const minAllowedY = -(window.innerHeight - rect.height - NAVBAR_HEIGHT - (window.innerHeight - rect.bottom + position.y));
        const maxAllowedY = (window.innerHeight - rect.bottom + position.y) - TABBAR_HEIGHT - rect.height;

        // คำนวณหา Safe Zone จริงๆ บนหน้าจอ
        const viewportW = window.innerWidth;
        const viewportH = window.innerHeight;

        // แปลงค่าพิกัดให้สัมพันธ์กับ "ตำแหน่งเริ่มต้น" ของ CSS
        // ขอบบน: ห้ามเกิน NAVBAR_HEIGHT
        // ขอบล่าง: ห้ามเกิน viewportH - TABBAR_HEIGHT
        const currentTopOnScreen = rect.top - position.y + nextY;
        const currentBottomOnScreen = currentTopOnScreen + rect.height;
        const currentLeftOnScreen = rect.left - position.x + nextX;
        const currentRightOnScreen = currentLeftOnScreen + rect.width;

        if (currentTopOnScreen < NAVBAR_HEIGHT) {
            nextY = position.y + (NAVBAR_HEIGHT - rect.top);
        } else if (currentBottomOnScreen > viewportH - TABBAR_HEIGHT) {
            nextY = position.y + (viewportH - TABBAR_HEIGHT - rect.bottom);
        }

        if (currentLeftOnScreen < 0) {
            nextX = position.x + (0 - rect.left);
        } else if (currentRightOnScreen > viewportW) {
            nextX = position.x + (viewportW - rect.right);
        }

        setPosition({ x: nextX, y: nextY });
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        setIsDragging(false);
        e.currentTarget.releasePointerCapture(e.pointerId);

        if (!cartRef.current) return;

        // Snap to Sides Logic
        const rect = cartRef.current.getBoundingClientRect();
        const screenMiddle = window.innerWidth / 2;
        const currentCenterX = rect.left + rect.width / 2;

        let snapX = position.x;
        if (currentCenterX < screenMiddle) {
            // ดูดไปขอบซ้าย (ลบด้วยระยะห่างจากขอบจอที่ต้องการ)
            snapX = position.x - rect.left + SCREEN_PADDING;
        } else {
            // ดูดไปขอบขวา
            snapX = position.x + (window.innerWidth - rect.right - SCREEN_PADDING);
        }

        setPosition(prev => ({ ...prev, x: snapX }));
    };

    const handleCartClick = (e: React.MouseEvent) => {
        // ถ้ามีการลากเกิดขึ้น จะไม่รัน Logic การคลิก
        if (hasMoved.current) {
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        router.push("/cart/")
        console.log("เปิดตะกร้าสินค้า!");
    };

    return (
        <div
            ref={cartRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
                transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
                touchAction: "none",
                transition: isDragging ? "none" : "transform 0.5s cubic-bezier(0.19, 1, 0.22, 1)",
                willChange: "transform"
            }}
            className={`fixed bottom-24 right-6 z-[9999] select-none ${isDragging ? "cursor-grabbing" : "cursor-grab"
                }`}
        >
            <div
                onClick={handleCartClick}
                className={`bg-orange-500 border-2 border-white text-white p-4 rounded-full shadow-2xl flex items-center justify-center relative transition-transform active:scale-90 ${isDragging ? "scale-105 shadow-orange-500/50" : "hover:scale-110"
                    }`}
            >
                <div className="...">
                    <ShoppingCart size={28} />
                    {totalItems > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white">
                            {totalItems}
                        </span>
                    )}
                </div>
            </div>

        </div>
    );
}