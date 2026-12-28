import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { commerceApi } from '../api/endpoints';
import { useAuth } from './AuthContext';
import { useLanguage } from './LanguageContext';
import { useToast } from './ToastContext';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { currentLang } = useLanguage();
  const { showToast } = useToast();

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [favoritesLoading, setFavoritesLoading] = useState(false);

  const loadServerFavorites = useCallback(async () => {
    setFavoritesLoading(true);
    try {
      const list = await commerceApi.favorites(currentLang);
      setFavorites(Array.isArray(list) ? list : []);
    } catch {
      // keep existing state on transient error
    } finally {
      setFavoritesLoading(false);
    }
  }, [currentLang]);

  useEffect(() => {
    if (isAuthenticated) {
      loadServerFavorites();
    } else {
      try {
        const saved = localStorage.getItem('favorites');
        setFavorites(saved ? JSON.parse(saved) : []);
      } catch {
        setFavorites([]);
      }
    }
  }, [isAuthenticated, loadServerFavorites]);

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem('favorites', JSON.stringify(favorites));
    }
  }, [favorites, isAuthenticated]);

  const toggleFavorite = async (product) => {
    if (isAuthenticated) {
      try {
        const res = await commerceApi.toggleFavorite(product.id);
        setFavorites((prev) => {
          if (res.favorited) {
            return prev.some((i) => i.id === product.id) ? prev : [...prev, product];
          }
          return prev.filter((i) => i.id !== product.id);
        });
      } catch (err) {
        showToast(err.message || 'Не удалось обновить избранное', 'error');
      }
      return;
    }

    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        return prev.filter((item) => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const isFavorite = (productId) => favorites.some((item) => item.id === productId);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        favoritesLoading,
        toggleFavorite,
        isFavorite,
        reloadFavorites: loadServerFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);
