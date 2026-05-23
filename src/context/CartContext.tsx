import React, { createContext, useContext, useState, useEffect } from 'react';
import { OrderItem, Product } from '../types';

interface CartContextType {
  items: OrderItem[];
  addItem: (product: Product, quantity: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<OrderItem[]>(() => {
    const saved = localStorage.getItem('wholesale_link_cart');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('wholesale_link_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (product: Product, quantity: number) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === product.productId);
      const safeMoq = Math.max(1, product.moq || 1);
      const safeStock = Math.max(0, product.stock || 0);
      const requestedQuantity = Math.max(safeMoq, quantity);

      if (existing) {
        return prev.map(i => {
          if (i.productId !== product.productId) return i;
          const next = i.quantity + requestedQuantity;
          return { ...i, quantity: safeStock > 0 ? Math.min(next, safeStock) : next };
        });
      }
      return [...prev, {
        productId: product.productId,
        supplierId: product.supplierId,
        name: product.name,
        price: product.price,
        quantity: safeStock > 0 ? Math.min(requestedQuantity, safeStock) : requestedQuantity,
        unit: product.unit,
        image: product.images?.[0],
        moq: safeMoq,
        stock: safeStock,
      }];
    });
  };

  const removeItem = (productId: string) => {
    setItems(prev => prev.filter(i => i.productId !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setItems(prev => prev.map(i => {
      if (i.productId !== productId) return i;
      const minQty = Math.max(1, i.moq || 1);
      const maxQty = i.stock && i.stock > 0 ? i.stock : Number.POSITIVE_INFINITY;
      const nextQty = Math.max(minQty, Math.min(quantity, maxQty));
      return { ...i, quantity: nextQty };
    }));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
