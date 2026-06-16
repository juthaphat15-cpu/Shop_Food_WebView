"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function TablePage() {

    const params = useParams();
    const router = useRouter();

    useEffect(() => {

        if (params.id) {

            // เก็บ table_id
            sessionStorage.setItem(
                "table_id",
                params.id as string
            );

            // ไปหน้า home
            router.push("/");
        }

    }, [params.id, router]);

    return (
        <div className="flex items-center justify-center min-h-screen">
            <p className="text-lg font-semibold">
                กำลังเข้าสู่เมนูอาหาร...
            </p>
        </div>
    );
}