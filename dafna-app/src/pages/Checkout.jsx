import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { sendTelegramOrder } from '../services/telegramService';

export default function Checkout() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { cartItems, removeFromCart, cartTotal, clearCart } = useCart();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    city: 'Tashkent City',
    street: '',
    house: '',
    entrance: '',
    floor: '',
    apartment: '',
    intercom: '',
    notes: ''
  });
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [pickupPoint, setPickupPoint] = useState("Tashkent, Chilonzor, Qatortol 15 (Showroom Dafna)");
  const [paymentMethod, setPaymentMethod] = useState('click');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const pickupPoints = [
    "Tashkent, Chilonzor, Qatortol 15 (Showroom Dafna)",
    "Tashkent, Yunusobod, Amir Temur ko'chasi 108",
    "Samarqand, Mirzo Ulug'bek ko'chasi 45",
    "Buxoro, B. Naqshband ko'chasi 12"
  ];

  const getShippingCost = () => {
    if (shippingMethod === 'pickup') return 0;
    if (shippingMethod === 'express') return 50;
    if (shippingMethod === 'regional') return 100;
    return cartItems.length > 0 ? 20 : 0;
  };

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'DAFNA15') {
      setDiscountPercent(15);
      setAppliedPromo('DAFNA15 (15%)');
      setPromoCode('');
    } else {
      alert("Invalid promo code. Try DAFNA15");
    }
  };

  const shippingCost = getShippingCost();
  const discountAmount = cartTotal * (discountPercent / 100);
  const totalAmount = cartTotal - discountAmount + shippingCost;

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    setSubmitError('');

    // Check required fields based on shipping method
    if (shippingMethod !== 'pickup') {
      if (!formData.firstName || !formData.lastName || !formData.phone || !formData.email || !formData.street || !formData.house || !formData.apartment) {
        alert("Пожалуйста, заполните все обязательные поля адреса!");
        return;
      }
    } else {
      if (!formData.firstName || !formData.lastName || !formData.phone || !formData.email) {
        alert("Пожалуйста, заполните контактные данные!");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const randomId = Math.floor(10000 + Math.random() * 90000);
      const orderNum = `AZ-${randomId}`;

      const localizedCartItems = cartItems.map(item => ({
        ...item,
        name: t(`${item.id}_name`) !== `${item.id}_name` ? t(`${item.id}_name`) : item.name
      }));

      const response = await sendTelegramOrder({
        formData,
        cartItems: localizedCartItems,
        shippingMethod,
        shippingCost,
        paymentMethod,
        totalAmount,
        orderNum,
        pickupPoint
      });

      if (response.success) {
        alert("Заказ успешно оформлен!");
        
        const fullAddress = shippingMethod === 'pickup' 
          ? pickupPoint 
          : [
              formData.city, 
              formData.street, 
              formData.house ? `Дом ${formData.house}` : '', 
              formData.apartment ? `кв. ${formData.apartment}` : ''
            ].filter(Boolean).join(', ');

        const deliveryTime = shippingMethod === 'pickup' 
          ? 'Pickup Today' 
          : shippingMethod === 'express' 
          ? '1 Day' 
          : shippingMethod === 'regional' 
          ? '2-3 Days' 
          : 'Within 3 Days';

        clearCart();
        setFormData({
          firstName: '',
          lastName: '',
          phone: '',
          email: '',
          city: 'Tashkent City',
          street: '',
          house: '',
          entrance: '',
          floor: '',
          apartment: '',
          intercom: '',
          notes: ''
        });

        navigate(`/confirmed?orderId=${orderNum}&name=${encodeURIComponent(formData.firstName || 'Customer')}&address=${encodeURIComponent(fullAddress)}&shipping=${encodeURIComponent(deliveryTime)}`);
      } else {
        const errText = response.error || 'Произошла ошибка при отправке заказа';
        setSubmitError(errText);
        alert(`Ошибка при отправке заказа: ${errText}. Попробуйте ещё раз.`);
      }
    } catch (err) {
      console.error(err);
      setSubmitError('Произошла непредвиденная ошибка');
      alert('Произошла ошибка при отправке заказа. Пожалуйста, попробуйте еще раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      
      {/* Breadcrumbs */}
      <div className="flex gap-2 text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-80 mb-8">
        <Link to="/" className="hover:text-primary">{t('home_link')}</Link>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{t('checkout_title')}</span>
      </div>

      <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white mb-8">
        {t('checkout_title')}
      </h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl space-y-4 shadow-sm">
          <span className="material-symbols-outlined text-light-text-secondary dark:text-dark-primary text-6xl">shopping_basket</span>
          <h3 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">{t('empty_cart')}</h3>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">{t('add_furniture')}</p>
          <Link 
            to="/catalog"
            className="inline-block bg-primary hover:bg-primary-hover text-white py-3 px-8 rounded-lg font-bold text-sm shadow-md active:scale-95 transition-all"
          >
            {t('continue_shopping')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Form */}
          <form onSubmit={handleCheckoutSubmit} className="lg:col-span-7 space-y-8">
            
            {/* Step 1: Contact info */}
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
              <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white pb-3 border-b border-light-border/60 dark:border-dark-border/40 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary dark:text-dark-primary flex items-center justify-center font-bold text-xs">1</span>
                {t('contact_info')}
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('first_name')} *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('last_name')} *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('phone_number')} *</label>
                  <input 
                    type="tel" 
                    required 
                    placeholder="e.g. +998 90 123-45-67"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('email_label')} *</label>
                  <input 
                    type="email" 
                    required 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Shipping / Delivery */}
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
              <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white pb-3 border-b border-light-border/60 dark:border-dark-border/40 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary dark:text-dark-primary flex items-center justify-center font-bold text-xs">2</span>
                {t('delivery_method')}
              </h3>

              <div className="space-y-3">
                {[
                  { id: 'standard', title: t('shipping_standard'), desc: t('shipping_standard_desc'), price: 20 },
                  { id: 'express', title: t('shipping_express'), desc: t('shipping_express_desc'), price: 50 },
                  { id: 'regional', title: t('shipping_regional'), desc: t('shipping_regional_desc'), price: 100 },
                  { id: 'pickup', title: t('shipping_pickup'), desc: t('shipping_pickup_desc'), price: 0 }
                ].map((method) => (
                  <label 
                    key={method.id}
                    className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      shippingMethod === method.id 
                        ? 'border-primary bg-primary/5 dark:bg-white/5' 
                        : 'border-light-border dark:border-dark-border hover:bg-light-bg dark:hover:bg-dark-bg'
                    }`}
                  >
                    <input 
                      type="radio" 
                      name="shipping"
                      checked={shippingMethod === method.id}
                      onChange={() => setShippingMethod(method.id)}
                      className="mt-1 text-primary focus:ring-primary"
                    />
                    <div className="flex-1 text-xs">
                      <div className="flex justify-between font-bold text-light-text-main dark:text-white mb-1">
                        <span>{method.title}</span>
                        <span className="text-primary dark:text-dark-primary">
                          {method.price === 0 ? t('free_shipping') : `$${method.price}`}
                        </span>
                      </div>
                      <p className="text-light-text-secondary dark:text-dark-text-secondary opacity-90">{method.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              {/* Conditional Shipping destination parameters */}
              <div className="space-y-4 pt-4 border-t border-light-border/60 dark:border-dark-border/40">
                {shippingMethod === 'pickup' ? (
                  /* Pick-up point selector */
                  <div className="space-y-3">
                    <h4 className="font-bold text-xs uppercase text-light-text-secondary dark:text-dark-text-secondary tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-base text-primary">storefront</span>
                      {t('pickup_point_label')} *
                    </h4>
                    
                    <div className="grid grid-cols-1 gap-2.5">
                      {pickupPoints.map((point) => (
                        <label 
                          key={point}
                          className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                            pickupPoint === point 
                              ? 'border-primary bg-primary/10 dark:bg-white/10 font-bold text-light-text-main dark:text-white' 
                              : 'border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-secondary dark:text-dark-text-secondary hover:bg-white'
                          }`}
                        >
                          <input 
                            type="radio" 
                            name="pickup_point"
                            checked={pickupPoint === point}
                            onChange={() => setPickupPoint(point)}
                            className="text-primary focus:ring-primary"
                          />
                          <div className="flex items-center gap-2 text-xs">
                            <span className="material-symbols-outlined text-primary text-base shrink-0">location_on</span>
                            <span>{point}</span>
                          </div>
                        </label>
                      ))}
                    </div>

                    <div className="space-y-1 pt-2">
                      <label className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('delivery_notes')}</label>
                      <textarea 
                        value={formData.notes}
                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                        placeholder={t('delivery_notes_placeholder')}
                        className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary h-20 focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  /* Courier destination house address form */
                  <div className="space-y-4">
                    <h4 className="font-bold text-xs uppercase text-light-text-secondary dark:text-dark-text-secondary tracking-wider">
                      {t('detailed_destination')}
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('city_region')} *</label>
                        <select
                          value={formData.city}
                          onChange={(e) => setFormData({...formData, city: e.target.value})}
                          className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                        >
                          <option value="Tashkent City">Tashkent City</option>
                          <option value="Samarkand Region">Samarkand Region</option>
                          <option value="Bukhara Region">Bukhara Region</option>
                          <option value="Andijan Region">Andijan Region</option>
                          <option value="Fergana Region">Fergana Region</option>
                          <option value="Namangan Region">Namangan Region</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('district_street')} *</label>
                        <input 
                          type="text" 
                          required={shippingMethod !== 'pickup'}
                          placeholder="e.g. Chilonzor, Qatortol ko'chasi"
                          value={formData.street}
                          onChange={(e) => setFormData({...formData, street: e.target.value})}
                          className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('house_no')} *</label>
                        <input 
                          type="text" 
                          required={shippingMethod !== 'pickup'}
                          placeholder="e.g. 15"
                          value={formData.house}
                          onChange={(e) => setFormData({...formData, house: e.target.value})}
                          className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('entrance')}</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 2"
                          value={formData.entrance}
                          onChange={(e) => setFormData({...formData, entrance: e.target.value})}
                          className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('floor')}</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 4"
                          value={formData.floor}
                          onChange={(e) => setFormData({...formData, floor: e.target.value})}
                          className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('apartment')} *</label>
                        <input 
                          type="text" 
                          required={shippingMethod !== 'pickup'}
                          placeholder="e.g. 48"
                          value={formData.apartment}
                          onChange={(e) => setFormData({...formData, apartment: e.target.value})}
                          className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1 col-span-2 sm:col-span-1">
                        <label className="text-[10px] font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('intercom')}</label>
                        <input 
                          type="text" 
                          placeholder="e.g. *#43"
                          value={formData.intercom}
                          onChange={(e) => setFormData({...formData, intercom: e.target.value})}
                          className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-light-text-secondary dark:text-dark-text-secondary">{t('delivery_notes')}</label>
                      <textarea 
                        value={formData.notes}
                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                        placeholder={t('delivery_notes_placeholder')}
                        className="w-full text-xs p-3 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary h-20 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Payment */}
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
              <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white pb-3 border-b border-light-border/60 dark:border-dark-border/40 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary dark:text-dark-primary flex items-center justify-center font-bold text-xs">3</span>
                {t('payment_method')}
              </h3>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'click', label: 'CLICK' },
                  { id: 'payme', label: 'Payme' },
                  { id: 'uzcard', label: 'Card / Humo' }
                ].map((pay) => (
                  <button
                    key={pay.id}
                    type="button"
                    onClick={() => setPaymentMethod(pay.id)}
                    className={`py-3.5 rounded-xl border-2 font-bold text-xs transition-all ${
                      paymentMethod === pay.id 
                        ? 'border-primary bg-primary/10 text-primary' 
                        : 'border-light-border dark:border-dark-border bg-white dark:bg-dark-card text-light-text-main dark:text-white hover:bg-light-bg'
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
              className={`w-full ${
                isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-primary hover:bg-primary-hover active:scale-95'
              } text-white py-4 rounded-xl font-bold shadow-lg text-sm transition-all flex items-center justify-center gap-2`}
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                  <span>Отправка...</span>
                </>
              ) : (
                <span>{t('confirm_order')}</span>
              )}
            </button>
          </form>

          {/* Right Summary Column */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            
            {/* Products overview */}
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
              <h3 className="font-manrope font-bold text-base text-light-text-main dark:text-white pb-3 border-b border-light-border/60 dark:border-dark-border/40">
                {t('cart_title')}
              </h3>

              <div className="space-y-4 max-h-60 overflow-y-auto custom-scrollbar">
                {cartItems.map((item) => (
                  <div key={`${item.id}-${item.color}`} className="flex gap-3 justify-between items-center text-xs pb-3 border-b border-light-border dark:border-dark-border/40 last:border-0">
                    <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg" />
                    <div className="flex-1 space-y-1">
                      <h4 className="font-bold text-light-text-main dark:text-white line-clamp-1">{t(`${item.id}_name`)}</h4>
                      <div className="flex items-center gap-2 text-light-text-secondary dark:text-dark-text-secondary">
                        <span className="capitalize">{item.color}</span>
                        <span>x{item.quantity}</span>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="font-bold block text-primary dark:text-dark-primary">${(item.price * item.quantity).toFixed(2)}</span>
                      <button 
                        type="button" 
                        onClick={() => removeFromCart(item.id, item.color)}
                        className="text-[10px] text-red-500 font-bold hover:underline"
                      >
                        {t('remove')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo input */}
              <div className="flex gap-2 pt-2 border-t border-light-border dark:border-dark-border">
                <input 
                  type="text" 
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder={t('promo_code')}
                  className="flex-1 text-xs p-2.5 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg text-light-text-main dark:text-white focus:ring-primary focus:border-primary focus:outline-none"
                />
                <button 
                  type="button" 
                  onClick={handleApplyPromo}
                  className="bg-primary hover:bg-primary-hover text-white px-4 rounded-lg font-bold text-xs active:scale-95 transition-all"
                >
                  {t('apply')}
                </button>
              </div>

              {appliedPromo && (
                <div className="text-xs text-green-600 font-bold">
                  {t('applied_label')}: {appliedPromo}
                </div>
              )}
            </div>

            {/* Total calculations */}
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-3 shadow-sm text-xs">
              <div className="flex justify-between text-light-text-secondary dark:text-dark-text-secondary">
                <span>{t('subtotal')}</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              {discountPercent > 0 && (
                <div className="flex justify-between text-green-600 font-bold">
                  <span>{t('discount')}</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-light-text-secondary dark:text-dark-text-secondary">
                <span>{t('shipping_fee')}</span>
                <span>${shippingCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-light-text-main dark:text-white pt-3 border-t border-light-border/60 dark:border-dark-border/40">
                <span>{t('total')}</span>
                <span className="text-primary dark:text-dark-primary font-extrabold">${totalAmount.toFixed(2)}</span>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
