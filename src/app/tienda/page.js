'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';

const DEMO_PRODUCTS = [
  { id: 'f1111111-1111-1111-1111-111111111111', name: 'Refrigerador Smart Bespoke 4 Puertas', slug: 'refrigerador-smart-bespoke', price: 3200, category: 'Refrigeración', rating: 4.9, badge: 'Nuevo', image: '/refrigerador.png' },
  { id: 'f1111112-1111-1111-1111-111111111111', name: 'Cava de Vinos Premium Sommelier', slug: 'cava-vinos-sommelier', price: 1800, category: 'Refrigeración', rating: 4.8, badge: null, image: '/cava.png' },
  { id: 'f2222221-2222-2222-2222-222222222222', name: 'Horno de Convección Empotrable Pro', slug: 'horno-conveccion-pro', price: 1250, category: 'Cocción', rating: 4.9, badge: 'Destacado', image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=600&auto=format&fit=crop' },
  { id: 'f2222222-2222-2222-2222-222222222222', name: 'Parrilla de Inducción FlexiZone', slug: 'parrilla-induccion-flexizone', price: 899, category: 'Cocción', rating: 4.7, badge: null, image: 'https://images.unsplash.com/photo-1506084868230-bb9d95c24759?q=80&w=600&auto=format&fit=crop' },
  { id: 'f2222223-2222-2222-2222-222222222222', name: 'Microondas con Grill Inverter 1200W', slug: 'microondas-grill-inverter', price: 420, category: 'Cocción', rating: 4.6, badge: null, image: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?q=80&w=600&auto=format&fit=crop' },
  { id: 'f3333331-3333-3333-3333-333333333333', name: 'Centro de Lavado Inteligente AI Care', slug: 'centro-lavado-ai-care', price: 2450, category: 'Lavado', rating: 5.0, badge: 'Limitado', image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?q=80&w=600&auto=format&fit=crop' },
  { id: 'f3333332-3333-3333-3333-333333333333', name: 'Lavavajillas Ultrasilencioso 39dB', slug: 'lavavajillas-silencioso-39db', price: 1150, category: 'Lavado', rating: 4.8, badge: null, image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=600&auto=format&fit=crop' },
  { id: 'f4444441-4444-4444-4444-444444444444', name: 'Cafetera Espresso Barista Touch', slug: 'cafetera-espresso-barista-touch', price: 1450, category: 'Pequeños Electrodomésticos', rating: 4.9, badge: 'Popular', image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=600&auto=format&fit=crop' },
  { id: 'f4444442-4444-4444-4444-444444444444', name: 'Freidora de Aire Dual Zone XL 9.5L', slug: 'freidora-aire-dualzone', price: 299, category: 'Pequeños Electrodomésticos', rating: 4.8, badge: 'Oferta', image: '/freidora.png' },
  { id: 'f4444443-4444-4444-4444-444444444444', name: 'Licuadora Profesional V-Pro 1500W', slug: 'licuadora-vpro-1500w', price: 349, category: 'Pequeños Electrodomésticos', rating: 4.7, badge: null, image: 'https://images.unsplash.com/photo-1578643463396-0997cb5328c1?q=80&w=600&auto=format&fit=crop' },
];

const CATEGORIES = ['Todas las Colecciones', 'Refrigeración', 'Cocción', 'Lavado', 'Pequeños Electrodomésticos'];
const BRANDS = ['Bespoke', 'Sommelier', 'MasterChef', 'AI Care', 'V-Pro'];

export default function TiendaPage() {
  const { addItem } = useCart();
  const [products, setProducts] = useState(DEMO_PRODUCTS);
  const [selectedCategories, setSelectedCategories] = useState(['Todas las Colecciones']);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [sortBy, setSortBy] = useState('Recomendados');
  const [addedId, setAddedId] = useState(null);

  // Helper to extract brand from product details
  const getProductBrand = (product) => {
    const name = product.name.toLowerCase();
    if (name.includes('bespoke')) return 'Bespoke';
    if (name.includes('sommelier')) return 'Sommelier';
    if (name.includes('ai care')) return 'AI Care';
    if (name.includes('v-pro') || name.includes('vpro')) return 'V-Pro';
    if (name.includes('horno') || name.includes('parrilla') || name.includes('microondas')) return 'MasterChef';
    if (name.includes('lavavajillas')) return 'AI Care';
    if (name.includes('cafetera') || name.includes('freidora') || name.includes('aire')) return 'Bespoke';
    return 'Otros';
  };

  const handleCategoryChange = (cat) => {
    if (cat === 'Todas las Colecciones') {
      setSelectedCategories(['Todas las Colecciones']);
    } else {
      setSelectedCategories(prev => {
        const filtered = prev.filter(c => c !== 'Todas las Colecciones');
        if (filtered.includes(cat)) {
          const next = filtered.filter(c => c !== cat);
          return next.length === 0 ? ['Todas las Colecciones'] : next;
        } else {
          return [...filtered, cat];
        }
      });
    }
  };

  const handleResetFilters = () => {
    setSelectedCategories(['Todas las Colecciones']);
    setMaxPrice(5000);
    setSelectedBrand(null);
    setSortBy('Recomendados');
  };

  useEffect(() => {
    async function fetchProducts() {
      const { data } = await supabase
        .from('products')
        .select('*, categories(name)')
        .eq('active', true)
        .order('created_at', { ascending: false });
      
      let dbProds = [];
      if (data?.length) {
        dbProds = data.map(p => ({
          ...p, category: p.categories?.name, image: p.images?.[0]
        }));
        setProducts(dbProds);
      }

      // Check query param from URL on client side
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const catParam = params.get('category');
        if (catParam) {
          const categoryMap = {
            'refrigeracion': 'Refrigeración',
            'coccion': 'Cocción',
            'lavado': 'Lavado',
            'pequenos-electrodomesticos': 'Pequeños Electrodomésticos'
          };
          const mappedCat = categoryMap[catParam];
          if (mappedCat) {
            setSelectedCategories([mappedCat]);
          }
        }
      }
    }
    fetchProducts();
  }, []);

  const handleAddToCart = (product) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
    });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 2000);
  };

  // Filter products reactively
  const filteredProducts = products.filter(product => {
    // 1. Category filter
    const matchesCategory = selectedCategories.includes('Todas las Colecciones') || 
                            selectedCategories.includes(product.category);

    // 2. Price filter
    const matchesPrice = product.price <= maxPrice;

    // 3. Brand filter
    const productBrand = getProductBrand(product);
    const matchesBrand = !selectedBrand || productBrand === selectedBrand;

    return matchesCategory && matchesPrice && matchesBrand;
  });

  // Sort products reactively
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'Precio: Menor a Mayor') {
      return a.price - b.price;
    }
    if (sortBy === 'Precio: Mayor a Menor') {
      return b.price - a.price;
    }
    if (sortBy === 'Novedades') {
      return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    }
    // 'Recomendados': Sort by rating descending
    return b.rating - a.rating;
  });

  return (
    <div style={{
      maxWidth: 'var(--max-width)',
      margin: '0 auto',
      padding: 'var(--space-lg) var(--margin-desktop)',
      display: 'flex',
      gap: 'var(--space-xl)',
    }}>
      {/* Sidebar Filters */}
      <aside style={{
        width: 240,
        flexShrink: 0,
        position: 'sticky',
        top: 100,
        alignSelf: 'flex-start',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          {/* Category Filter */}
          <div>
            <h3 className="text-label-md" style={{
              color: 'var(--on-surface-variant)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: 'var(--space-md)',
            }}>Categorías</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
              {CATEGORIES.map(cat => (
                <label key={cat} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-base)',
                  cursor: 'pointer',
                }}>
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(cat)}
                    onChange={() => handleCategoryChange(cat)}
                    style={{
                      accentColor: 'var(--secondary)',
                      width: 16,
                      height: 16,
                      borderRadius: 'var(--radius-sm)',
                    }}
                  />
                  <span className="text-body-sm" style={{ color: 'var(--on-surface)' }}>{cat}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <h3 className="text-label-md" style={{
              color: 'var(--on-surface-variant)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: 'var(--space-md)',
            }}>Rango de Precios</h3>
            <div style={{ padding: '0 8px' }}>
              <input
                type="range"
                min="0"
                max="5000"
                step="100"
                value={maxPrice}
                onChange={e => setMaxPrice(Number(e.target.value))}
                style={{
                  width: '100%',
                  accentColor: 'var(--secondary)',
                }}
              />
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 'var(--space-xs)',
              }}>
                <span className="text-label-sm" style={{ color: 'var(--on-surface-variant)' }}>$0</span>
                <span className="text-label-sm" style={{ color: 'var(--secondary)', fontWeight: 'bold' }}>Hasta ${maxPrice}</span>
                <span className="text-label-sm" style={{ color: 'var(--on-surface-variant)' }}>$5000+</span>
              </div>
            </div>
          </div>

          {/* Brand */}
          <div>
            <h3 className="text-label-md" style={{
              color: 'var(--on-surface-variant)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: 'var(--space-md)',
            }}>Marcas</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
              {BRANDS.map(brand => (
                <label key={brand} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-base)',
                  cursor: 'pointer',
                }}>
                  <input
                    type="radio"
                    name="brand"
                    checked={selectedBrand === brand}
                    onChange={() => setSelectedBrand(brand)}
                    style={{ accentColor: 'var(--secondary)' }}
                  />
                  <span className="text-body-sm" style={{ color: 'var(--on-surface)' }}>{brand}</span>
                </label>
              ))}
            </div>
          </div>

          <button 
            onClick={handleResetFilters}
            className="text-label-md" 
            style={{
              color: 'var(--secondary)',
              textAlign: 'left',
              marginTop: 'var(--space-md)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
            }}
            onMouseEnter={e => e.target.style.textDecoration = 'underline'}
            onMouseLeave={e => e.target.style.textDecoration = 'none'}
          >
            Reiniciar filtros
          </button>
        </div>
      </aside>

      {/* Product Grid */}
      <section style={{ flex: 1 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: 'var(--space-lg)',
        }}>
          <div>
            <h1 className="text-headline-md" style={{
              color: 'var(--primary)',
              marginBottom: 'var(--space-base)',
            }}>Catálogo Exclusivo</h1>
            <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>
              Mostrando {sortedProducts.length > 0 ? `1-${sortedProducts.length}` : '0'} de {sortedProducts.length} artículos premium
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
            <span className="text-label-sm" style={{
              color: 'var(--on-surface-variant)',
              textTransform: 'uppercase',
            }}>Ordenar Por</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                fontWeight: 600,
                fontSize: 14,
                color: 'var(--primary)',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <option>Recomendados</option>
              <option>Precio: Menor a Mayor</option>
              <option>Precio: Mayor a Menor</option>
              <option>Novedades</option>
            </select>
          </div>
        </div>

        <div className="product-grid">
          {sortedProducts.map((product, i) => {
            const isOutOfStock = product.stock !== undefined && product.stock <= 0;
            return (
              <div key={product.id || i} className="card product-card" style={{ opacity: isOutOfStock ? 0.8 : 1 }}>
                <div className="product-image">
                  <img src={product.image} alt={product.name} style={{ filter: isOutOfStock ? 'grayscale(30%)' : 'none' }} />
                  {product.badge && (
                    <div className="product-badge">
                      <span className="badge badge-primary">
                        {product.badge}
                      </span>
                    </div>
                  )}
                  {isOutOfStock && (
                    <div className="product-badge" style={{ right: 'auto', left: 16 }}>
                      <span className="badge" style={{ backgroundColor: 'var(--outline)', color: 'var(--on-primary)' }}>
                        Agotado
                      </span>
                    </div>
                  )}
                  <button className="favorite-btn">
                    <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 18 }}>favorite</span>
                  </button>
                  <div className="cart-overlay">
                    {isOutOfStock ? (
                      <button
                        className="btn btn-dark btn-full"
                        style={{ boxShadow: 'var(--shadow-lg)', opacity: 0.6, cursor: 'not-allowed' }}
                        disabled
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>block</span> Agotado
                      </button>
                    ) : (
                      <button
                        className="btn btn-dark btn-full"
                        style={{ boxShadow: 'var(--shadow-lg)' }}
                        onClick={() => handleAddToCart(product)}
                      >
                        {addedId === product.id ? (
                          <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>check</span> Agregado</>
                        ) : (
                          <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>shopping_bag</span> Agregar al Carrito</>
                        )}
                      </button>
                    )}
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
                      <span className="text-label-sm">{product.rating || 4.8}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 'var(--space-md)',
          marginTop: 'var(--space-xl)',
        }}>
          <button style={{
            padding: 8,
            border: '1px solid var(--outline-variant)',
            borderRadius: 'var(--radius)',
            opacity: 0.3,
          }} disabled>
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
            {[1, 2, 3].map(num => (
              <button key={num} style={{
                width: 40,
                height: 40,
                borderRadius: 'var(--radius)',
                fontWeight: 600,
                fontSize: 14,
                ...(num === 1
                  ? { backgroundColor: 'var(--primary)', color: 'var(--on-primary)' }
                  : { border: '1px solid var(--outline-variant)', color: 'var(--on-surface)', background: 'transparent' }
                ),
              }}>
                {num}
              </button>
            ))}
            <span style={{
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--on-surface-variant)',
            }}>...</span>
            <button style={{
              width: 40,
              height: 40,
              borderRadius: 'var(--radius)',
              border: '1px solid var(--outline-variant)',
              fontWeight: 600,
              fontSize: 14,
              background: 'transparent',
            }}>12</button>
          </div>
          <button style={{
            padding: 8,
            border: '1px solid var(--outline-variant)',
            borderRadius: 'var(--radius)',
            background: 'transparent',
          }}>
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </section>
    </div>
  );
}
