import React, { createContext, useContext, useEffect, useState } from 'react';

export interface CartProduct { id: number; name: string; image: string; affiliateLink: string; price: number; cashbackAmount: number; }

interface CartContextType {
  items: CartProduct[];
  addItem: (product: CartProduct) => void;
  removeItem: (id: number) => void;
  isInCart: (id: number) => boolean;
}

const CartContext = createContext<CartContextType | null>(null);
const storageKey = 'cashback-shopee-cart';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartProduct[]>(() => JSON.parse(localStorage.getItem(storageKey) || '[]'));
  useEffect(() => localStorage.setItem(storageKey, JSON.stringify(items)), [items]);
  const addItem = (product: CartProduct) => setItems(current => current.some(item => item.id === product.id) ? current : [...current, product]);
  const removeItem = (id: number) => setItems(current => current.filter(item => item.id !== id));
  return <CartContext.Provider value={{ items, addItem, removeItem, isInCart: id => items.some(item => item.id === id) }}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
