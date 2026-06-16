"use client"

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar } from "../components/NavbarComponents"
import Tabbar from "../components/TapbarComponents"


export default function HistoryPage() {

    const [dataHistory, setDataHistory] = useState<any[]>([
        {
            name_th: "กระเพรา",
            cms_th: "ไม่เผ็ด",
            price: "100"
        }
    ])

    return (
        <div className="bg-white">
            <Navbar title="หน้าประวัติการสั่ง" showBackButton={false} />

            <div className="bg-white shadow my-5 px-4">
                {dataHistory.map((item: any, index: number) => (
                    <div key={index}>
                        {item.name_th}
                    </div>
                ))}
            </div>
            
            <Tabbar />
        </div>
    )
}