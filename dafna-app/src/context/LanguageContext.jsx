import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { translations } from '../data/translations';

const LanguageContext = createContext();
const SUPPORTED_LANGS = Object.keys(translations);
const DEFAULT_LANG = 'ru';

function getInitialLanguage() {
  try {
    const saved = localStorage.getItem('language');
    if (saved && SUPPORTED_LANGS.includes(saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_LANG;
}

export const LanguageProvider = ({ children }) => {
  const [currentLang, setCurrentLang] = useState(getInitialLanguage);

  const t = useCallback(
    (key, vars = null) => {
      const dict = translations[currentLang] || translations[DEFAULT_LANG];
      const fallbackDict = translations[DEFAULT_LANG] || {};
      let value =
        dict[key] !== undefined
          ? dict[key]
          : fallbackDict[key] !== undefined
          ? fallbackDict[key]
          : key;
      if (vars && typeof value === 'string') {
        Object.entries(vars).forEach(([k, v]) => {
          value = value.replaceAll(`{${k}}`, String(v ?? ''));
        });
      }
      return value;
    },
    [currentLang]
  );

  useEffect(() => {
    try {
      localStorage.setItem('language', currentLang);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = currentLang;
    document.title = t('page_title');
  }, [currentLang, t]);

  const selectLanguage = useCallback((lang) => {
    if (SUPPORTED_LANGS.includes(lang)) {
      setCurrentLang(lang);
    }
  }, []);

  return (
    <LanguageContext.Provider value={{ currentLang, selectLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
