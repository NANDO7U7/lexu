'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { formatPrice, calculateTax, calculateShipping } from '@/lib/utils';

export default function CarritoPage() {
  const { items, removeItem, updateQuantity, clearCart, subtotal } = useCart();
  const shipping = calculateShipping(subtotal);
  const tax = calculateTax(subtotal);
  const total = subtotal + shipping + tax;

  if (items.length === 0) {
    return (
      <div style={{
        maxWidth: 'var(--max-width)', margin: '0 auto',
        padding: 'var(--space-xl) var(--margin-desktop)',
        textAlign: 'center', minHeight: '60vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: 64, color: 'var(--outline-variant)', marginBottom: 'var(--space-md)' }}>shopping_cart</span>
        <h1 className="text-headline-md" style={{ marginBottom: 'var(--space-sm)' }}>Tu Carrito está Vacío</h1>
        <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', marginBottom: 'var(--space-lg)' }}>
          Descubre nuestra selección exclusiva de electrodomésticos de alta gama.
        </p>
        <Link href="/tienda" className="btn btn-primary">Comenzar a Comprar</Link>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: 'var(--max-width)', margin: '0 auto',
      padding: 'var(--space-lg) var(--margin-desktop)', minHeight: '100vh',
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: '8fr 4fr', gap: 'var(--space-gutter)' }}>
        {/* Items */}
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--outline-variant)', paddingBottom: 'var(--space-base)' }}>
            <h1 className="text-headline-md" style={{ color: 'var(--primary)' }}>Tu Carrito ({items.length} artículos)</h1>
            <button className="text-label-md" style={{ color: 'var(--secondary)', background: 'none', border: 'none', cursor: 'pointer' }}
              onMouseEnter={e => e.target.style.textDecoration = 'underline'}
              onMouseLeave={e => e.target.style.textDecoration = 'none'}
              onClick={clearCart}
            >Vaciar Todo</button>
          </div>

          {items.map((item, index) => (
            <div key={index} style={{
              backgroundColor: 'var(--surface-container-lowest)',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--outline-variant)',
              borderRadius: 'var(--radius)',
              padding: 'var(--space-md)',
              display: 'flex',
              gap: 'var(--space-md)',
              alignItems: 'center',
            }}>
              <div style={{ width: 128, height: 128, borderRadius: 'var(--radius)', overflow: 'hidden', backgroundColor: 'var(--surface-container-low)', flexShrink: 0 }}>
                <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <p className="text-label-sm" style={{ color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.category || 'LUXE Electro'}</p>
                    <h3 className="text-headline-sm">{item.name}</h3>
                  </div>
                  <p className="text-headline-sm" style={{ color: 'var(--primary)' }}>{formatPrice(item.price)}</p>
                </div>
                <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginTop: 4 }}>
                  {item.size ? `Tamaño: ${item.size}` : ''}{item.size && item.color ? ' | ' : ''}{item.color ? `Color: ${item.color}` : ''}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'var(--space-base)' }}>
                  <div className="qty-selector">
                    <button onClick={() => updateQuantity(index, item.quantity - 1)}>
                      <span className="material-symbols-outlined text-label-md">remove</span>
                    </button>
                    <input type="number" value={item.quantity} readOnly min="1" />
                    <button onClick={() => updateQuantity(index, item.quantity + 1)}>
                      <span className="material-symbols-outlined text-label-md">add</span>
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(index)}
                    style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--on-surface-variant)', transition: 'color 0.2s', background: 'none', border: 'none', cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--error)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--on-surface-variant)'}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                    <span className="text-label-md">Eliminar</span>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Trust */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-sm)', padding: 'var(--space-md) 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--on-surface-variant)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 20, height: 20, color: 'var(--on-tertiary-container)', flexShrink: 0 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.599-3.75A11.952 11.952 0 0 1 12 2.714Z" />
              </svg>
              <span className="text-label-md">Pagos 100% Seguros</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--on-surface-variant)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 20, height: 20, color: 'var(--on-tertiary-container)', flexShrink: 0 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.129-1.125v-3.07b1.125 1.125 0 0 0-.328-.796l-3.07-3.07a1.125 1.125 0 0 0-.796-.328H17.25m-15 1.5V6.75A2.25 2.25 0 0 1 4.5 4.5h10.5a2.25 2.25 0 0 1 2.25 2.25v7.5m-15 0h15" />
              </svg>
              <span className="text-label-md">Envío Gratis desde $500</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--on-surface-variant)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 20, height: 20, color: 'var(--on-tertiary-container)', flexShrink: 0 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
              </svg>
              <span className="text-label-md">Garantía de 30 Días</span>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="fade-in delay-1">
          <div className="sticky-summary">
            <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 'var(--space-md)' }}>Resumen del Pedido</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>Subtotal</span>
                <span className="text-body-md">{formatPrice(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>Envío Estimado</span>
                <span className="text-body-md" style={{ color: shipping === 0 ? 'var(--on-tertiary-container)' : 'inherit', fontWeight: shipping === 0 ? 500 : 400 }}>
                  {shipping === 0 ? 'GRATIS' : formatPrice(shipping)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>Impuestos</span>
                <span className="text-body-md">{formatPrice(tax)}</span>
              </div>
              <div style={{ borderTop: '1px solid var(--outline-variant)', paddingTop: 'var(--space-sm)', marginTop: 'var(--space-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <span className="text-headline-sm">Total</span>
                  <span className="text-headline-md" style={{ color: 'var(--primary)' }}>{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            {/* Promo */}
            <div style={{ marginTop: 'var(--space-md)' }}>
              <label className="text-label-md" style={{ color: 'var(--on-surface-variant)', display: 'block', marginBottom: 'var(--space-base)' }}>Código Promocional</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input" placeholder="Introduce el código" style={{ flex: 1 }} />
                <button style={{
                  backgroundColor: 'var(--surface-container-highest)',
                  padding: '0 16px',
                  borderRadius: 'var(--radius)',
                  fontWeight: 600,
                  fontSize: 14,
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.target.style.backgroundColor = 'var(--surface-container-high)'}
                onMouseLeave={e => e.target.style.backgroundColor = 'var(--surface-container-highest)'}
                >Aplicar</button>
              </div>
            </div>

            {/* CTA */}
            <Link href="/checkout" className="btn btn-primary btn-full btn-lg" style={{ marginTop: 'var(--space-md)', textDecoration: 'none' }}>
              <span>Proceder al Pago</span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" style={{ width: 16, height: 16 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>

            {/* Payment Methods */}
            <div style={{ paddingTop: 'var(--space-sm)', textAlign: 'center' }}>
              <p className="text-label-sm" style={{ color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Aceptamos</p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-md)', opacity: 0.6, color: 'var(--on-surface)' }}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: 28, height: 28 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
                </svg>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: 28, height: 28 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 10.5h6m-6 3h6m-6 3h6M9 7.5h6" />
                </svg>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: 28, height: 28 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5h16.5c.621 0 1.125.504 1.125 1.125v12.75c0 .621-.504 1.125-1.125 1.125H3.75A1.125 1.125 0 0 1 2.625 18V5.625C2.625 5.004 3.129 4.5 3.75 4.5Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 14.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
