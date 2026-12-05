import { useMemo, useState } from 'react';
import { SearchX, Sparkles } from 'lucide-react';
import { CartDrawer } from '../components/CartDrawer';
import { CategoryFilter, CategoryTabs } from '../components/CategoryTabs';
import { FloatingCartBar } from '../components/FloatingCartBar';
import { FlyToCartLayer } from '../components/FlyToCartLayer';
import { Header } from '../components/Header';
import { ProductCard } from '../components/ProductCard';
import { ShopQrModal } from '../components/ShopQrModal';
import { storeConfig } from '../config/storeConfig';
import { products } from '../data/products';

export function StorefrontPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = activeCategory === 'all' || p.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.packSize.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeCategory]);

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenQr={() => setIsQrOpen(true)}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-lg pt-lg pb-28 flex flex-col gap-lg">
        {/* Promotional Hero Banner */}
        <section
          aria-label="Store Promotion"
          className="relative rounded-lg overflow-hidden border border-outline-variant shadow-sm min-h-[168px] sm:min-h-[200px] flex items-end"
        >
          <img
            src="./images/hero-banner.jpg"
            alt={`Fresh daily groceries and kitchen staples from ${storeConfig.storeName}`}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/45 to-transparent" />
          <div className="relative z-10 p-lg sm:p-xl flex flex-col gap-xs w-full">
            <span className="inline-flex items-center gap-1 self-start px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label text-[11px] font-semibold">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Fresh Daily Stock</span>
            </span>
            <h2 className="font-headline text-xl sm:text-2xl font-semibold text-on-primary text-balance">
              Neighborhood Staples in 15 Mins
            </h2>
            <p className="font-body text-xs sm:text-sm text-on-primary/90">
              Zero delivery fee on local orders • Instant WhatsApp itemized bill
            </p>
          </div>
        </section>

        {/* Smooth Category Filter Tabs */}
        <CategoryTabs
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />

        {/* Section Heading */}
        <div className="flex items-center justify-between gap-sm">
          <h2 className="font-headline text-base sm:text-lg font-semibold text-on-surface">
            {activeCategory === 'all' ? 'Popular Daily Essentials' : activeCategory}
          </h2>
          <span className="font-body text-xs text-on-surface-variant tabular-nums">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <section
            aria-label="Grocery Products"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-md items-stretch"
          >
            {filteredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </section>
        ) : (
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-xl flex flex-col items-center text-center gap-sm shadow-sm">
            <div className="w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center">
              <SearchX className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="font-headline text-base font-semibold text-on-surface">
              No matching groceries found
            </h3>
            <p className="font-body text-xs text-on-surface-variant max-w-xs">
              Try searching for atta, rice, dal, oil, ghee, butter, chai, almonds, or clear your
              filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-xs bg-primary hover:bg-secondary text-on-primary px-4 py-2 rounded-md font-headline text-xs font-semibold transition-colors"
            >
              Show All Items
            </button>
          </div>
        )}
      </main>

      <FlyToCartLayer />
      <FloatingCartBar onOpenCart={() => setIsCartOpen(true)} />

      <CartDrawer open={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <ShopQrModal open={isQrOpen} onClose={() => setIsQrOpen(false)} />
    </div>
  );
}
