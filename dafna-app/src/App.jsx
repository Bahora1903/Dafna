import React, { Suspense, lazy, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Context Providers
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { WebSocketProvider } from './context/WebSocketContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MobileNavBar from './components/MobileNavBar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetails from './pages/ProductDetails';
import Checkout from './pages/Checkout';
import Favorites from './pages/Favorites';
import Delivery from './pages/Delivery';
import Addresses from './pages/Addresses';
import About from './pages/About';
import Search from './pages/Search';
import Compare from './pages/Compare';
import Profile from './pages/Profile';
import OrderConfirmed from './pages/OrderConfirmed';
import Login from './pages/Login';
import Register from './pages/Register';
import B2B from './pages/B2B';
import NotFound from './pages/NotFound';

const Admin = lazy(() => import('./pages/Admin'));

function AppContent() {
  const { t } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-light-bg dark:bg-dark-bg text-light-text-main dark:text-dark-text-main flex flex-col font-inter">
      <Header onOpenSidebar={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-grow min-w-0 pt-[128px] md:pt-[124px] xl:pt-[134px] pb-24 md:pb-0">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/delivery" element={<Delivery />} />
          <Route path="/about" element={<About />} />
          <Route path="/search" element={<Search />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/confirmed" element={<OrderConfirmed />} />
          <Route path="/b2b" element={<B2B />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected User Routes */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/addresses"
            element={
              <ProtectedRoute>
                <Addresses />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Route (lazy-loaded to keep main bundle slim) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Suspense
                  fallback={
                    <div className="min-h-[50vh] flex items-center justify-center text-xs font-bold text-light-text-secondary">
                      {t('admin_loading')}
                    </div>
                  }
                >
                  <Admin />
                </Suspense>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <MobileNavBar />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <WebSocketProvider>
              <CartProvider>
                <FavoritesProvider>
                  <Router>
                    <AppContent />
                  </Router>
                </FavoritesProvider>
              </CartProvider>
            </WebSocketProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
