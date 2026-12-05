import { useEffect, useRef, useState } from 'react';
import { GROCERY_CATEGORIES, GroceryCategory } from '../types/grocery';

export type CategoryFilter = 'all' | GroceryCategory;

interface CategoryTabsProps {
  activeCategory: CategoryFilter;
  onSelectCategory: (cat: CategoryFilter) => void;
}

const ALL_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All Items' },
  ...GROCERY_CATEGORIES.map((c) => ({ id: c, label: c })),
];

export function CategoryTabs({ activeCategory, onSelectCategory }: CategoryTabsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  useEffect(() => {
    const activeBtn = buttonRefs.current[activeCategory];
    if (!activeBtn) return;

    setIndicatorStyle({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
    });

    activeBtn.scrollIntoView({
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [activeCategory]);

  useEffect(() => {
    const handleResize = () => {
      const activeBtn = buttonRefs.current[activeCategory];
      if (activeBtn) {
        setIndicatorStyle({ left: activeBtn.offsetLeft, width: activeBtn.offsetWidth });
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeCategory]);

  return (
    <section aria-label="Grocery Categories" className="-mx-lg px-lg">
      <div
        ref={containerRef}
        className="relative flex items-center gap-sm overflow-x-auto no-scrollbar pb-1 pt-0.5"
      >
        {/* Sliding Active Pill Indicator */}
        {indicatorStyle.width > 0 && (
          <div
            aria-hidden="true"
            className="absolute top-0.5 bottom-1 rounded-full bg-primary shadow-sm pointer-events-none transition-[transform,width] duration-200 ease-surface-enter"
            style={{
              width: `${indicatorStyle.width}px`,
              transform: `translateX(${indicatorStyle.left}px)`,
            }}
          />
        )}

        {ALL_TABS.map((tab) => {
          const isSelected = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                buttonRefs.current[tab.id] = el;
              }}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectCategory(tab.id)}
              className={`relative z-10 inline-flex items-center px-4 py-2 rounded-full font-label text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                isSelected
                  ? 'text-on-primary'
                  : 'bg-surface-container-lowest text-on-surface border border-outline-variant hover:border-primary'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
