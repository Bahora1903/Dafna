import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { commerceApi } from '../api/endpoints';
import { useAuth } from './AuthContext';
import { useLanguage } from './LanguageContext';
import { useToast } from './ToastContext';

const CartContext = createContext();

function normalizeServerCart(data) {
  return (data?.items || []).map((entry) => ({
    ...entry.product,
    cartItemId: entry.id,
    id: entry.product_id,
    color: entry.color,
    quantity: entry.quantity,
    price: entry.unit_price,
  }));
}

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { currentLang } = useLanguage();
  const { showToast } = useToast();

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartLoading, setCartLoading] = useState(false);

  const loadServerCart = useCallback(async () => {
    setCartLoading(true);
    try {
      const data = await commerceApi.cart(currentLang);
      setCartItems(normalizeServerCart(data));
    } catch {
      // keep current state on transient error
    } finally {
      setCartLoading(false);
    }
  }, [currentLang]);

  useEffect(() => {
    let active = true;
    const syncAndLoad = async () => {
      if (!isAuthenticated) {
        try {
          const saved = localStorage.getItem('cart');
          if (active) setCartItems(saved ? JSON.parse(saved) : []);
        } catch {
          if (active) setCartItems([]);
        }
        return;
      }

      // One-time merge of guest cart items into server cart on login
      let guestItems = [];
      try {
        const saved = localStorage.getItem('cart');
        guestItems = saved ? JSON.parse(saved) : [];
      } catch {
        guestItems = [];
      }

      if (Array.isArray(guestItems) && guestItems.length > 0) {
        for (const item of guestItems) {
          if (!item?.id || !item?.quantity) continue;
          try {
            await commerceApi.addCartItem(
              {
                product_id: item.id,
                color: item.color || '',
                quantity: Math.max(1, Number(item.quantity) || 1),
              },
              currentLang
            );
          } catch {
            // skip invalid/deleted guest items
          }
        }
        localStorage.removeItem('cart');
      }

      if (active) await loadServerCart();
    };

    syncAndLoad();
    return () => {
      active = false;
    };
  }, [isAuthenticated, currentLang, loadServerCart]);

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem('cart', JSON.stringify(cartItems));
    }
  }, [cartItems, isAuthenticated]);

  const addToCart = async (product, quantity = 1, color = '') => {
    const resolvedColor = color || product.colors?.[0] || '';
    if (isAuthenticated) {
      try {
        const data = await commerceApi.addCartItem(
          { product_id: product.id, color: resolvedColor, quantity },
          currentLang
        );
        setCartItems(normalizeServerCart(data));
      } catch (err) {
        showToast(err.message || 'Не удалось добавить товар в корзину', 'error');
      }
      return;
    }

    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.id === product.id && item.color === resolvedColor
      );
      if (existingIdx > -1) {
        const next = [...prev];
        next[existingIdx] = { ...next[existingIdx], quantity: next[existingIdx].quantity + quantity };
        return next;
      }
      return [...prev, { ...product, quantity, color: resolvedColor }];
    });
  };

  const removeFromCart = async (productId, color = '', cartItemId = null) => {
    if (isAuthenticated) {
      const target = cartItems.find(
        (i) => (cartItemId && i.cartItemId === cartItemId) || (i.id === productId && i.color === color)
      );
      if (target?.cartItemId) {
        try {
          const data = await commerceApi.deleteCartItem(target.cartItemId, currentLang);
          setCartItems(normalizeServerCart(data));
        } catch (err) {
          showToast(err.message || 'Ошибка удаления из корзины', 'error');
        }
        return;
      }
    }
    setCartItems((prev) =>
      prev.filter((item) => !(item.id === productId && item.color === color))
    );
  };

  const updateQuantity = async (productId, color = '', quantity, cartItemId = null) => {
    if (quantity <= 0) {
      await removeFromCart(productId, color, cartItemId);
      return;
    }
    if (isAuthenticated) {
      const target = cartItems.find(
        (i) => (cartItemId && i.cartItemId === cartItemId) || (i.id === productId && i.color === color)
      );
      if (target?.cartItemId) {
        try {
          const data = await commerceApi.updateCartItem(target.cartItemId, quantity, currentLang);
          setCartItems(normalizeServerCart(data));
        } catch (err) {
          showToast(err.message || 'Ошибка обновления количества', 'error');
        }
        return;
      }
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId && item.color === color ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        await commerceApi.clearCart();
      } catch {
        // ignore if already empty
      }
    }
    setCartItems([]);
    localStorage.removeItem('cart');
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartLoading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        reloadCart: loadServerCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
