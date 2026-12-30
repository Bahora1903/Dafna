const LOCALE_MAP = {
  ru: 'ru-RU',
  uz: 'uz-UZ',
  en: 'en-US',
};

export function getDateLocale(lang) {
  return LOCALE_MAP[lang] || 'ru-RU';
}

export function translateOrderStatus(status, t) {
  if (!status) return '';
  const key = `status_${status}`;
  const translated = t(key);
  return translated !== key ? translated : status;
}

export function translateProductStatus(status, t) {
  if (!status) return '';
  const key = `product_status_${status}`;
  const translated = t(key);
  return translated !== key ? translated : status;
}

export function translateRole(role, t) {
  if (!role) return '';
  const key = `role_${role}`;
  const translated = t(key);
  return translated !== key ? translated : role;
}

export function translateCategory(catKey, fallbackName, t) {
  if (!catKey) return fallbackName || '';
  const key = `cat_${catKey}`;
  const translated = t(key);
  return translated !== key ? translated : fallbackName || catKey;
}

export function translateEta(eta, shippingMethod, t) {
  const byMethod = {
    pickup: 'eta_pickup_today',
    express: 'eta_1_day',
    regional: 'eta_2_3_days',
    standard: 'eta_3_days',
  };
  if (shippingMethod && byMethod[shippingMethod]) {
    return t(byMethod[shippingMethod]);
  }
  const byText = {
    'Pickup Today': 'eta_pickup_today',
    '1 Day': 'eta_1_day',
    '2-3 Days': 'eta_2_3_days',
    'Within 3 Days': 'eta_3_days',
  };
  if (eta && byText[eta]) {
    return t(byText[eta]);
  }
  return eta || '';
}

export function translateAddressTag(tag, t) {
  const map = {
    Home: 'tag_home',
    Office: 'tag_office',
    Cottage: 'tag_cottage',
  };
  return map[tag] ? t(map[tag]) : tag;
}

export function translateCity(city, t) {
  const map = {
    'Tashkent City': 'city_tashkent',
    'Samarkand Region': 'city_samarkand',
    'Bukhara Region': 'city_bukhara',
    'Andijan Region': 'city_andijan',
    'Fergana Region': 'city_fergana',
    'Namangan Region': 'city_namangan',
  };
  return map[city] ? t(map[city]) : city;
}
