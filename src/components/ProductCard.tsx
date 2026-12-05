import { Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Product } from '../types/grocery';

interface ProductCardProps {
  product: Product;
  index: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
  const { getQuantity, addItem, incrementItem, decrementItem } = useCart();
  const qty = getQuantity(product.id);
  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  // Cap stagger delay so items further down still appear briskly within 150-350ms
  const staggerDelay = Math.min(index, 8) * 28;

  return (
    <article
      style={{ animationDelay: `${staggerDelay}ms` }}
      className="animate-card-enter h-full bg-surface-container-lowest rounded-lg border border-outline-variant p-md flex flex-col justify-between gap-sm shadow-sm hover:shadow-md hover:border-primary/40 transition-shadow duration-state-change"
    >
      <div className="flex flex-col gap-sm">
        <div className="relative w-full h-28 sm:h-32 bg-surface rounded-md overflow-hidden flex items-center justify-center p-xs">
          <img
            src={product.image}
            alt={`${product.name} ${product.packSize}`}
            loading="lazy"
            className="w-full h-full object-contain transition-transform duration-200 hover:scale-105"
          />
          {discountPct > 0 && (
            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-primary text-on-primary font-headline text-[10px] font-bold tracking-tight">
              {discountPct}% OFF
            </span>
          )}
          {product.badge && discountPct === 0 && (
            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container font-label text-[10px] font-semibold">
              {product.badge}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="font-label text-[10px] uppercase tracking-wide text-on-surface-variant/80 truncate">
            {product.category}
          </span>
          <h3 className="font-title text-sm font-semibold text-on-surface leading-snug line-clamp-2 min-h-[2.4rem]">
            {product.name}
          </h3>
          <p className="font-body text-xs text-on-surface-variant">{product.packSize}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-xs pt-xs border-t border-outline-variant/50">
        <div className="flex flex-col leading-tight">
          <span className="font-headline text-base font-semibold text-on-surface tabular-nums">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {product.mrp > product.price && (
            <span className="font-body text-[11px] text-outline line-through tabular-nums">
              ₹{product.mrp.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {qty === 0 ? (
          <button
            type="button"
            onClick={(e) => addItem(product, e.currentTarget)}
            className="bg-surface-container-lowest text-primary border border-primary px-3.5 py-1.5 rounded-sm font-headline text-xs font-semibold hover:bg-primary-container active:scale-95 transition-all duration-state-change"
          >
            ADD
          </button>
        ) : (
          <div className="inline-flex items-center bg-primary text-on-primary rounded-sm overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => decrementItem(product.id)}
              aria-label={`Decrease quantity of ${product.name}`}
              className="px-2 py-1.5 hover:bg-secondary active:scale-90 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="px-2 font-headline text-xs font-semibold tabular-nums min-w-[1.5rem] text-center">
              {qty}
            </span>
            <button
              type="button"
              onClick={(e) => incrementItem(product.id, e.currentTarget)}
              aria-label={`Increase quantity of ${product.name}`}
              className="px-2 py-1.5 hover:bg-secondary active:scale-90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
