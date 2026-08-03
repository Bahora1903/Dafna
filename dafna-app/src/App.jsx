import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Context Providers
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MobileNavBar from './components/MobileNavBar';
import Footer from './components/Footer';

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
import NotFound from './pages/NotFound';

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg text-on-surface dark:text-dark-text-main flex flex-col font-inter">
      {/* Smart Double-Nav Header */}
      <Header onOpenSidebar={() => setSidebarOpen(true)} />
      
      {/* Mobile Sidebar Navigation Drawer */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Viewport Container */}
      <main className="flex-grow pt-28 md:pt-36 pb-20 md:pb-0">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/delivery" element={<Delivery />} />
          <Route path="/addresses" element={<Addresses />} />
          <Route path="/about" element={<About />} />
          <Route path="/search" element={<Search />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/confirmed" element={<OrderConfirmed />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* Mobile Persistent Sticky Bottom Tab Bar */}
      <MobileNavBar />

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CartProvider>
          <FavoritesProvider>
            <Router>
              <AppContent />
            </Router>
          </FavoritesProvider>
        </CartProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
