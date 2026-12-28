import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { commerceApi } from '../api/endpoints';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

export default function Addresses() {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ tag: 'Home', street: '', city: 'Tashkent' });

  const loadAddresses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await commerceApi.addresses();
      setAddresses(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message || 'Ошибка загрузки адресов', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleDelete = async (id) => {
    try {
      await commerceApi.deleteAddress(id);
      showToast('Адрес удалён', 'success');
      loadAddresses();
    } catch (err) {
      showToast(err.message || 'Не удалось удалить адрес', 'error');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await commerceApi.setDefaultAddress(id);
      showToast('Адрес по умолчанию обновлён', 'success');
      loadAddresses();
    } catch (err) {
      showToast(err.message || 'Ошибка обновления адреса', 'error');
    }
  };

  const handleEdit = (addr) => {
    setEditingId(addr.id);
    setForm({ tag: addr.tag, street: addr.street, city: addr.city });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.street.trim()) return;
    try {
      if (editingId) {
        await commerceApi.updateAddress(editingId, form);
        showToast('Адрес обновлён', 'success');
      } else {
        await commerceApi.createAddress(form);
        showToast('Адрес добавлен', 'success');
      }
      setForm({ tag: 'Home', street: '', city: 'Tashkent' });
      setEditingId(null);
      setShowForm(false);
      loadAddresses();
    } catch (err) {
      showToast(err.message || 'Ошибка сохранения адреса', 'error');
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      <div className="flex gap-2 text-xs text-light-text-secondary opacity-80 mb-6">
        <Link to="/" className="hover:text-primary">{t('home_link')}</Link>
        <span>/</span>
        <Link to="/profile" className="hover:text-primary">{t('personal_info')}</Link>
        <span>/</span>
        <span className="font-bold text-primary">{t('address_title')}</span>
      </div>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white">
            {t('address_title')}
          </h1>
          <p className="text-xs text-light-text-secondary mt-1 font-medium">
            Управление адресами доставки
          </p>
        </div>

        <button
          onClick={() => {
            setEditingId(null);
            setForm({ tag: 'Home', street: '', city: 'Tashkent' });
            setShowForm(!showForm);
          }}
          className="bg-primary text-white py-2.5 px-5 rounded-lg font-bold text-xs shadow-md"
        >
          {showForm ? 'Отмена' : t('add_address')}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border mb-8 max-w-xl space-y-4 text-xs shadow-sm"
        >
          <h3 className="font-bold text-sm">{editingId ? 'Редактировать адрес' : 'Новый адрес'}</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-light-text-secondary">Метка</label>
              <select
                value={form.tag}
                onChange={(e) => setForm({ ...form, tag: e.target.value })}
                className="w-full p-2.5 mt-1 bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-lg"
              >
                <option value="Home">Home</option>
                <option value="Office">Office</option>
                <option value="Cottage">Cottage</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-light-text-secondary">Город</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full p-2.5 mt-1 bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="font-bold text-light-text-secondary">Улица, дом, квартира</label>
            <input
              type="text"
              required
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              className="w-full p-2.5 mt-1 bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-lg"
            />
          </div>
          <button type="submit" className="bg-primary text-white py-2.5 px-6 rounded-lg font-bold shadow-md">
            Сохранить
          </button>
        </form>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array(3)
            .fill(0)
            .map((_, i) => (
              <div key={i} className="h-44 rounded-2xl shimmer-bg" />
            ))}
        </div>
      ) : addresses.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl text-xs text-light-text-secondary">
          У вас пока нет сохранённых адресов.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`bg-white dark:bg-dark-card p-6 rounded-2xl border-2 shadow-sm flex flex-col justify-between h-44 ${
                addr.is_default ? 'border-primary' : 'border-light-border dark:border-dark-border'
              }`}
            >
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="font-bold text-sm flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm text-primary">
                      {addr.tag === 'Home' ? 'home' : addr.tag === 'Office' ? 'apartment' : 'villa'}
                    </span>
                    {addr.tag}
                  </span>
                  {addr.is_default ? (
                    <span className="bg-primary/10 text-primary font-bold text-[9px] px-2 py-0.5 rounded-md uppercase">
                      {t('default_address')}
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSetDefault(addr.id)}
                      className="text-[10px] text-primary hover:underline font-bold"
                    >
                      По умолчанию
                    </button>
                  )}
                </div>
                <p className="text-xs text-light-text-secondary">
                  {addr.street}, {addr.city}
                </p>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-light-border/50 text-[11px] font-bold">
                <button onClick={() => handleEdit(addr)} className="text-light-text-secondary hover:text-primary">
                  Edit
                </button>
                <button onClick={() => handleDelete(addr.id)} className="text-red-500 hover:underline">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
