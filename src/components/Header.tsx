import { Link } from 'react-router-dom';
import { QrCode, Search, ShieldCheck, Store, X, Zap } from 'lucide-react';
import { storeConfig } from '../config/storeConfig';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenQr: () => void;
}

export function Header({ searchQuery, onSearchChange, onOpenQr }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant shadow-sm">
      <div className="max-w-5xl mx-auto px-lg py-md flex flex-col gap-md">
        <div className="flex items-center justify-between gap-sm">
          <div className="flex items-center gap-sm min-w-0">
            <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm">
              <Store className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="font-headline text-base sm:text-lg font-semibold text-on-surface truncate leading-tight">
                {storeConfig.storeName}
              </h1>
              <div className="flex items-center gap-xs mt-0.5">
                <span
                  role="status"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-[11px] font-semibold"
                >
                  <Zap className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>15 Mins Pickup / Delivery</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-xs sm:gap-sm shrink-0">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-full bg-surface-container-low text-on-surface-variant border border-outline-variant hover:border-primary hover:text-primary font-label text-xs font-semibold transition-colors duration-state-change"
              title="Staff Order Verification Admin"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Staff Admin</span>
              <span className="sm:hidden">Admin</span>
            </Link>

            <button
              type="button"
              onClick={onOpenQr}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:border-primary font-label text-xs font-semibold whitespace-nowrap transition-colors duration-state-change active:scale-95"
            >
              <QrCode className="w-4 h-4 text-primary" aria-hidden="true" />
              <span>Shop QR</span>
            </button>
          </div>
        </div>

        {/* Rounded Instant Search Bar */}
        <label className="relative flex items-center w-full">
          <span className="sr-only">Search groceries by item or category</span>
          <Search
            className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search atta, rice, dal, oil, dairy, snacks..."
            className="w-full rounded-full border border-outline-variant bg-surface pl-10 pr-10 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-shadow duration-state-change"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 w-6 h-6 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </label>
      </div>
    </header>
  );
}
