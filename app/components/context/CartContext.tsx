"use client";
import React, { createContext, useContext, useState, useMemo } from "react";

interface CartItem {
    id: string; 
    menuId: string; 
    name: string;
    price: number;
    quantity: number;
    options_text: string;
    note: string;
}

interface CartContextType {
    cart: CartItem[];
    addToCart: (item: CartItem) => void;
    removeFromCart: (cartItemId: string) => void; 
    updateQuantity: (cartItemId: string, newQuantity: number) => void; 
    clearCart: () => void;
    totalItems: number;
    totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>([]);

    const addToCart = (newItem: CartItem) => {
        setCart((prev) => {
            const existingIndex = prev.findIndex(
                (item) =>
                    item.menuId === newItem.menuId &&
                    item.options_text === newItem.options_text &&
                    item.note === newItem.note
            );

            if (existingIndex > -1) {
                const updatedCart = [...prev];
                updatedCart[existingIndex] = {
                    ...updatedCart[existingIndex],
                    quantity: updatedCart[existingIndex].quantity + newItem.quantity
                };
                return updatedCart;
            }

            return [...prev, newItem];
        });
    };

    // ✅ ฟังก์ชันใหม่: ลบรายการออกจากตะกร้า
    const removeFromCart = (cartItemId: string) => {
        setCart((prev) => prev.filter((item) => item.id !== cartItemId));
    };

    // ✅ ฟังก์ชันใหม่: อัปเดตจำนวนสินค้า (+ / -)
    const updateQuantity = (cartItemId: string, newQuantity: number) => {
        if (newQuantity <= 0) {
            removeFromCart(cartItemId); 
            return;
        }
        setCart((prev) =>
            prev.map((item) =>
                item.id === cartItemId ? { ...item, quantity: newQuantity } : item
            )
        );
    };

    const clearCart = () => {
        setCart([]);
    };

    const totalItems = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
    const totalPrice = useMemo(() => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0), [cart]);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error("useCart must be used within a CartProvider");
    return context;
};