import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface FloatingCartBarProps {
  onOpenCart: () => void;
}

export function FloatingCartBar({ onOpenCart }: FloatingCartBarProps) {
  const { totalItems, totalAmount, totalSavings, bounceTick } = useCart();

  if (totalItems === 0) return null;

  return (
    <div className="fixed bottom-4 left-0 right-0 z-40 px-lg pointer-events-none">
      <div className="max-w-lg mx-auto pointer-events-auto animate-float-bar">
        <button
          type="button"
          onClick={onOpenCart}
          className="w-full bg-primary hover:bg-secondary text-on-primary rounded-lg px-lg py-3 shadow-xl flex items-center justify-between gap-md transition-colors duration-state-change active:scale-[0.99]"
        >
          <div className="flex items-center gap-sm">
            <div
              id="floating-cart-target"
              key={bounceTick}
              className="animate-cart-bounce relative w-10 h-10 rounded-md bg-on-primary/15 flex items-center justify-center"
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-primary-container text-on-primary-container font-headline text-[11px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                {totalItems}
              </span>
            </div>
            <div className="flex flex-col items-start text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-label text-xs font-medium text-on-primary/90 tabular-nums">
                  {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
                </span>
                {totalSavings > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-on-primary/20 font-label text-[10px] font-semibold">
                    Save ₹{totalSavings.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <span className="font-headline text-base font-bold text-on-primary tabular-nums">
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 bg-surface-container-lowest text-primary px-4 py-2 rounded-md font-headline text-sm font-semibold shadow-sm">
            <span>View Cart</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </span>
        </button>
      </div>
    </div>
  );
}
