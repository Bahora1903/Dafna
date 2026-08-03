import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { mockProducts } from '../data/products';
import ProductCard from '../components/ProductCard';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();

  const product = mockProducts.find(p => p.id === id);

  useEffect(() => {
    if (!product) {
      navigate('/404');
    }
  }, [product, navigate]);

  if (!product) return null;

  const [activeImg, setActiveImg] = useState(product.image);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('desc');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setActiveImg(product.image);
    setSelectedColor(product.colors[0]);
    setQuantity(1);
  }, [product]);

  const handleAddCart = () => {
    addToCart(product, quantity, selectedColor);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const images = [product.image, product.image2].filter(Boolean);
  const favorited = isFavorite(product.id);

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-margin-desktop py-10">
      
      {/* Breadcrumbs */}
      <div className="flex gap-2 text-xs text-light-text-secondary dark:text-dark-text-secondary opacity-80 mb-8">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-primary">Catalog</Link>
        <span>/</span>
        <span className="font-bold text-primary dark:text-dark-primary">{t(`${product.id}_name`)}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        
        {/* Left Column: Galleries */}
        <div className="space-y-4">
          <div className="aspect-square w-full rounded-2xl overflow-hidden bg-light-bg dark:bg-dark-card border border-light-border dark:border-dark-border relative group shadow-sm">
            <img 
              src={activeImg} 
              alt={product.name} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {product.rating >= 4.9 && (
              <span className="absolute top-4 left-4 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                VIP Selection
              </span>
            )}
          </div>
          
          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 bg-white dark:bg-dark-card transition-all ${
                    activeImg === img ? 'border-primary' : 'border-light-border dark:border-dark-border opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Sticky panel */}
        <div className="space-y-6 md:sticky md:top-24">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-extrabold text-light-text-secondary dark:text-dark-accent tracking-widest">
              {product.category}
            </span>
            <h1 className="font-manrope font-extrabold text-2xl md:text-4xl text-light-text-main dark:text-white leading-tight">
              {t(`${product.id}_name`)}
            </h1>
            
            <div className="flex items-center gap-4 text-xs mt-1">
              <div className="flex items-center gap-1 text-yellow-500">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="font-bold text-light-text-main dark:text-white">{product.rating}</span>
              </div>
              <span className="text-light-border dark:text-dark-border">|</span>
              <span className="text-light-text-secondary dark:text-dark-text-secondary">{product.reviewsCount} reviews</span>
              <span className="text-light-border dark:text-dark-border">|</span>
              <span className="text-green-500 font-bold">In stock</span>
            </div>
          </div>

          <div className="text-3xl font-manrope font-extrabold text-primary dark:text-dark-primary tracking-tight">
            ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>

          <p className="text-xs md:text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
            {t(`${product.id}_desc`)}
          </p>

          {/* Color swatches */}
          <div className="space-y-3 pt-4 border-t border-light-border dark:border-dark-border">
            <h4 className="text-xs uppercase font-bold text-light-text-secondary dark:text-dark-text-secondary tracking-wider">
              Select Variant: <span className="text-light-text-main dark:text-white font-extrabold ml-1">{selectedColor}</span>
            </h4>
            <div className="flex gap-3">
              {product.colors.map((color, idx) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`w-8 h-8 rounded-full border-2 transition-all relative ${
                    selectedColor === color ? 'border-primary ring-2 ring-primary/20 scale-105' : 'border-light-border dark:border-dark-border hover:scale-105'
                  }`}
                  style={{ backgroundColor: product.colorHex ? product.colorHex[idx] : '#cccccc' }}
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* Quantity and Actions */}
          <div className="space-y-4 pt-4 border-t border-light-border dark:border-dark-border">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-light-border dark:border-dark-border rounded-lg bg-white dark:bg-dark-card">
                <button 
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                  className="px-4 py-2.5 hover:bg-light-border dark:hover:bg-dark-border text-light-text-main dark:text-white font-bold transition-all"
                >
                  -
                </button>
                <span className="px-4 py-2.5 font-bold text-light-text-main dark:text-white text-sm w-12 text-center">{quantity}</span>
                <button 
                  onClick={() => setQuantity(prev => prev + 1)}
                  className="px-4 py-2.5 hover:bg-light-border dark:hover:bg-dark-border text-light-text-main dark:text-white font-bold transition-all"
                >
                  +
                </button>
              </div>

              {/* Fav toggler */}
              <button 
                onClick={() => toggleFavorite(product)}
                className="w-12 h-12 border border-light-border dark:border-dark-border rounded-lg flex items-center justify-center text-light-text-main dark:text-white hover:bg-light-bg dark:hover:bg-dark-card transition-colors active:scale-95"
              >
                <span className={`material-symbols-outlined ${
                  favorited ? 'text-red-500' : 'text-light-text-secondary dark:text-dark-text-secondary'
                }`} style={{ fontVariationSettings: favorited ? "'FILL' 1" : "" }}>
                  favorite
                </span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={handleAddCart}
                className={`flex-1 py-4 rounded-lg font-bold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all text-white ${
                  added ? 'bg-green-600' : 'bg-primary hover:bg-primary-hover dark:bg-dark-primary'
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  {added ? 'check' : 'shopping_cart'}
                </span>
                {added ? t('added_to_cart') : t('add_to_cart')}
              </button>
              <button 
                onClick={() => {
                  addToCart(product, quantity, selectedColor);
                  navigate('/checkout');
                }}
                className="flex-1 py-4 border-2 border-primary dark:border-dark-primary text-primary dark:text-dark-primary rounded-lg font-bold text-sm hover:bg-primary/5 dark:hover:bg-white/5 transition-all active:scale-95"
              >
                {t('buy_now')}
              </button>
            </div>
          </div>

          {/* Details Tabs */}
          <div className="space-y-4 pt-6 border-t border-light-border dark:border-dark-border">
            <div className="flex border-b border-light-border dark:border-dark-border">
              {['desc', 'specs', 'delivery'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2 pr-6 text-xs font-bold uppercase transition-all border-b-2 ${
                    activeTab === tab 
                      ? 'border-primary text-primary dark:text-dark-primary' 
                      : 'border-transparent text-light-text-secondary dark:text-dark-text-secondary opacity-70'
                  }`}
                >
                  {t(`${tab}_tab`)}
                </button>
              ))}
            </div>
            
            <div className="text-xs leading-relaxed text-light-text-secondary dark:text-dark-text-secondary space-y-2">
              {activeTab === 'desc' && <p>{product.desc}</p>}
              
              {activeTab === 'specs' && (
                <table className="w-full text-left border-collapse text-xs">
                  <tbody>
                    <tr className="border-b border-light-border dark:border-dark-border">
                      <td className="py-2.5 font-bold w-1/3 text-light-text-main dark:text-white">{t('dimensions')}</td>
                      <td className="py-2.5">{product.specs.dimensions}</td>
                    </tr>
                    <tr className="border-b border-light-border dark:border-dark-border">
                      <td className="py-2.5 font-bold text-light-text-main dark:text-white">{t('material')}</td>
                      <td className="py-2.5">{product.specs.material}</td>
                    </tr>
                    <tr className="border-b border-light-border dark:border-dark-border">
                      <td className="py-2.5 font-bold text-light-text-main dark:text-white">{t('filling')}</td>
                      <td className="py-2.5">{product.specs.filling}</td>
                    </tr>
                    <tr className="border-b border-light-border dark:border-dark-border">
                      <td className="py-2.5 font-bold text-light-text-main dark:text-white">{t('origin')}</td>
                      <td className="py-2.5">{product.specs.origin}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 font-bold text-light-text-main dark:text-white">{t('warranty')}</td>
                      <td className="py-2.5">{product.specs.warranty}</td>
                    </tr>
                  </tbody>
                </table>
              )}

              {activeTab === 'delivery' && (
                <p>
                  We offer premium delivery services across all regions of Uzbekistan. Custom assembly is available upon arrival. Warranties range from 2 to 10 years depending on furniture class.
                </p>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Cross sells Related list */}
      <section className="mt-20 pt-10 border-t border-light-border dark:border-dark-border">
        <h3 className="font-manrope font-extrabold text-xl md:text-2xl text-light-text-main dark:text-white mb-8">
          Complete the Look
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {mockProducts.filter(p => p.id !== product.id).slice(0, 4).map(prod => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

    </div>
  );
}
