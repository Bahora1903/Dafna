import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resolveImageUrl } from '../api/client';
import { authApi, ordersApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { useWebSocket } from '../context/WebSocketContext';
import { getDateLocale, translateOrderStatus, translateRole } from '../utils/i18nHelpers';

const STATUS_STYLE = {
  new: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  confirmed: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  in_progress: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  completed: 'bg-green-500/10 text-green-600 dark:text-green-400',
  cancelled: 'bg-red-500/10 text-red-600 dark:text-red-400',
};

export default function Profile() {
  const { currentLang, t } = useLanguage();
  const { user, isAdmin, updateUser, logout } = useAuth();
  const { showToast } = useToast();
  const { subscribe } = useWebSocket();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const data = await ordersApi.myOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message || t('err_load_orders'), 'error');
    } finally {
      setLoadingOrders(false);
    }
  }, [showToast, t]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Live order status updates via WebSocket
  useEffect(() => {
    return subscribe((evt) => {
      if (evt.event === 'order_created' || evt.event === 'order_status_updated') {
        loadOrders();
      }
    });
  }, [subscribe, loadOrders]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await authApi.updateMe({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
      });
      updateUser(updated);
      showToast(t('profile_updated'), 'success');
    } catch (err) {
      showToast(err.message || t('err_profile_save'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const updated = await authApi.uploadAvatar(file);
      updateUser(updated);
      showToast(t('avatar_updated'), 'success');
    } catch (err) {
      showToast(err.message || t('err_avatar_upload'), 'error');
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10 space-y-8">
      <section className="bg-white dark:bg-dark-card p-5 sm:p-6 md:p-8 rounded-2xl border border-light-border dark:border-dark-border flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-5">
          <label className="relative cursor-pointer group">
            <div className="w-16 h-16 rounded-full border-2 border-primary overflow-hidden bg-slate-200 flex items-center justify-center">
              {user?.avatar_url ? (
                <img src={resolveImageUrl(user.avatar_url)} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span className="material-symbols-outlined text-3xl text-slate-500">person</span>
              )}
            </div>
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleAvatarUpload} />
            <div className="absolute bottom-0 right-0 w-5 h-5 bg-primary text-white rounded-full flex items-center justify-center text-[10px]">
              <span className="material-symbols-outlined text-xs">edit</span>
            </div>
          </label>
          <div className="space-y-1 text-center md:text-left">
            <h2 className="font-manrope font-bold text-xl text-light-text-main dark:text-white">{user?.name}</h2>
            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary dark:text-dark-primary text-[10px] font-bold uppercase">
                {translateRole(user?.role, t)}
              </span>
              {user?.is_premium && (
                <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 text-[10px] font-bold uppercase">
                  {t('premium_member')}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center md:justify-end gap-2 sm:gap-3 w-full md:w-auto">
          {isAdmin && (
            <Link to="/admin" className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg shadow-md">
              {t('admin_panel_btn')}
            </Link>
          )}
          <Link to="/addresses" className="px-4 py-2 bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-xs font-bold rounded-lg">
            {t('address_title')}
          </Link>
          <button
            onClick={() => showToast(t('promo_toast_info'), 'info', 6000)}
            className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg shadow-md"
          >
            {t('get_promo')}
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 border border-red-500/40 text-red-500 text-xs font-bold rounded-lg hover:bg-red-500/10"
          >
            {t('logout_btn')}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-4 bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm"
        >
          <h3 className="font-manrope font-bold text-base pb-3 border-b border-light-border/60 dark:border-dark-border/40">
            {t('personal_info')}
          </h3>
          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-light-text-secondary">{t('full_name')}</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full p-2.5 mt-1 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg"
              />
            </div>
            <div>
              <label className="font-bold text-light-text-secondary">{t('email_field')}</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full p-2.5 mt-1 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg"
              />
            </div>
            <div>
              <label className="font-bold text-light-text-secondary">{t('phone_field')}</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full p-2.5 mt-1 border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg rounded-lg"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-primary text-white py-3 rounded-lg font-bold text-xs shadow-md disabled:bg-slate-400"
          >
            {saving ? t('saving') : t('save_changes')}
          </button>
        </form>

        <section className="lg:col-span-8 bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border space-y-4 shadow-sm">
          <h3 className="font-manrope font-bold text-base pb-3 border-b border-light-border/60 dark:border-dark-border/40">
            {t('active_orders')}
          </h3>

          {loadingOrders ? (
            <div className="space-y-3">
              <div className="h-16 rounded-xl shimmer-bg" />
              <div className="h-16 rounded-xl shimmer-bg" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-10 text-xs text-light-text-secondary">
              {t('no_orders_yet')}
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-xl border border-light-border dark:border-dark-border flex flex-col md:flex-row justify-between md:items-center gap-4 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm">#{ord.order_num}</span>
                      <span className="text-[10px] text-light-text-secondary">
                        {new Date(ord.created_at).toLocaleDateString(getDateLocale(currentLang))}
                      </span>
                    </div>
                    <p className="text-light-text-secondary break-words">
                      {(ord.items || []).map((i) => `${i.product_name} ×${i.quantity}`).join(', ')}
                    </p>
                  </div>
                  <div className="flex justify-between md:flex-col items-center md:items-end gap-2">
                    <span className="font-bold text-primary text-sm">${Number(ord.total_amount).toFixed(2)}</span>
                    <span className={`px-2.5 py-1 rounded-full font-bold text-[9px] uppercase ${STATUS_STYLE[ord.status] || ''}`}>
                      {translateOrderStatus(ord.status, t)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
