"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Translate from "./common/translate";

export default function Tabbar() {
    const router = useRouter();
    const pathname = usePathname();

    // State สำหรับควบคุมการแสดงผลของ Tabbar
    const [isVisible, setIsVisible] = useState(true);
    // ใช้ useRef เพื่อเก็บค่า Scroll ล่าสุดและ Timeout โดยไม่ต้อง Rerender บ่อยๆ
    const lastScrollY = useRef(0);
    const scrollTimeout = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            // เคลียร์ Timeout เก่าทุกครั้งที่มีการ Scroll
            if (scrollTimeout.current) {
                clearTimeout(scrollTimeout.current);
            }

            // เช็คทิศทางการ Scroll (เลื่อนลง) และป้องกันการกระพริบเมื่ออยู่บนสุด (currentScrollY > 50)
            if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
                setIsVisible(false);
            } else {
                // เลื่อนขึ้น
                setIsVisible(true);
            }

            // อัปเดตตำแหน่ง Scroll ปัจจุบัน
            lastScrollY.current = currentScrollY;

            // ตั้งเวลาให้แสดง Tabbar อีกครั้งถ้าหยุดเลื่อนหน้าจอ (เช่น หยุดเลื่อนไป 500 มิลลิวินาที)
            scrollTimeout.current = setTimeout(() => {
                setIsVisible(true);
            }, 500);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (scrollTimeout.current) {
                clearTimeout(scrollTimeout.current);
            }
        };
    }, []);

    const tabs = [
        {
            id: 'menu',
            label_th: 'เมนู',
            label_en: 'Menu',
            path: '/menu',
            icon: (isActive: boolean) => (
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={isActive ? 2.5 : 2}
                    stroke="currentColor"
                    className="w-6 h-6"
                >
                    {/* ส้อม */}
                    <path d="M6 3v6M8 3v6M10 3v6M8 9v12" strokeLinecap="round" />
                    {/* ช้อน */}
                    <path d="M16 3a3 3 0 00-3 3c0 2 3 4 3 4s3-2 3-4a3 3 0 00-3-3zM16 10v11" strokeLinecap="round" />
                </svg>
            )
        },
        {
            id: 'home',
            label_th: 'หน้าแรก',
            label_en: 'Home',
            path: '/',
            icon: (isActive: boolean) => (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={isActive ? 2.5 : 2} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
                </svg>
            )
        },
        {
            id: 'list',
            label_th: 'ประวัติการสั่ง',
            label_en: 'Order history',
            path: '/history',
            badge: 2,
            icon: (isActive: boolean) => (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={isActive ? 2.5 : 2} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
            )
        },
    ];

    return (
        <div
            className={`fixed bottom-0 left-0 z-50 w-full h-16 bg-white border-t border-gray-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] transition-transform duration-300 ease-in-out ${isVisible ? 'translate-y-0' : 'translate-y-full'
                }`}
        >
            <div className="flex justify-around items-center h-full max-w-md mx-auto px-2">
                {tabs.map((tab) => {
                    const isActive = pathname === tab.path;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => router.push(tab.path)}
                            className="relative flex flex-col items-center justify-center w-full h-full gap-1 transition-colors duration-200"
                        >
                            <div className={`relative flex items-center justify-center transition-transform duration-200 ${isActive ? 'text-orange-500 scale-110' : 'text-gray-400 hover:text-orange-300'}`}>
                                {tab.icon(isActive)}

                            </div>

                            <span className={`text-[10px] font-medium ${isActive ? 'text-orange-600' : 'text-gray-400'}`}>
                                <Translate en={tab.label_en} th={tab.label_th} />
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}