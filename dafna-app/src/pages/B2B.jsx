import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { leadsApi } from '../api/endpoints';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

const PROJECT_TYPE_KEYS = [
  { value: 'Офисная мебель под ключ', labelKey: 'b2b_type_office' },
  { value: 'Мебель для дома на заказ', labelKey: 'b2b_type_home' },
  { value: 'Отель / ресторан / кафе (HoReCa)', labelKey: 'b2b_type_horeca' },
  { value: 'Коворкинг / учебный центр', labelKey: 'b2b_type_coworking' },
  { value: 'Оптовая поставка B2B', labelKey: 'b2b_type_wholesale' },
];

export default function B2B() {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    contact_name: '',
    company: '',
    phone: '',
    email: '',
    project_type: PROJECT_TYPE_KEYS[0].value,
    budget: '',
    details: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.contact_name.trim().length < 2) {
      setError(t('b2b_err_name'));
      return;
    }
    if (form.company.trim().length < 2) {
      setError(t('b2b_err_company'));
      return;
    }
    if (form.phone.replace(/\D/g, '').length < 7) {
      setError(t('err_phone_invalid'));
      return;
    }

    setSubmitting(true);
    try {
      await leadsApi.createB2BRequest({
        contact_name: form.contact_name.trim(),
        company: form.company.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        project_type: form.project_type,
        budget: form.budget.trim() || null,
        details: form.details.trim() || null,
      });
      setSubmitted(true);
      setForm({
        contact_name: '',
        company: '',
        phone: '',
        email: '',
        project_type: PROJECT_TYPE_KEYS[0].value,
        budget: '',
        details: '',
      });
      showToast(t('b2b_toast_success'), 'success', 5000);
    } catch (err) {
      setError(err.message || t('b2b_err_submit'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10 space-y-12">
      <div className="flex flex-wrap gap-2 text-xs text-light-text-secondary opacity-80">
        <Link to="/" className="hover:text-primary">{t('home_link')}</Link>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{t('b2b_breadcrumb')}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <span className="inline-block px-3 py-1 rounded-full bg-[#C8A97E]/15 text-[#C8A97E] text-[10px] font-extrabold uppercase tracking-widest">
            {t('b2b_badge')}
          </span>
          <h1 className="font-manrope font-extrabold text-3xl md:text-4xl text-light-text-main dark:text-white leading-tight">
            {t('b2b_hero_title')}
          </h1>
          <p className="text-xs md:text-sm text-light-text-secondary leading-relaxed">
            {t('b2b_hero_sub')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {[
              { icon: 'architecture', title: t('b2b_feat1_title'), desc: t('b2b_feat1_desc') },
              { icon: 'factory', title: t('b2b_feat2_title'), desc: t('b2b_feat2_desc') },
              { icon: 'verified', title: t('b2b_feat3_title'), desc: t('b2b_feat3_desc') },
              { icon: 'local_shipping', title: t('b2b_feat4_title'), desc: t('b2b_feat4_desc') },
            ].map((item) => (
              <div
                key={item.icon}
                className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-4 space-y-1.5 shadow-sm"
              >
                <span className="material-symbols-outlined text-primary text-2xl">{item.icon}</span>
                <h3 className="font-bold text-light-text-main dark:text-white">{item.title}</h3>
                <p className="text-light-text-secondary leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-3xl p-5 sm:p-6 md:p-8 shadow-sm min-w-0">
          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-4xl">check_circle</span>
              </div>
              <h2 className="font-manrope font-extrabold text-2xl text-light-text-main dark:text-white">
                {t('b2b_success_title')}
              </h2>
              <p className="text-xs text-light-text-secondary max-w-md mx-auto">
                {t('b2b_success_sub')}
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="bg-primary text-white px-6 py-2.5 rounded-lg text-xs font-bold shadow-md"
              >
                {t('b2b_send_another')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <h2 className="font-manrope font-bold text-xl text-light-text-main dark:text-white pb-2 border-b border-light-border dark:border-dark-border">
                {t('b2b_form_title')}
              </h2>

              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 font-bold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-light-text-secondary">{t('b2b_contact_label')} *</label>
                  <input
                    type="text"
                    required
                    value={form.contact_name}
                    onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                    placeholder={t('b2b_contact_placeholder')}
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">{t('b2b_company_label')} *</label>
                  <input
                    type="text"
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder={t('b2b_company_placeholder')}
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">{t('b2b_phone_label')} *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+998 90 123-45-67"
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">{t('b2b_email_label')}</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="info@company.uz"
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">{t('b2b_type_label')}</label>
                  <select
                    value={form.project_type}
                    onChange={(e) => setForm({ ...form, project_type: e.target.value })}
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  >
                    {PROJECT_TYPE_KEYS.map((pt) => (
                      <option key={pt.value} value={pt.value}>{t(pt.labelKey)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">{t('b2b_budget_label')}</label>
                  <input
                    type="text"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                    placeholder={t('b2b_budget_placeholder')}
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-light-text-secondary">{t('b2b_details_label')}</label>
                <textarea
                  rows={4}
                  value={form.details}
                  onChange={(e) => setForm({ ...form, details: e.target.value })}
                  placeholder={t('b2b_details_placeholder')}
                  className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-hover disabled:bg-slate-400 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                {submitting && (
                  <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                )}
                <span>{t('b2b_submit_btn')}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
