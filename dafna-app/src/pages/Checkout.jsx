import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { resolveImageUrl } from '../api/client';
import { commerceApi, ordersApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { translateCity } from '../utils/i18nHelpers';

const CITY_OPTIONS = [
  'Tashkent City',
  'Samarkand Region',
  'Bukhara Region',
  'Andijan Region',
  'Fergana Region',
  'Namangan Region',
];

export default function Checkout() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { cartItems, removeFromCart, cartTotal, clearCart } = useCart();

  const nameParts = (user?.name || '').trim().split(/\s+/);
  const [formData, setFormData] = useState({
    firstName: nameParts[0] || '',
    lastName: nameParts.slice(1).join(' ') || '',
    phone: user?.phone || '',
    email: user?.email || '',
    city: 'Tashkent City',
    street: '',
    house: '',
    entrance: '',
    floor: '',
    apartment: '',
    intercom: '',
    notes: '',
  });
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [pickupPoints, setPickupPoints] = useState([]);
  const [pickupPoint, setPickupPoint] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('click');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState(null);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!user) return;
    const parts = (user.name || '').trim().split(/\s+/);
    setFormData((prev) => ({
      ...prev,
      firstName: prev.firstName || parts[0] || '',
      lastName: prev.lastName || parts.slice(1).join(' ') || '',
      phone: prev.phone || user.phone || '',
      email: prev.email || user.email || '',
    }));
  }, [user]);

  useEffect(() => {
    commerceApi
      .pickupPoints()
      .then((pts) => {
        const list = Array.isArray(pts) ? pts : [];
        setPickupPoints(list);
        if (list.length > 0) setPickupPoint(list[0].name);
      })
      .catch(() => {});
  }, []);

  const getShippingCost = () => {
    if (shippingMethod === 'pickup') return 0;
    if (shippingMethod === 'express') return 50;
    if (shippingMethod === 'regional') return 100;
    return cartItems.length > 0 ? 20 : 0;
  };

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    try {
      const res = await commerceApi.validatePromo(promoCode.trim(), cartTotal);
      if (res.valid) {
        setDiscountPercent(res.discount_percent);
        setAppliedPromoCode(res.code);
        setAppliedPromo(`${res.code} (${res.discount_percent}%)`);
        setPromoCode('');
        showToast(t('promo_applied', { code: res.code, percent: res.discount_percent }), 'success');
      } else {
        showToast(t('promo_invalid'), 'warning');
      }
    } catch (err) {
      showToast(err.message || t('err_promo'), 'error');
    }
  };

  const shippingCost = getShippingCost();
  const discountAmount = cartTotal * (discountPercent / 100);
  const totalAmount = Math.max(0, cartTotal - discountAmount) + shippingCost;

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    setSubmitError('');

    if (user?.role !== 'user') {
      const msg = t('err_checkout_user_only');
      setSubmitError(msg);
      showToast(msg, 'warning');
      return;
    }

    if (shippingMethod !== 'pickup') {
      if (
        !formData.firstName ||
        !formData.lastName ||
        !formData.phone ||
        !formData.email ||
        !formData.street ||
        !formData.house ||
        !formData.apartment
      ) {
        setSubmitError(t('err_checkout_address_fields'));
        return;
      }
    } else if (!formData.firstName || !formData.lastName || !formData.phone || !formData.email) {
      setSubmitError(t('err_checkout_contact_fields'));
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await ordersApi.create({
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        shipping_method: shippingMethod,
        pickup_point: shippingMethod === 'pickup' ? pickupPoint : null,
        city: shippingMethod === 'pickup' ? null : formData.city,
        street: shippingMethod === 'pickup' ? null : formData.street.trim(),
        house: shippingMethod === 'pickup' ? null : formData.house.trim(),
        entrance: shippingMethod === 'pickup' ? null : formData.entrance.trim() || null,
        floor: shippingMethod === 'pickup' ? null : formData.floor.trim() || null,
        apartment: shippingMethod === 'pickup' ? null : formData.apartment.trim(),
        intercom: shippingMethod === 'pickup' ? null : formData.intercom.trim() || null,
        notes: formData.notes.trim() || null,
        payment_method: paymentMethod,
        promo_code: appliedPromoCode,
        items: cartItems.map((item) => ({
          product_id: item.id,
          color: item.color || '',
          quantity: item.quantity,
        })),
      });

      const fullAddress =
        shippingMethod === 'pickup'
          ? pickupPoint
          : [
              translateCity(formData.city, t),
              formData.street,
              formData.house ? t('address_house_short', { house: formData.house }) : '',
              formData.apartment ? t('address_apt_short', { apt: formData.apartment }) : '',
            ]
              .filter(Boolean)
              .join(', ');

      await clearCart();
      showToast(t('order_created_toast', { orderNum: order.order_num }), 'success');
      navigate(
        `/confirmed?orderId=${encodeURIComponent(order.order_num)}&name=${encodeURIComponent(
          order.first_name
        )}&address=${encodeURIComponent(fullAddress)}&method=${encodeURIComponent(shippingMethod)}`
      );
    } catch (err) {
      const errText = err.message || t('err_checkout_submit');
      setSubmitError(errText);
      showToast(errText, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      <div className="flex flex-wrap gap-2 text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-80 mb-6 sm:mb-8">
        <Link to="/" className="hover:text-primary">{t('home_link')}</Link>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{t('checkout_title')}</span>
      </div>

      <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white mb-8">
        {t('checkout_title')}
      </h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl space-y-4 shadow-sm">
          <span className="material-symbols-outlined text-light-text-secondary text-6xl">shopping_basket</span>
          <h3 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">{t('empty_cart')}</h3>
          <p className="text-xs text-light-text-secondary">{t('add_furniture')}</p>
          <Link to="/catalog" className="inline-block bg-primary text-white py-3 px-8 rounded-lg font-bold text-sm shadow-md">
            {t('continue_shopping')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form onSubmit={handleCheckoutSubmit} className="lg:col-span-7 space-y-8">
            <div className="bg-white dark:bg-dark-card p-4 sm:p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
              <h3 className="font-manrope font-bold text-base pb-3 border-b border-light-border/60 dark:border-dark-border/40 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">1</span>
                {t('contact_info')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-light-text-secondary">{t('first_name')} *</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full p-3 mt-1 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">{t('last_name')} *</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full p-3 mt-1 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">{t('phone_number')} *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-3 mt-1 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">{t('email_label')} *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-3 mt-1 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-dark-card p-4 sm:p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
              <h3 className="font-manrope font-bold text-base pb-3 border-b border-light-border/60 dark:border-dark-border/40 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">2</span>
                {t('delivery_method')}
              </h3>

              <div className="space-y-3">
                {[
                  { id: 'standard', title: t('shipping_standard'), desc: t('shipping_standard_desc'), price: 20 },
                  { id: 'express', title: t('shipping_express'), desc: t('shipping_express_desc'), price: 50 },
                  { id: 'regional', title: t('shipping_regional'), desc: t('shipping_regional_desc'), price: 100 },
                  { id: 'pickup', title: t('shipping_pickup'), desc: t('shipping_pickup_desc'), price: 0 },
                ].map((method) => (
                  <label
                    key={method.id}
                    className={`flex items-start gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      shippingMethod === method.id
                        ? 'border-primary bg-primary/5'
                        : 'border-light-border dark:border-dark-border'
                    }`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === method.id}
                      onChange={() => setShippingMethod(method.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 text-xs">
                      <div className="flex flex-wrap justify-between gap-2 font-bold mb-1">
                        <span>{method.title}</span>
                        <span className="text-primary">{method.price === 0 ? t('free_shipping') : `$${method.price}`}</span>
                      </div>
                      <p className="text-light-text-secondary">{method.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              <div className="space-y-4 pt-4 border-t border-light-border/60 dark:border-dark-border/40 text-xs">
                {shippingMethod === 'pickup' ? (
                  <div className="space-y-2.5">
                    {pickupPoints.map((pt) => (
                      <label
                        key={pt.id}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer ${
                          pickupPoint === pt.name ? 'border-primary bg-primary/10 font-bold' : 'border-light-border dark:border-dark-border'
                        }`}
                      >
                        <input
                          type="radio"
                          name="pickup_point"
                          checked={pickupPoint === pt.name}
                          onChange={() => setPickupPoint(pt.name)}
                        />
                        <span>{pt.name}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-light-text-secondary">{t('city_region')} *</label>
                        <select
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          className="w-full p-3 mt-1 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg"
                        >
                          {CITY_OPTIONS.map((city) => (
                            <option key={city} value={city}>
                              {translateCity(city, t)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="font-bold text-light-text-secondary">{t('district_street')} *</label>
                        <input
                          type="text"
                          required
                          value={formData.street}
                          onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                          className="w-full p-3 mt-1 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
                      <input placeholder={`${t('house_no')} *`} required value={formData.house} onChange={(e) => setFormData({ ...formData, house: e.target.value })} className="min-w-0 p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg" />
                      <input placeholder={t('entrance')} value={formData.entrance} onChange={(e) => setFormData({ ...formData, entrance: e.target.value })} className="min-w-0 p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg" />
                      <input placeholder={t('floor')} value={formData.floor} onChange={(e) => setFormData({ ...formData, floor: e.target.value })} className="min-w-0 p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg" />
                      <input placeholder={`${t('apartment')} *`} required value={formData.apartment} onChange={(e) => setFormData({ ...formData, apartment: e.target.value })} className="min-w-0 p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg" />
                      <input placeholder={t('intercom')} value={formData.intercom} onChange={(e) => setFormData({ ...formData, intercom: e.target.value })} className="min-w-0 col-span-2 sm:col-span-1 p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg" />
                    </div>
                  </>
                )}
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder={t('delivery_notes_placeholder')}
                  className="w-full p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg h-20"
                />
              </div>
            </div>

            <div className="bg-white dark:bg-dark-card p-4 sm:p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
              <h3 className="font-manrope font-bold text-base pb-3 border-b border-light-border/60 dark:border-dark-border/40 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">3</span>
                {t('payment_method')}
              </h3>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  { id: 'click', label: 'CLICK' },
                  { id: 'payme', label: 'Payme' },
                  { id: 'uzcard', label: 'Card / Humo' },
                ].map((pay) => (
                  <button
                    key={pay.id}
                    type="button"
                    onClick={() => setPaymentMethod(pay.id)}
                    className={`py-3 px-1.5 sm:px-3 min-h-[44px] rounded-xl border-2 font-bold text-[11px] sm:text-xs transition-all ${
                      paymentMethod === pay.id
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-light-border dark:border-dark-border'
                    }`}
                  >
                    {pay.label}
                  </button>
                ))}
              </div>
            </div>

            {submitError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-500 text-xs font-bold">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary hover:bg-primary-hover disabled:bg-slate-400 text-white py-4 rounded-xl font-bold shadow-lg text-sm transition-all flex items-center justify-center gap-2"
            >
              {isSubmitting && <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>}
              <span>{t('confirm_order')}</span>
            </button>
          </form>

          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-36 xl:top-40 min-w-0">
            <div className="bg-white dark:bg-dark-card p-4 sm:p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
              <h3 className="font-manrope font-bold text-base pb-3 border-b border-light-border/60 dark:border-dark-border/40">
                {t('cart_title')}
              </h3>
              <div className="space-y-4 max-h-60 overflow-y-auto">
                {cartItems.map((item) => (
                  <div
                    key={`${item.id}-${item.color}`}
                    className="flex gap-3 justify-between items-center text-xs pb-3 border-b border-light-border/50 last:border-0"
                  >
                    <img src={resolveImageUrl(item.image)} alt={item.name} className="w-12 h-12 object-cover rounded-lg" />
                    <div className="flex-1">
                      <h4 className="font-bold line-clamp-1">{item.name || t(`${item.id}_name`)}</h4>
                      <span className="text-light-text-secondary">
                        {item.color} ×{item.quantity}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold block text-primary">${(Number(item.price) * item.quantity).toFixed(2)}</span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id, item.color, item.cartItemId)}
                        className="text-[10px] text-red-500 font-bold hover:underline"
                      >
                        {t('remove')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-light-border dark:border-dark-border">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder={`${t('promo_code')} (DAFNA15)`}
                  className="flex-1 min-w-0 text-xs p-2.5 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="bg-primary text-white px-4 py-2.5 rounded-lg font-bold text-xs whitespace-nowrap"
                >
                  {t('apply')}
                </button>
              </div>
              {appliedPromo && <div className="text-xs text-green-600 font-bold">{appliedPromo}</div>}
            </div>

            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-3 shadow-sm text-xs">
              <div className="flex justify-between text-light-text-secondary">
                <span>{t('subtotal')}</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              {discountPercent > 0 && (
                <div className="flex justify-between text-green-600 font-bold">
                  <span>{t('discount')}</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-light-text-secondary">
                <span>{t('shipping_fee')}</span>
                <span>${shippingCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-3 border-t border-light-border/60 dark:border-dark-border/40">
                <span>{t('total')}</span>
                <span className="text-primary font-extrabold">${totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
