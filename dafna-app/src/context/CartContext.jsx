import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1, color = '') => {
    setCartItems(prev => {
      const existingIdx = prev.findIndex(item => item.id === product.id && item.color === color);
      if (existingIdx > -1) {
        const next = [...prev];
        next[existingIdx].quantity += quantity;
        return next;
      } else {
        return [...prev, { ...product, quantity, color: color || product.colors[0] }];
      }
    });
  };

  const removeFromCart = (productId, color = '') => {
    setCartItems(prev => prev.filter(item => !(item.id === productId && item.color === color)));
  };

  const updateQuantity = (productId, color = '', quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, color);
      return;
    }
    setCartItems(prev => prev.map(item => {
      if (item.id === productId && item.color === color) {
        return { ...item, quantity };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
