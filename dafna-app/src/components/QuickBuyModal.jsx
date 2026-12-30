import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { resolveImageUrl } from '../api/client';
import { leadsApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

export default function QuickBuyModal({ isOpen, onClose, product, selectedColor = '' }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [note, setNote] = useState('');
  const [color, setColor] = useState(selectedColor || product?.colors?.[0] || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setColor(selectedColor || product?.colors?.[0] || '');
      setCustomerName((prev) => prev || user?.name || '');
      setPhone((prev) => prev || user?.phone || '');
      setError('');
    }
  }, [isOpen, selectedColor, product, user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setError('');
    if (customerName.trim().length < 2) {
      setError(t('err_name_min'));
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setError(t('err_phone_invalid'));
      return;
    }

    setSubmitting(true);
    try {
      await leadsApi.createQuickOrder({
        product_id: product.id,
        product_name: product.name,
        color,
        price: Number(product.price),
        customer_name: customerName.trim(),
        phone: phone.trim(),
        note: note.trim() || null,
      });
      showToast(t('quick_buy_success'), 'success', 5000);
      setNote('');
      onClose();
    } catch (err) {
      setError(err.message || t('quick_buy_error'));
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center pb-3 border-b border-light-border dark:border-dark-border">
          <div>
            <h3 className="font-manrope font-extrabold text-lg text-light-text-main dark:text-white flex items-center gap-1.5">
              <span className="material-symbols-outlined text-primary text-xl">bolt</span>
              {t('quick_buy_title')}
            </h3>
            <p className="text-[11px] text-light-text-secondary">
              {t('quick_buy_sub')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-light-bg dark:hover:bg-dark-bg"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-light-bg dark:bg-dark-bg border border-light-border/60 dark:border-dark-border/60">
          <img
            src={resolveImageUrl(product.image)}
            alt={product.name}
            className="w-16 h-16 rounded-lg object-cover shrink-0"
          />
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-xs text-light-text-main dark:text-white line-clamp-1">
              {product.name}
            </h4>
            {color && (
              <p className="text-[11px] text-light-text-secondary mt-0.5">{t('quick_buy_color_label')}: {color}</p>
            )}
            <p className="font-extrabold text-sm text-primary dark:text-dark-primary mt-0.5">
              ${Number(product.price).toFixed(2)}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {(product.colors || []).length > 1 && (
            <div>
              <label className="font-bold text-light-text-secondary">{t('quick_buy_variant_label')}</label>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full p-2.5 mt-1 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white"
              >
                {product.colors.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="font-bold text-light-text-secondary">{t('quick_buy_name_label')} *</label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={t('quick_buy_name_placeholder')}
              className="w-full p-2.5 mt-1 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="font-bold text-light-text-secondary">{t('quick_buy_phone_label')} *</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998 90 123-45-67"
              className="w-full p-2.5 mt-1 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="font-bold text-light-text-secondary">{t('quick_buy_note_label')}</label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('quick_buy_note_placeholder')}
              className="w-full p-2.5 mt-1 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-hover disabled:bg-slate-400 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
          >
            {submitting && (
              <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
            )}
            <span>{t('quick_buy_submit')}</span>
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}
