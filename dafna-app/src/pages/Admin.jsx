import React, { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { resolveImageUrl } from '../api/client';
import { adminApi, catalogApi, leadsApi, ordersApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { useWebSocket } from '../context/WebSocketContext';
import {
  translateCategory,
  translateOrderStatus,
  translateProductStatus,
  translateRole,
} from '../utils/i18nHelpers';

const ORDER_STATUSES = ['new', 'confirmed', 'in_progress', 'completed', 'cancelled'];
const LEAD_STATUSES = ['new', 'in_progress', 'completed', 'cancelled'];
const PRODUCT_STATUSES = ['active', 'draft', 'out_of_stock', 'pending'];
const ROLES = ['user', 'manager', 'admin'];

const STATUS_BADGE = {
  new: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  confirmed: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  in_progress: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  completed: 'bg-green-500/10 text-green-600 dark:text-green-400',
  cancelled: 'bg-red-500/10 text-red-600 dark:text-red-400',
};

const EMPTY_PRODUCT_FORM = {
  id: '',
  name: '',
  name_ru: '',
  name_uz: '',
  name_en: '',
  desc: '',
  desc_ru: '',
  desc_uz: '',
  desc_en: '',
  category_id: '',
  brand_id: '',
  price: '',
  discount_percent: '0',
  status: 'active',
  in_stock: true,
  is_best_seller: false,
  image: '/images/nordic_armchair.jpg',
  image2: '',
  colors: 'Light Grey, Charcoal',
  color_hex: '#D1D5DB, #4B5563',
  dimensions: '',
  material: '',
  filling: '',
  origin: '',
  warranty: '',
};

export default function Admin() {
  const { user: currentUser } = useAuth();
  const { currentLang, t } = useLanguage();
  const { showToast } = useToast();
  const { connected, subscribe } = useWebSocket();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [days, setDays] = useState(30);
  const [dashboard, setDashboard] = useState(null);
  const [loadingDash, setLoadingDash] = useState(true);

  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [newCat, setNewCat] = useState({ key: '', name: '' });
  const [newBrand, setNewBrand] = useState('');

  const [products, setProducts] = useState([]);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [uploadingImg, setUploadingImg] = useState(false);

  useEffect(() => {
    if (!productModalOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setProductModalOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [productModalOpen]);

  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState('');

  const [quickOrders, setQuickOrders] = useState([]);
  const [b2bRequests, setB2BRequests] = useState([]);

  const loadDashboard = useCallback(async () => {
    setLoadingDash(true);
    try {
      const data = await adminApi.dashboard(days);
      setDashboard(data);
    } catch (err) {
      showToast(err.message || t('admin_err_dashboard'), 'error');
    } finally {
      setLoadingDash(false);
    }
  }, [days, showToast, t]);

  const loadUsers = useCallback(async () => {
    try {
      const data = await adminApi.users({ search: userSearch || undefined, limit: 100 });
      setUsers(data.items || []);
    } catch (err) {
      showToast(err.message || t('admin_err_users'), 'error');
    }
  }, [userSearch, showToast, t]);

  const loadCatalogMeta = useCallback(async () => {
    try {
      const [cats, brs] = await Promise.all([catalogApi.categories(), catalogApi.brands()]);
      setCategories(cats || []);
      setBrands(brs || []);
    } catch (err) {
      showToast(err.message || t('admin_err_meta'), 'error');
    }
  }, [showToast, t]);

  const loadProducts = useCallback(async () => {
    try {
      const data = await catalogApi.products({ limit: 100, offset: 0, lang: currentLang }, { auth: true });
      setProducts(data.items || []);
    } catch (err) {
      showToast(err.message || t('admin_err_products'), 'error');
    }
  }, [currentLang, showToast, t]);

  const loadOrders = useCallback(async () => {
    try {
      const data = await ordersApi.listAll({
        status: orderFilter || undefined,
        limit: 100,
      });
      setOrders(data.items || []);
    } catch (err) {
      showToast(err.message || t('admin_err_orders'), 'error');
    }
  }, [orderFilter, showToast, t]);

  const loadQuickOrders = useCallback(async () => {
    try {
      const data = await leadsApi.listQuickOrders();
      setQuickOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message || t('admin_err_quick'), 'error');
    }
  }, [showToast, t]);

  const loadB2BRequests = useCallback(async () => {
    try {
      const data = await leadsApi.listB2BRequests();
      setB2BRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message || t('admin_err_b2b'), 'error');
    }
  }, [showToast, t]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'taxonomy') loadCatalogMeta();
    if (activeTab === 'products') {
      loadCatalogMeta();
      loadProducts();
    }
    if (activeTab === 'orders') loadOrders();
    if (activeTab === 'quick') loadQuickOrders();
    if (activeTab === 'b2b') loadB2BRequests();
  }, [activeTab, loadUsers, loadCatalogMeta, loadProducts, loadOrders, loadQuickOrders, loadB2BRequests]);

  // Real-time WebSocket updates
  useEffect(() => {
    return subscribe((evt) => {
      if (evt.event === 'order_created' || evt.event === 'order_status_updated') {
        loadDashboard();
        if (activeTab === 'orders') loadOrders();
      }
      if (evt.event === 'quick_order_created' || evt.event === 'quick_order_status_updated') {
        if (activeTab === 'quick') loadQuickOrders();
      }
      if (evt.event === 'b2b_request_created' || evt.event === 'b2b_request_status_updated') {
        if (activeTab === 'b2b') loadB2BRequests();
      }
    });
  }, [subscribe, activeTab, loadDashboard, loadOrders, loadQuickOrders, loadB2BRequests]);

  const handleRoleChange = async (userId, role) => {
    try {
      await adminApi.updateUserRole(userId, role);
      showToast(t('admin_toast_role_updated'), 'success');
      loadUsers();
    } catch (err) {
      showToast(err.message || t('admin_err_role'), 'error');
    }
  };

  const handleToggleActive = async (userId) => {
    try {
      const res = await adminApi.toggleUserActive(userId);
      showToast(res.is_active ? t('admin_user_activated') : t('admin_user_deactivated'), 'success');
      loadUsers();
    } catch (err) {
      showToast(err.message || t('admin_err_toggle_active'), 'error');
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      showToast(t('admin_toast_order_status', { status: translateOrderStatus(status, t) }), 'success');
      loadOrders();
      loadDashboard();
    } catch (err) {
      showToast(err.message || t('admin_err_status'), 'error');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await catalogApi.createCategory(newCat);
      setNewCat({ key: '', name: '' });
      showToast(t('admin_toast_cat_added'), 'success');
      loadCatalogMeta();
    } catch (err) {
      showToast(err.message || t('admin_err_create_cat'), 'error');
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await catalogApi.deleteCategory(id);
      showToast(t('admin_toast_cat_deleted'), 'success');
      loadCatalogMeta();
    } catch (err) {
      showToast(err.message || t('admin_err_delete_cat'), 'error');
    }
  };

  const handleCreateBrand = async (e) => {
    e.preventDefault();
    try {
      await catalogApi.createBrand({ name: newBrand });
      setNewBrand('');
      showToast(t('admin_toast_brand_added'), 'success');
      loadCatalogMeta();
    } catch (err) {
      showToast(err.message || t('admin_err_create_brand'), 'error');
    }
  };

  const handleDeleteBrand = async (id) => {
    try {
      await catalogApi.deleteBrand(id);
      showToast(t('admin_toast_brand_deleted'), 'success');
      loadCatalogMeta();
    } catch (err) {
      showToast(err.message || t('admin_err_delete_brand'), 'error');
    }
  };

  const openCreateProduct = () => {
    setEditingProductId(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      brand_id: brands[0]?.id ? String(brands[0].id) : '',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p) => {
    setEditingProductId(p.id);
    setProductForm({
      id: p.id,
      name: p.name_en || p.name || '',
      name_ru: p.name_ru || p.name || '',
      name_uz: p.name_uz || p.name || '',
      name_en: p.name_en || p.name || '',
      desc: p.desc_ru || p.desc || '',
      desc_ru: p.desc_ru || p.desc || '',
      desc_uz: p.desc_uz || '',
      desc_en: p.desc_en || '',
      category_id: String(p.category_id),
      brand_id: String(p.brand_id),
      price: String(p.price),
      discount_percent: String(p.discount_percent || 0),
      status: p.status || 'active',
      in_stock: Boolean(p.in_stock),
      is_best_seller: Boolean(p.is_best_seller),
      image: p.image || '',
      image2: p.image2 || '',
      colors: (p.colors || []).join(', '),
      color_hex: (p.color_hex || []).join(', '),
      dimensions: p.specs?.dimensions || '',
      material: p.specs?.material || '',
      filling: p.specs?.filling || '',
      origin: p.specs?.origin || '',
      warranty: p.specs?.warranty || '',
    });
    setProductModalOpen(true);
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const res = await catalogApi.uploadImage(file);
      setProductForm((prev) => ({ ...prev, image: res.url }));
      showToast(t('admin_toast_img_uploaded'), 'success');
    } catch (err) {
      showToast(err.message || t('admin_err_upload_img'), 'error');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      category_id: Number(productForm.category_id),
      brand_id: Number(productForm.brand_id),
      name: productForm.name.trim(),
      name_ru: productForm.name_ru.trim() || productForm.name.trim(),
      name_uz: productForm.name_uz.trim() || productForm.name.trim(),
      name_en: productForm.name_en.trim() || productForm.name.trim(),
      desc: productForm.desc.trim(),
      desc_ru: productForm.desc_ru.trim() || productForm.desc.trim(),
      desc_uz: productForm.desc_uz.trim() || productForm.desc.trim(),
      desc_en: productForm.desc_en.trim() || productForm.desc.trim(),
      price: Number(productForm.price),
      discount_percent: Number(productForm.discount_percent || 0),
      status: productForm.status,
      in_stock: productForm.in_stock,
      is_best_seller: productForm.is_best_seller,
      image: productForm.image.trim(),
      image2: productForm.image2.trim() || null,
      colors: productForm.colors
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      color_hex: productForm.color_hex
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      specs: {
        dimensions: productForm.dimensions || null,
        material: productForm.material || null,
        filling: productForm.filling || null,
        origin: productForm.origin || null,
        warranty: productForm.warranty || null,
      },
    };

    try {
      if (editingProductId) {
        await catalogApi.updateProduct(editingProductId, payload);
        showToast(t('admin_toast_product_updated'), 'success');
      } else {
        await catalogApi.createProduct({ ...payload, id: productForm.id.trim().toLowerCase() });
        showToast(t('admin_toast_product_created'), 'success');
      }
      setProductModalOpen(false);
      loadProducts();
      loadDashboard();
    } catch (err) {
      showToast(err.message || t('admin_err_save_product'), 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm(t('admin_confirm_delete_product', { id }))) return;
    try {
      await catalogApi.deleteProduct(id);
      showToast(t('admin_toast_product_deleted'), 'success');
      loadProducts();
      loadDashboard();
    } catch (err) {
      showToast(err.message || t('admin_err_delete_product'), 'error');
    }
  };

  const handleQuickOrderStatus = async (id, status) => {
    try {
      await leadsApi.updateQuickOrderStatus(id, status);
      showToast(t('admin_toast_quick_status', { status: translateOrderStatus(status, t) }), 'success');
      loadQuickOrders();
    } catch (err) {
      showToast(err.message || t('admin_err_status'), 'error');
    }
  };

  const handleB2BStatus = async (id, status) => {
    try {
      await leadsApi.updateB2BRequestStatus(id, status);
      showToast(t('admin_toast_b2b_status', { status: translateOrderStatus(status, t) }), 'success');
      loadB2BRequests();
    } catch (err) {
      showToast(err.message || t('admin_err_status'), 'error');
    }
  };

  const tabs = [
    { id: 'dashboard', label: t('admin_tab_dashboard'), icon: 'dashboard' },
    { id: 'orders', label: t('admin_tab_orders'), icon: 'receipt_long' },
    { id: 'quick', label: t('admin_tab_quick'), icon: 'bolt' },
    { id: 'b2b', label: t('admin_tab_b2b'), icon: 'business_center' },
    { id: 'products', label: t('admin_tab_products'), icon: 'inventory_2' },
    { id: 'taxonomy', label: t('admin_tab_taxonomy'), icon: 'category' },
    { id: 'users', label: t('admin_tab_users'), icon: 'group' },
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="min-w-0">
          <h1 className="font-manrope font-extrabold text-2xl md:text-3xl text-light-text-main dark:text-white">
            {t('admin_title')}
          </h1>
          <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1 flex flex-wrap items-center gap-2">
            <span>{t('admin_subtitle')}</span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                connected ? 'bg-green-500/15 text-green-600' : 'bg-slate-400/15 text-slate-500'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-500' : 'bg-slate-400'}`} />
              {connected ? t('admin_ws_live') : t('admin_ws_offline')}
            </span>
          </p>
        </div>

        <div className="flex overflow-x-auto custom-scroll-hide lg:flex-wrap gap-2 w-full lg:w-auto pb-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-light-text-main dark:text-white hover:border-primary/50'
              }`}
            >
              <span className="material-symbols-outlined text-base">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {loadingDash || !dashboard ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array(4)
                .fill(0)
                .map((_, i) => (
                  <div key={i} className="h-28 rounded-2xl shimmer-bg" />
                ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: t('admin_kpi_users'), value: dashboard.total_users, icon: 'group', color: 'text-blue-600 bg-blue-500/10' },
                  { label: t('admin_kpi_products'), value: dashboard.total_products, icon: 'chair', color: 'text-purple-600 bg-purple-500/10' },
                  { label: t('admin_kpi_orders'), value: dashboard.total_orders, icon: 'shopping_bag', color: 'text-amber-600 bg-amber-500/10' },
                  {
                    label: t('admin_kpi_revenue'),
                    value: `$${Number(dashboard.total_revenue).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                    icon: 'payments',
                    color: 'text-green-600 bg-green-500/10',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.icon}
                    className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-4 sm:p-5 shadow-sm flex items-center justify-between gap-3 min-w-0"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-light-text-secondary dark:text-dark-text-secondary uppercase tracking-wider block truncate">
                        {kpi.label}
                      </span>
                      <div className="font-manrope font-extrabold text-xl sm:text-2xl text-light-text-main dark:text-white mt-1 truncate">
                        {kpi.value}
                      </div>
                    </div>
                    <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${kpi.color}`}>
                      <span className="material-symbols-outlined text-2xl">{kpi.icon}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="flex justify-end gap-2">
                {[7, 30].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDays(d)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      days === d
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white dark:bg-dark-card border-light-border dark:border-dark-border text-light-text-main dark:text-white'
                    }`}
                  >
                    {t('admin_days_btn', { days: d })}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-4 sm:p-5 shadow-sm min-w-0">
                  <h3 className="font-manrope font-bold text-sm text-light-text-main dark:text-white mb-4">
                    {t('admin_chart_revenue', { days })}
                  </h3>
                  <div className="h-60 sm:h-64 w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dashboard.orders_series}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Area type="monotone" dataKey="revenue" name={t('admin_chart_revenue_series')} stroke="#005cab" fill="#005cab" fillOpacity={0.18} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-4 sm:p-5 shadow-sm min-w-0">
                  <h3 className="font-manrope font-bold text-sm text-light-text-main dark:text-white mb-4">
                    {t('admin_chart_users', { days })}
                  </h3>
                  <div className="h-60 sm:h-64 w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dashboard.users_series}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="users_count" name={t('admin_chart_users_series')} fill="#C8A97E" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent orders & users */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-5 shadow-sm space-y-3">
                  <h3 className="font-manrope font-bold text-sm text-light-text-main dark:text-white">
                    {t('admin_recent_orders')}
                  </h3>
                  <div className="space-y-2 text-xs">
                    {dashboard.recent_orders.map((o) => (
                      <div
                        key={o.id}
                        className="flex flex-wrap justify-between items-center gap-2 p-2.5 rounded-xl bg-light-bg dark:bg-dark-bg"
                      >
                        <div>
                          <span className="font-bold text-light-text-main dark:text-white">#{o.order_num}</span>
                          <span className="text-light-text-secondary ml-2">{o.first_name} {o.last_name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-primary dark:text-dark-primary">${Number(o.total_amount).toFixed(2)}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${STATUS_BADGE[o.status] || ''}`}>
                            {translateOrderStatus(o.status, t)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-5 shadow-sm space-y-3">
                  <h3 className="font-manrope font-bold text-sm text-light-text-main dark:text-white">
                    {t('admin_recent_users')}
                  </h3>
                  <div className="space-y-2 text-xs">
                    {dashboard.recent_users.map((u) => (
                      <div
                        key={u.id}
                        className="flex flex-wrap justify-between items-center gap-2 p-2.5 rounded-xl bg-light-bg dark:bg-dark-bg"
                      >
                        <div>
                          <div className="font-bold text-light-text-main dark:text-white">{u.name}</div>
                          <div className="text-[11px] text-light-text-secondary">{u.email}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary dark:text-dark-primary text-[10px] font-bold uppercase">
                          {translateRole(u.role, t)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 className="font-manrope font-bold text-base text-light-text-main dark:text-white">
              {t('admin_tab_orders')} ({orders.length})
            </h2>
            <select
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              className="text-xs px-3 py-2 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white"
            >
              <option value="">{t('admin_all_statuses')}</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>{translateOrderStatus(st, t)}</option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto custom-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[680px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-light-border dark:border-dark-border text-light-text-secondary uppercase text-[10px]">
                  <th className="py-3 pr-3">{t('admin_th_num')}</th>
                  <th className="py-3 pr-3">{t('admin_th_customer')}</th>
                  <th className="py-3 pr-3">{t('admin_th_items')}</th>
                  <th className="py-3 pr-3">{t('admin_th_total')}</th>
                  <th className="py-3 pr-3">{t('admin_th_status')}</th>
                  <th className="py-3">{t('admin_th_action')}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord.id} className="border-b border-light-border/50 dark:border-dark-border/50">
                    <td className="py-3 pr-3 font-bold text-light-text-main dark:text-white">#{ord.order_num}</td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-light-text-main dark:text-white">{ord.first_name} {ord.last_name}</div>
                      <div className="text-[11px] text-light-text-secondary">{ord.phone}</div>
                    </td>
                    <td className="py-3 pr-3 max-w-xs">
                      {(ord.items || []).map((i) => `${i.product_name} ×${i.quantity}`).join(', ')}
                    </td>
                    <td className="py-3 pr-3 font-bold text-primary dark:text-dark-primary">
                      ${Number(ord.total_amount).toFixed(2)}
                    </td>
                    <td className="py-3 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${STATUS_BADGE[ord.status] || ''}`}>
                        {translateOrderStatus(ord.status, t)}
                      </span>
                    </td>
                    <td className="py-3">
                      <select
                        value={ord.status}
                        onChange={(e) => handleOrderStatus(ord.id, e.target.value)}
                        className="text-xs px-2.5 py-1.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-white"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>{translateOrderStatus(st, t)}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QUICK ORDERS TAB */}
      {activeTab === 'quick' && (
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-5 shadow-sm space-y-4">
          <h2 className="font-manrope font-bold text-base text-light-text-main dark:text-white">
            {t('admin_quick_title')} ({quickOrders.length})
          </h2>
          {quickOrders.length === 0 ? (
            <div className="text-center py-10 text-xs text-light-text-secondary">
              {t('admin_quick_empty')}
            </div>
          ) : (
            <div className="overflow-x-auto custom-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[680px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-light-border dark:border-dark-border text-light-text-secondary uppercase text-[10px]">
                    <th className="py-3 pr-3">#</th>
                    <th className="py-3 pr-3">{t('admin_th_client')}</th>
                    <th className="py-3 pr-3">{t('admin_th_product')}</th>
                    <th className="py-3 pr-3">{t('admin_th_comment')}</th>
                    <th className="py-3 pr-3">{t('admin_th_status')}</th>
                    <th className="py-3">{t('admin_th_action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {quickOrders.map((q) => (
                    <tr key={q.id} className="border-b border-light-border/50 dark:border-dark-border/50">
                      <td className="py-3 pr-3 font-bold">#{q.id}</td>
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-light-text-main dark:text-white">{q.customer_name}</div>
                        <div className="text-[11px] text-light-text-secondary">{q.phone}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-semibold">{q.product_name}</div>
                        <div className="text-[11px] text-light-text-secondary">
                          {q.color || '—'} {q.price != null ? `• $${Number(q.price).toFixed(2)}` : ''}
                        </div>
                      </td>
                      <td className="py-3 pr-3 max-w-xs">{q.note || '—'}</td>
                      <td className="py-3 pr-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${STATUS_BADGE[q.status] || ''}`}>
                          {translateOrderStatus(q.status, t)}
                        </span>
                      </td>
                      <td className="py-3">
                        <select
                          value={q.status}
                          onChange={(e) => handleQuickOrderStatus(q.id, e.target.value)}
                          className="text-xs px-2.5 py-1.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st}>{translateOrderStatus(st, t)}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* B2B REQUESTS TAB */}
      {activeTab === 'b2b' && (
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-5 shadow-sm space-y-4">
          <h2 className="font-manrope font-bold text-base text-light-text-main dark:text-white">
            {t('admin_b2b_title')} ({b2bRequests.length})
          </h2>
          {b2bRequests.length === 0 ? (
            <div className="text-center py-10 text-xs text-light-text-secondary">
              {t('admin_b2b_empty')}
            </div>
          ) : (
            <div className="overflow-x-auto custom-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[720px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-light-border dark:border-dark-border text-light-text-secondary uppercase text-[10px]">
                    <th className="py-3 pr-3">#</th>
                    <th className="py-3 pr-3">{t('admin_th_company_contact')}</th>
                    <th className="py-3 pr-3">{t('admin_th_project_budget')}</th>
                    <th className="py-3 pr-3">{t('admin_th_description')}</th>
                    <th className="py-3 pr-3">{t('admin_th_status')}</th>
                    <th className="py-3">{t('admin_th_action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {b2bRequests.map((b) => (
                    <tr key={b.id} className="border-b border-light-border/50 dark:border-dark-border/50">
                      <td className="py-3 pr-3 font-bold">#{b.id}</td>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-light-text-main dark:text-white">{b.company}</div>
                        <div className="text-[11px] text-light-text-secondary">
                          {b.contact_name} • {b.phone}
                        </div>
                        {b.email && <div className="text-[10px] text-light-text-secondary">{b.email}</div>}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-semibold">{b.project_type}</div>
                        <div className="text-[11px] text-light-text-secondary">{b.budget || t('admin_no_budget')}</div>
                      </td>
                      <td className="py-3 pr-3 max-w-xs">{b.details || '—'}</td>
                      <td className="py-3 pr-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${STATUS_BADGE[b.status] || ''}`}>
                          {translateOrderStatus(b.status, t)}
                        </span>
                      </td>
                      <td className="py-3">
                        <select
                          value={b.status}
                          onChange={(e) => handleB2BStatus(b.id, e.target.value)}
                          className="text-xs px-2.5 py-1.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st}>{translateOrderStatus(st, t)}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 className="font-manrope font-bold text-base text-light-text-main dark:text-white">
              {t('admin_tab_products')} ({products.length})
            </h2>
            <button
              onClick={openCreateProduct}
              className="bg-primary text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md whitespace-nowrap"
            >
              {t('admin_add_product')}
            </button>
          </div>

          <div className="overflow-x-auto custom-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[680px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-light-border dark:border-dark-border text-light-text-secondary uppercase text-[10px]">
                  <th className="py-3 pr-3">{t('admin_th_product')}</th>
                  <th className="py-3 pr-3">{t('admin_th_category')}</th>
                  <th className="py-3 pr-3">{t('admin_th_brand')}</th>
                  <th className="py-3 pr-3">{t('admin_th_price')}</th>
                  <th className="py-3 pr-3">{t('admin_th_status')}</th>
                  <th className="py-3 text-right">{t('admin_th_actions')}</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b border-light-border/50 dark:border-dark-border/50">
                    <td className="py-3 pr-3 flex items-center gap-3">
                      <img src={resolveImageUrl(p.image)} alt={p.name} className="w-10 h-10 object-cover rounded-lg" />
                      <div>
                        <div className="font-bold text-light-text-main dark:text-white">{p.name}</div>
                        <div className="text-[10px] text-light-text-secondary">{p.id}</div>
                      </div>
                    </td>
                    <td className="py-3 pr-3">{translateCategory(p.category_key, p.category, t)}</td>
                    <td className="py-3 pr-3">{p.brand}</td>
                    <td className="py-3 pr-3 font-bold text-primary dark:text-dark-primary">${Number(p.price).toFixed(2)}</td>
                    <td className="py-3 pr-3">
                      <span className="px-2 py-0.5 rounded-full bg-light-bg dark:bg-dark-bg text-[10px] font-bold uppercase">
                        {translateProductStatus(p.status, t)}
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <button onClick={() => openEditProduct(p)} className="text-primary font-bold hover:underline">
                        {t('edit')}
                      </button>
                      <button onClick={() => handleDeleteProduct(p.id)} className="text-red-500 font-bold hover:underline">
                        {t('delete')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAXONOMY TAB */}
      {activeTab === 'taxonomy' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="font-manrope font-bold text-base text-light-text-main dark:text-white">{t('admin_categories')}</h2>
            <form onSubmit={handleCreateCategory} className="flex flex-col sm:flex-row gap-2 text-xs">
              <input
                type="text"
                required
                placeholder={t('admin_cat_key_placeholder')}
                value={newCat.key}
                onChange={(e) => setNewCat({ ...newCat, key: e.target.value })}
                className="flex-1 min-w-0 p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
              />
              <input
                type="text"
                required
                placeholder={t('admin_cat_name_placeholder')}
                value={newCat.name}
                onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                className="flex-1 min-w-0 p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
              />
              <button type="submit" className="bg-primary text-white px-4 py-2.5 rounded-lg font-bold">+</button>
            </form>
            <div className="space-y-2 text-xs">
              {categories.map((c) => (
                <div key={c.id} className="flex justify-between items-center p-3 rounded-xl bg-light-bg dark:bg-dark-bg">
                  <div>
                    <span className="font-bold text-light-text-main dark:text-white">{translateCategory(c.key, c.name, t)}</span>
                    <span className="text-light-text-secondary ml-2">({c.key})</span>
                  </div>
                  <button onClick={() => handleDeleteCategory(c.id)} className="text-red-500 font-bold hover:underline">
                    {t('delete')}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="font-manrope font-bold text-base text-light-text-main dark:text-white">{t('admin_brands')}</h2>
            <form onSubmit={handleCreateBrand} className="flex gap-2 text-xs">
              <input
                type="text"
                required
                placeholder={t('admin_brand_name_placeholder')}
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                className="flex-1 p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
              />
              <button type="submit" className="bg-primary text-white px-4 rounded-lg font-bold">+</button>
            </form>
            <div className="space-y-2 text-xs">
              {brands.map((b) => (
                <div key={b.id} className="flex justify-between items-center p-3 rounded-xl bg-light-bg dark:bg-dark-bg">
                  <span className="font-bold text-light-text-main dark:text-white">{b.name}</span>
                  <button onClick={() => handleDeleteBrand(b.id)} className="text-red-500 font-bold hover:underline">
                    {t('delete')}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 className="font-manrope font-bold text-base text-light-text-main dark:text-white">
              {t('admin_tab_users')} ({users.length})
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadUsers();
              }}
              className="flex flex-col sm:flex-row gap-2 text-xs w-full sm:w-auto"
            >
              <input
                type="text"
                placeholder={t('admin_users_search_placeholder')}
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="min-w-0 flex-1 sm:w-56 px-3 py-2 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
              />
              <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg font-bold whitespace-nowrap">
                {t('find')}
              </button>
            </form>
          </div>

          <div className="overflow-x-auto custom-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[640px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-light-border dark:border-dark-border text-light-text-secondary uppercase text-[10px]">
                  <th className="py-3 pr-3">{t('admin_th_user')}</th>
                  <th className="py-3 pr-3">{t('admin_th_phone')}</th>
                  <th className="py-3 pr-3">{t('admin_th_role')}</th>
                  <th className="py-3 pr-3">{t('admin_th_status')}</th>
                  <th className="py-3 text-right">{t('admin_th_action')}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="border-b border-light-border/50 dark:border-dark-border/50">
                      <td className="py-3 pr-3">
                        <div className="font-bold text-light-text-main dark:text-white">
                          {u.name} {isSelf && <span className="text-[10px] text-primary">{t('you')}</span>}
                        </div>
                        <div className="text-[11px] text-light-text-secondary">{u.email}</div>
                      </td>
                      <td className="py-3 pr-3">{u.phone || '—'}</td>
                      <td className="py-3 pr-3">
                        <select
                          disabled={isSelf}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="text-xs px-2 py-1 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg disabled:opacity-50"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>{translateRole(r, t)}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.is_active ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-500'
                          }`}
                        >
                          {u.is_active ? t('admin_user_active') : t('admin_user_blocked')}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          disabled={isSelf}
                          onClick={() => handleToggleActive(u.id)}
                          className="text-xs font-bold text-primary hover:underline disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {u.is_active ? t('admin_block_btn') : t('admin_unblock_btn')}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRODUCT MODAL */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setProductModalOpen(false)}
        >
          <div
            className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-3 border-b border-light-border dark:border-dark-border">
              <h3 className="font-manrope font-bold text-lg text-light-text-main dark:text-white">
                {editingProductId ? t('admin_modal_edit_product', { id: editingProductId }) : t('admin_modal_new_product')}
              </h3>
              <button onClick={() => setProductModalOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold">{t('admin_field_slug')} *</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingProductId)}
                    placeholder="e.g. modern-desk-lamp"
                    value={productForm.id}
                    onChange={(e) => setProductForm({ ...productForm, id: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_price')} *</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_category')} *</label>
                  <select
                    required
                    value={productForm.category_id}
                    onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{translateCategory(c.key, c.name, t)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_brand')} *</label>
                  <select
                    required
                    value={productForm.brand_id}
                    onChange={(e) => setProductForm({ ...productForm, brand_id: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_name_en')} *</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_name_ru')}</label>
                  <input
                    type="text"
                    value={productForm.name_ru}
                    onChange={(e) => setProductForm({ ...productForm, name_ru: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_name_uz')}</label>
                  <input
                    type="text"
                    value={productForm.name_uz}
                    onChange={(e) => setProductForm({ ...productForm, name_uz: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_status')}</label>
                  <select
                    value={productForm.status}
                    onChange={(e) => setProductForm({ ...productForm, status: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  >
                    {PRODUCT_STATUSES.map((s) => (
                      <option key={s} value={s}>{translateProductStatus(s, t)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_discount')}</label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    value={productForm.discount_percent}
                    onChange={(e) => setProductForm({ ...productForm, discount_percent: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold">{t('admin_field_desc_base')}</label>
                <textarea
                  rows={2}
                  value={productForm.desc}
                  onChange={(e) =>
                    setProductForm({ ...productForm, desc: e.target.value, desc_ru: e.target.value })
                  }
                  className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold">{t('admin_field_desc_uz')}</label>
                  <textarea
                    rows={2}
                    value={productForm.desc_uz}
                    onChange={(e) => setProductForm({ ...productForm, desc_uz: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_desc_en')}</label>
                  <textarea
                    rows={2}
                    value={productForm.desc_en}
                    onChange={(e) => setProductForm({ ...productForm, desc_en: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label className="font-bold">{t('admin_field_image')} *</label>
                  <input
                    type="text"
                    required
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_image2')}</label>
                  <input
                    type="text"
                    value={productForm.image2}
                    onChange={(e) => setProductForm({ ...productForm, image2: e.target.value })}
                    placeholder="/images/..."
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold block mb-1">{t('admin_field_upload_image')}</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleUploadImage}
                    disabled={uploadingImg}
                    className="w-full text-[11px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold">{t('admin_field_colors')}</label>
                  <input
                    type="text"
                    value={productForm.colors}
                    onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
                <div>
                  <label className="font-bold">{t('admin_field_color_hex')}</label>
                  <input
                    type="text"
                    value={productForm.color_hex}
                    onChange={(e) => setProductForm({ ...productForm, color_hex: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg"
                  />
                </div>
              </div>

              <div className="flex gap-6 pt-1">
                <label className="flex items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={productForm.in_stock}
                    onChange={(e) => setProductForm({ ...productForm, in_stock: e.target.checked })}
                  />
                  {t('admin_field_in_stock')}
                </label>
                <label className="flex items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={productForm.is_best_seller}
                    onChange={(e) => setProductForm({ ...productForm, is_best_seller: e.target.checked })}
                  />
                  {t('admin_field_best_seller')}
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-light-border dark:border-dark-border">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-light-border dark:border-dark-border font-bold"
                >
                  {t('cancel')}
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-primary text-white font-bold shadow-md">
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
