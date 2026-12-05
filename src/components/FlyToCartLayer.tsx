import { useEffect, useState } from 'react';
import { FlyParticle, useCart } from '../context/CartContext';

function Particle({ particle }: { particle: FlyParticle }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setActive(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const dx = particle.endX - particle.startX;
  const dy = particle.endY - particle.startY;

  return (
    <div
      aria-hidden="true"
      className="fixed z-50 pointer-events-none flex items-center justify-center w-7 h-7 rounded-full bg-primary text-on-primary font-headline text-[11px] font-bold shadow-md"
      style={{
        left: `${particle.startX - 14}px`,
        top: `${particle.startY - 14}px`,
        transform: active
          ? `translate3d(${dx}px, ${dy}px, 0) scale(0.5)`
          : 'translate3d(0, 0, 0) scale(1)',
        opacity: active ? 0.15 : 1,
        transition: 'transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 320ms ease-in',
      }}
    >
      {particle.label}
    </div>
  );
}

export function FlyToCartLayer() {
  const { flyParticles } = useCart();

  if (flyParticles.length === 0) return null;

  return (
    <>
      {flyParticles.map((p) => (
        <Particle key={p.id} particle={p} />
      ))}
    </>
  );
}
