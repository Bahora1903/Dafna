import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { leadsApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';

const PROJECT_TYPES = [
  'Офисная мебель под ключ',
  'Мебель для дома на заказ',
  'Отель / ресторан / кафе (HoReCa)',
  'Коворкинг / учебный центр',
  'Оптовая поставка B2B',
];

export default function B2B() {
  const { showToast } = useToast();

  const [form, setForm] = useState({
    contact_name: '',
    company: '',
    phone: '',
    email: '',
    project_type: PROJECT_TYPES[0],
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
      setError('Укажите контактное имя.');
      return;
    }
    if (form.company.trim().length < 2) {
      setError('Укажите название компании или объекта.');
      return;
    }
    if (form.phone.replace(/\D/g, '').length < 7) {
      setError('Введите корректный номер телефона.');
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
        project_type: PROJECT_TYPES[0],
        budget: '',
        details: '',
      });
      showToast('B2B-заявка принята! Наш проектный менеджер свяжется с вами.', 'success', 5000);
    } catch (err) {
      setError(err.message || 'Не удалось отправить заявку.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10 space-y-12">
      <div className="flex gap-2 text-xs text-light-text-secondary opacity-80">
        <Link to="/" className="hover:text-primary">Главная</Link>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">Мебель на заказ / B2B</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <span className="inline-block px-3 py-1 rounded-full bg-[#C8A97E]/15 text-[#C8A97E] text-[10px] font-extrabold uppercase tracking-widest">
            B2B &amp; Проектный отдел
          </span>
          <h1 className="font-manrope font-extrabold text-3xl md:text-4xl text-light-text-main dark:text-white leading-tight">
            Мебель на заказ для бизнеса и интерьеров
          </h1>
          <p className="text-xs md:text-sm text-light-text-secondary leading-relaxed">
            Проектируем, производим и доставляем мебель для офисов, отелей, ресторанов, шоурумов и жилых проектов по всему Узбекистану.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {[
              { icon: 'architecture', title: '3D-проект и замер', desc: 'Бесплатный выезд дизайнера и планировка.' },
              { icon: 'factory', title: 'Собственное производство', desc: 'Сроки от 10 рабочих дней и контроль качества.' },
              { icon: 'verified', title: 'Гарантия до 10 лет', desc: 'Договор, ЭСФ и безналичная оплата.' },
              { icon: 'local_shipping', title: 'Доставка и сборка', desc: 'По Ташкенту и всем регионам Узбекистана.' },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-4 space-y-1.5 shadow-sm"
              >
                <span className="material-symbols-outlined text-primary text-2xl">{item.icon}</span>
                <h3 className="font-bold text-light-text-main dark:text-white">{item.title}</h3>
                <p className="text-light-text-secondary leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-3xl p-6 md:p-8 shadow-sm">
          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-4xl">check_circle</span>
              </div>
              <h2 className="font-manrope font-extrabold text-2xl text-light-text-main dark:text-white">
                Заявка отправлена!
              </h2>
              <p className="text-xs text-light-text-secondary max-w-md mx-auto">
                Спасибо за обращение! Мы получили вашу заявку в проектном отделе и свяжемся в ближайшее рабочее время.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="bg-primary text-white px-6 py-2.5 rounded-lg text-xs font-bold shadow-md"
              >
                Отправить ещё одну заявку
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <h2 className="font-manrope font-bold text-xl text-light-text-main dark:text-white pb-2 border-b border-light-border dark:border-dark-border">
                Оставить заявку на расчёт проекта
              </h2>

              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 font-bold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-light-text-secondary">Контактное лицо *</label>
                  <input
                    type="text"
                    required
                    value={form.contact_name}
                    onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                    placeholder="Дильшод Рахимов"
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">Компания / объект *</label>
                  <input
                    type="text"
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="IT Park Hub LLC"
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">Телефон *</label>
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
                  <label className="font-bold text-light-text-secondary">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="info@company.uz"
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">Тип проекта</label>
                  <select
                    value={form.project_type}
                    onChange={(e) => setForm({ ...form, project_type: e.target.value })}
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  >
                    {PROJECT_TYPES.map((pt) => (
                      <option key={pt} value={pt}>{pt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-light-text-secondary">Ориентировочный бюджет</label>
                  <input
                    type="text"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                    placeholder="например, $15,000 – $30,000"
                    className="w-full p-3 mt-1 rounded-xl border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-light-text-secondary">Описание задачи</label>
                <textarea
                  rows={4}
                  value={form.details}
                  onChange={(e) => setForm({ ...form, details: e.target.value })}
                  placeholder="Количество рабочих мест, размеры, пожелания по материалам и срокам..."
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
                <span>Отправить B2B-заявку</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
