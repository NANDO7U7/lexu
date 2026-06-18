'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=1200&auto=format&fit=crop',
];

const DEMO_CATEGORIES = [
  { name: 'Refrigeración', slug: 'refrigeracion', image: '/refrigerador.png' },
  { name: 'Cocción', slug: 'coccion', image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=600&auto=format&fit=crop' },
  { name: 'Lavado', slug: 'lavado', image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?q=80&w=600&auto=format&fit=crop' },
  { name: 'Pequeños Electrodomésticos', slug: 'pequenos-electrodomesticos', image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=600&auto=format&fit=crop' },
];

const DEMO_PRODUCTS = [
  {
    id: 'f1111111-1111-1111-1111-111111111111', name: 'Refrigerador Smart Bespoke 4 Puertas', slug: 'refrigerador-smart-bespoke', price: 3200, category: 'Refrigeración',
    rating: 4.9, badge: 'Nuevo', image: '/refrigerador.png',
  },
  {
    id: 'f2222221-2222-2222-2222-222222222222', name: 'Horno de Convección Empotrable Pro', slug: 'horno-conveccion-pro', price: 1250, category: 'Cocción',
    rating: 4.9, badge: 'Destacado', image: DEMO_CATEGORIES[1].image,
  },
  {
    id: 'f3333331-3333-3333-3333-333333333333', name: 'Centro de Lavado Inteligente AI Care', slug: 'centro-lavado-ai-care', price: 2450, category: 'Lavado',
    rating: 5.0, badge: 'Limitado', image: DEMO_CATEGORIES[2].image,
  },
  {
    id: 'f4444441-4444-4444-4444-444444444444', name: 'Cafetera Espresso Barista Touch', slug: 'cafetera-espresso-barista-touch', price: 1450, category: 'Pequeños Electrodomésticos',
    rating: 4.9, badge: 'Popular', image: DEMO_CATEGORIES[3].image,
  },
];

export default function HomePage() {
  const { addItem } = useCart();
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [categories, setCategories] = useState(DEMO_CATEGORIES);

  useEffect(() => {
    async function fetchData() {
      const { data: dbProducts } = await supabase
        .from('products')
        .select('*, categories(name)')
        .eq('active', true)
        .eq('featured', true)
        .limit(6);
      
      const { data: dbCategories } = await supabase
        .from('categories')
        .select('*')
        .limit(4);

      if (dbProducts?.length) setProducts(dbProducts.map(p => ({
        ...p, category: p.categories?.name, image: p.images?.[0]
      })));
      if (dbCategories?.length) setCategories(dbCategories.map(c => ({
        ...c, image: c.image_url
      })));
    }
    fetchData();
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section style={{
        position: 'relative',
        height: '85vh',
        minHeight: 600,
        overflow: 'hidden',
        backgroundColor: 'var(--primary-container)',
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${HERO_IMAGES[0]})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.5,
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(135deg, rgba(19,27,46,0.9) 0%, rgba(19,27,46,0.4) 100%)',
        }} />
        <div className="container" style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          maxWidth: 'var(--max-width)',
          margin: '0 auto',
          padding: '0 var(--margin-desktop)',
        }}>
          <span className="badge badge-info text-label-sm slide-up" style={{ marginBottom: 'var(--space-md)', width: 'fit-content' }}>
            Nueva Colección 2024
          </span>
          <h1 className="text-display-lg slide-up delay-1" style={{
            color: 'white',
            maxWidth: 650,
            marginBottom: 'var(--space-md)',
          }}>
            Innovación y Lujo para tu Hogar
          </h1>
          <p className="text-body-lg slide-up delay-2" style={{
            color: 'var(--primary-fixed-dim)',
            maxWidth: 500,
            marginBottom: 'var(--space-lg)',
          }}>
            Descubre electrodomésticos de alta gama que combinan tecnología inteligente y diseño vanguardista para elevar tu vida cotidiana.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }} className="slide-up delay-3">
            <Link href="/tienda" className="btn btn-primary btn-lg">
              Explorar Catálogo
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
            <Link href="/tienda" className="btn btn-lg" style={{
              backgroundColor: 'transparent',
              color: 'white',
              border: '1.5px solid rgba(255,255,255,0.3)',
            }}>
              Ver Tendencias
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="container" style={{
        padding: 'var(--space-xl) var(--margin-desktop)',
        maxWidth: 'var(--max-width)',
        margin: '0 auto',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
          <h2 className="text-headline-md" style={{ color: 'var(--primary)', marginBottom: 'var(--space-xs)' }}>
            Comprar por Categoría
          </h2>
          <p className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>
            Explora nuestras colecciones exclusivas
          </p>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 'var(--space-gutter)',
        }}>
          {categories.map((cat, i) => (
            <Link href={`/tienda?category=${cat.slug}`} key={i} style={{
              position: 'relative',
              aspectRatio: '3/4',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              cursor: 'pointer',
            }}>
              <img
                src={cat.image}
                alt={cat.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transition: 'transform 0.7s cubic-bezier(0.4,0,0.2,1)',
                }}
                onMouseEnter={e => e.target.style.transform = 'scale(1.1)'}
                onMouseLeave={e => e.target.style.transform = 'scale(1)'}
              />
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)',
              }} />
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: 'var(--space-md)',
              }}>
                <h3 className="text-label-md" style={{
                  color: 'white',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section style={{
        backgroundColor: 'var(--surface-container-low)',
        padding: 'var(--space-xl) 0',
      }}>
        <div className="container" style={{
          maxWidth: 'var(--max-width)',
          margin: '0 auto',
          padding: '0 var(--margin-desktop)',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: 'var(--space-lg)',
          }}>
            <div>
              <h2 className="text-headline-md" style={{ color: 'var(--primary)', marginBottom: 'var(--space-xs)' }}>
                Colección Destacada
              </h2>
              <p className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>
                Selección exclusiva de alta gama
              </p>
            </div>
            <Link href="/tienda" className="btn-text text-label-md" style={{ color: 'var(--secondary)' }}>
              Ver Todo →
            </Link>
          </div>

          <div className="product-grid">
            {products.map((product, i) => (
              <div key={product.id || i} className="card product-card">
                <div className="product-image">
                  <img src={product.image} alt={product.name} />
                  {product.badge && (
                    <div className="product-badge">
                      <span className={`badge ${product.badge === 'Nuevo' ? 'badge-primary' : 'badge-success'}`}>
                        {product.badge}
                      </span>
                    </div>
                  )}
                  <button className="favorite-btn">
                    <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 18 }}>favorite</span>
                  </button>
                  <div className="cart-overlay">
                    <button
                      className="btn btn-dark btn-full"
                      style={{ boxShadow: 'var(--shadow-lg)' }}
                      onClick={() => addItem({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        category: product.category,
                      })}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>shopping_bag</span>
                      Agregar al Carrito
                    </button>
                  </div>
                </div>
                <div className="product-info">
                  <p className="product-category">{product.category}</p>
                  <Link href={`/producto/${product.slug}`}>
                    <h3 className="product-name">{product.name}</h3>
                  </Link>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="product-price">{formatPrice(product.price)}</span>
                    <div className="product-rating">
                      <span className="material-symbols-outlined filled" style={{ fontSize: 14, color: 'var(--secondary)' }}>star</span>
                      <span className="text-label-sm">{product.rating}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="container" style={{
        maxWidth: 'var(--max-width)',
        margin: '0 auto',
        padding: 'var(--space-xl) var(--margin-desktop)',
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 'var(--space-gutter)',
          textAlign: 'center',
        }}>
          {[
            { icon: 'verified_user', title: 'Pagos 100% Seguros', desc: 'Pasarela encriptada con SSL' },
            { icon: 'local_shipping', title: 'Envío de Lujo Sin Costo', desc: 'En compras mayores a $500.00' },
            { icon: 'assignment_return', title: 'Devolución de 30 Días', desc: 'Garantía de satisfacción total' },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-xs)' }}>
              <span className="material-symbols-outlined" style={{
                fontSize: 32,
                color: 'var(--on-tertiary-container)',
                marginBottom: 'var(--space-xs)',
              }}>{item.icon}</span>
              <h3 className="text-label-md" style={{ color: 'var(--primary)' }}>{item.title}</h3>
              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section style={{
        backgroundColor: 'var(--primary-container)',
        padding: 'var(--space-xl) 0',
      }}>
        <div className="container" style={{
          maxWidth: 600,
          margin: '0 auto',
          textAlign: 'center',
          padding: '0 var(--margin-desktop)',
        }}>
          <h2 className="text-headline-md" style={{ color: 'white', marginBottom: 'var(--space-xs)' }}>
            Únete al Círculo LUXE
          </h2>
          <p className="text-body-md" style={{ color: 'var(--primary-fixed-dim)', marginBottom: 'var(--space-lg)' }}>
            Recibe acceso exclusivo a lanzamientos, ofertas especiales y guías de diseño de interiores.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
            <input
              type="email"
              placeholder="Introduce tu correo electrónico"
              className="input"
              style={{ flex: 1 }}
            />
            <button className="btn btn-primary">Suscribirse</button>
          </div>
        </div>
      </section>

      <style jsx>{`
        @media (max-width: 768px) {
          section > div[style*="grid-template-columns: repeat(4"] {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          section > div[style*="grid-template-columns: repeat(3"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
}
