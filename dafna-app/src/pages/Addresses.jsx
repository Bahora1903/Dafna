import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Addresses() {
  const { t } = useLanguage();

  const [addresses, setAddresses] = useState([
    { id: 1, tag: "Home", street: "12 Navoi Street, Apt 45", city: "Tashkent", isDefault: true },
    { id: 2, tag: "Office", street: "50 Amir Temur Avenue, 3rd Floor", city: "Tashkent", isDefault: false },
    { id: 3, tag: "Cottage", street: "77 Mountain Road, Bostanlyk", city: "Tashkent Region", isDefault: false }
  ]);

  const [showForm, setShowForm] = useState(false);
  const [newAddr, setNewAddr] = useState({ tag: 'Home', street: '', city: 'Tashkent' });

  const handleDelete = (id) => {
    setAddresses(prev => prev.filter(item => item.id !== id));
  };

  const handleSetDefault = (id) => {
    setAddresses(prev => prev.map(item => ({
      ...item,
      isDefault: item.id === id
    })));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newAddr.street.trim()) return;
    
    setAddresses(prev => [
      ...prev,
      {
        id: Date.now(),
        tag: newAddr.tag,
        street: newAddr.street,
        city: newAddr.city,
        isDefault: prev.length === 0
      }
    ]);

    setNewAddr({ tag: 'Home', street: '', city: 'Tashkent' });
    setShowForm(false);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      
      {/* Breadcrumbs */}
      <div className="flex gap-2 text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-80 mb-6">
        <Link to="/" className="hover:text-primary">{t('home_link')}</Link>
        <span>/</span>
        <Link to="/profile" className="hover:text-primary">{t('personal_info')}</Link>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{t('address_title')}</span>
      </div>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white">
            {t('address_title')}
          </h1>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1 font-medium">
            Manage your checkout shipping destinations.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary hover:bg-primary-hover text-white py-2.5 px-5 rounded-lg font-bold text-xs active:scale-95 transition-all shadow-md"
        >
          {showForm ? 'Cancel' : t('add_address')}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-light-border dark:border-dark-border mb-8 max-w-xl space-y-4 text-xs shadow-sm">
          <h3 className="font-bold text-sm text-light-text-main dark:text-white">Enter New Address</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">Label Tag</label>
              <select
                value={newAddr.tag}
                onChange={(e) => setNewAddr({...newAddr, tag: e.target.value})}
                className="w-full p-2.5 bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-text-main dark:text-white rounded-lg focus:ring-primary focus:border-primary focus:outline-none"
              >
                <option value="Home">Home</option>
                <option value="Office">Office</option>
                <option value="Cottage">Cottage</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">City</label>
              <input 
                type="text" 
                value={newAddr.city}
                onChange={(e) => setNewAddr({...newAddr, city: e.target.value})}
                className="w-full p-2.5 bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-text-main dark:text-white rounded-lg focus:ring-primary focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-light-text-secondary dark:text-dark-text-secondary">Street Address &amp; Apartment</label>
            <input 
              type="text" 
              required
              value={newAddr.street}
              onChange={(e) => setNewAddr({...newAddr, street: e.target.value})}
              className="w-full p-2.5 bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-text-main dark:text-white rounded-lg focus:ring-primary focus:border-primary focus:outline-none"
              placeholder="e.g. 10 Chilonzor Street, Apt 15"
            />
          </div>

          <button 
            type="submit"
            className="bg-primary hover:bg-primary-hover text-white py-2.5 px-6 rounded-lg font-bold shadow-md hover:translate-y-[-1px] transition-all"
          >
            Save Address
          </button>
        </form>
      )}

      {/* Address cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {addresses.map((addr) => (
          <div 
            key={addr.id} 
            className={`bg-white dark:bg-dark-card p-6 rounded-2xl border-2 shadow-sm flex flex-col justify-between h-44 transition-all ${
              addr.isDefault 
                ? 'border-primary' 
                : 'border-light-border dark:border-dark-border hover:border-primary/50'
            }`}
          >
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="font-bold text-sm text-light-text-main dark:text-white flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-primary dark:text-dark-primary">
                    {addr.tag === 'Home' ? 'home' : addr.tag === 'Office' ? 'apartment' : 'villa'}
                  </span>
                  {addr.tag}
                </span>
                
                {addr.isDefault ? (
                  <span className="bg-primary/10 text-primary dark:text-dark-primary font-bold text-[9px] px-2 py-0.5 rounded-md uppercase tracking-wider">
                    {t('default_address')}
                  </span>
                ) : (
                  <button 
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-[10px] text-primary dark:text-dark-primary hover:underline font-bold"
                  >
                    Set Default
                  </button>
                )}
              </div>
              
              <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed font-medium">
                {addr.street}, {addr.city}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-light-border dark:border-dark-border/40 text-[11px] font-bold">
              <button 
                onClick={() => alert("Edit option is a simulation. You can add new addresses using the Add Address button.")}
                className="text-light-text-secondary dark:text-dark-text-secondary hover:text-primary dark:hover:text-dark-primary transition-colors"
              >
                Edit
              </button>
              <button 
                onClick={() => handleDelete(addr.id)}
                className="text-red-500 hover:text-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
