"use client";
import { useEffect, useRef, useState } from "react";

interface AlertProps {
    show: boolean;
    type: "success" | "error";
    message: string;
    onClose: () => void;
}

interface ConfettiPiece {
    id: number;
    tx: number;
    ty: number;
    rot: number;
    color: string;
    delay: number;
}

const CONFETTI_COLORS = ["#4ade80", "#facc15", "#60a5fa", "#f472b6", "#a78bfa", "#fb923c"];

export default function UniversalAlert({ show, type, message, onClose }: AlertProps) {
    const [progress, setProgress] = useState(100);
    const [drawn, setDrawn] = useState(false);
    const [popped, setPopped] = useState(false);
    const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
    const [mounted, setMounted] = useState(false);
    const [closing, setClosing] = useState(false);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const isSuccess = type === "success";

    useEffect(() => {
        if (show) {
            setClosing(false);
            setMounted(false);
            setDrawn(false);
            setPopped(false);
            setConfetti([]);
            setProgress(100);

            // ให้ browser paint ก่อน แล้วค่อย trigger animation
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setMounted(true);
                    setDrawn(true);
                    setPopped(true);

                    if (isSuccess) {
                        setConfetti(
                            Array.from({ length: 28 }, (_, i) => {
                                const angle = Math.random() * Math.PI * 2;
                                const dist = 80 + Math.random() * 120;
                                return {
                                    id: i,
                                    tx: Math.cos(angle) * dist,
                                    ty: Math.sin(angle) * dist - 40,
                                    rot: Math.random() * 720 - 360,
                                    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                                    delay: Math.random() * 0.15,
                                };
                            })
                        );

                        const start = Date.now();
                        const duration = 1000;
                        intervalRef.current = setInterval(() => {
                            const elapsed = Date.now() - start;
                            const pct = Math.max(0, 100 - (elapsed / duration) * 100);
                            setProgress(pct);
                            if (elapsed >= duration) {
                                clearInterval(intervalRef.current!);
                                handleClose();
                            }
                        }, 60);
                    }
                });
            });
        }

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [show, type]);

    function handleClose() {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setClosing(true);
        setTimeout(() => {
            setMounted(false);
            onClose();
        }, 350);
    }

    if (!show && !mounted) return null;

    return (
        <>
            {/* keyframes สำหรับ confetti และ ripple */}
            <style>{`
                @keyframes ring-pop {
                    0%   { transform: scale(0); opacity: 1; }
                    60%  { transform: scale(1.6); opacity: 0.5; }
                    100% { transform: scale(2.4); opacity: 0; }
                }
                @keyframes confetti-fly {
                    0%   { opacity: 1; transform: translate(0,0) rotate(0deg) scale(1); }
                    100% { opacity: 0; transform: translate(var(--tx), var(--ty)) rotate(var(--rot)) scale(0.3); }
                }
                @keyframes draw-check {
                    to { stroke-dashoffset: 0; }
                }
            `}</style>

            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">

                {/* Backdrop */}
                <div
                    className="absolute inset-0 backdrop-blur-[3px] transition-opacity duration-300"
                    style={{ background: "rgba(15,23,42,0.5)", opacity: closing ? 0 : 1 }}
                    onClick={handleClose}
                />

                {/* Confetti layer */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
                    {confetti.map((c) => (
                        <div
                            key={c.id}
                            className="absolute w-2 h-2 rounded-sm"
                            style={{
                                background: c.color,
                                animationDelay: `${c.delay}s`,
                                animation: "confetti-fly 0.9s cubic-bezier(.22,1,.36,1) forwards",
                                ["--tx" as string]: `${c.tx}px`,
                                ["--ty" as string]: `${c.ty}px`,
                                ["--rot" as string]: `${c.rot}deg`,
                            }}
                        />
                    ))}
                </div>

                {/* Modal card */}
                <div
                    className="relative w-full max-w-sm text-center bg-white rounded-[2rem] overflow-hidden"
                    style={{
                        padding: "2.5rem 2rem 2rem",
                        border: "0.5px solid rgba(0,0,0,0.08)",
                        boxShadow: "0 24px 64px rgba(0,0,0,0.14), 0 2px 8px rgba(0,0,0,0.08)",
                        transform: closing
                            ? "scale(0.88) translateY(24px)"
                            : mounted
                                ? "scale(1) translateY(0)"
                                : "scale(0.88) translateY(24px)",
                        opacity: closing ? 0 : mounted ? 1 : 0,
                        transition: "transform 0.45s cubic-bezier(.34,1.56,.64,1), opacity 0.35s ease",
                    }}
                >
                    {/* Icon ring */}
                    <div
                        className="mx-auto mb-5 rounded-full flex items-center justify-center relative"
                        style={{
                            width: 72,
                            height: 72,
                            background: isSuccess ? "#dcfce7" : "#fee2e2",
                        }}
                    >
                        {/* Ripple ring */}
                        <span
                            className="absolute inset-0 rounded-full"
                            style={{
                                background: isSuccess ? "#bbf7d0" : "#fecaca",
                                animation: popped
                                    ? "ring-pop 0.6s cubic-bezier(.22,1,.36,1) forwards"
                                    : "none",
                            }}
                        />

                        {/* SVG icon with draw animation */}
                        <svg
                            width="36"
                            height="36"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={isSuccess ? "#16a34a" : "#dc2626"}
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ position: "relative", zIndex: 1 }}
                        >
                            {isSuccess ? (
                                <polyline
                                    points="20 6 9 17 4 12"
                                    style={{
                                        strokeDasharray: 30,
                                        strokeDashoffset: drawn ? 0 : 30,
                                        transition: "stroke-dashoffset 0.5s cubic-bezier(.22,1,.36,1) 0.2s",
                                    }}
                                />
                            ) : (
                                <>
                                    <line
                                        x1="18" y1="6" x2="6" y2="18"
                                        style={{
                                            strokeDasharray: 20,
                                            strokeDashoffset: drawn ? 0 : 20,
                                            transition: "stroke-dashoffset 0.3s ease 0.15s",
                                        }}
                                    />
                                    <line
                                        x1="6" y1="6" x2="18" y2="18"
                                        style={{
                                            strokeDasharray: 20,
                                            strokeDashoffset: drawn ? 0 : 20,
                                            transition: "stroke-dashoffset 0.3s ease 0.3s",
                                        }}
                                    />
                                </>
                            )}
                        </svg>
                    </div>

                    {/* Title */}
                    <h3
                        className="text-2xl font-bold mb-2"
                        style={{
                            color: isSuccess ? "#15803d" : "#b91c1c",
                            letterSpacing: "-0.01em",
                        }}
                    >
                        {isSuccess ? "สำเร็จ!" : "เกิดข้อผิดพลาด"}
                    </h3>

                    {/* Message */}
                    <p className="text-slate-500 font-medium text-sm leading-relaxed mb-2">
                        {message}
                    </p>

                    {/* Error dismiss button */}
                    {!isSuccess && (
                        <button
                            onClick={handleClose}
                            className="mt-4 w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold transition-colors active:scale-[.97]"
                        >
                            ปิด
                        </button>
                    )}

                    {/* Success progress bar */}
                    {isSuccess && (
                        <div
                            className="absolute bottom-0 left-0 right-0 overflow-hidden"
                            style={{ height: 4, background: "#f0fdf4" }}
                        >
                            <div
                                style={{
                                    height: "100%",
                                    width: `${progress}%`,
                                    background: "linear-gradient(90deg, #4ade80, #16a34a)",
                                    transition: "width 0.06s linear",
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}