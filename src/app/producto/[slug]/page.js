'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/lib/supabase';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';

const DEFAULT_PRODUCT = {
  name: 'Refrigerador Smart Bespoke 4 Puertas',
  price: 3200,
  description: 'El refrigerador Bespoke de Samsung representa la cúspide de la tecnología de conservación en el hogar. Diseñado con paneles frontales personalizables en acabados premium, cuenta con pantalla inteligente táctil Family Hub integrada, conectividad Wi-Fi completa y un sistema de enfriamiento independiente triple que mantiene la temperatura y humedad perfectas. Ideal para cocinas sofisticadas.',
  sku: 'LX-REF-BESPOKE-4P',
  rating: 4.9,
  reviewCount: 28,
  badge: 'Nuevo',
  inStock: true,
  images: [
    '/refrigerador.png',
    '/cava.png',
    'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?q=80&w=600&auto=format&fit=crop',
  ],
};

const REVIEWS = [
  { initials: 'JD', name: 'Julián D.', rating: 5, text: '"La calidad de conservación de este refrigerador es excepcional. Se nota que es un producto de gama alta desde el primer día. Los paneles Bespoke lucen increíbles en mi cocina y la pantalla inteligente es súper práctica."', date: '12 de Marzo, 2024', color: 'var(--primary-fixed)' },
  { initials: 'SA', name: 'Sara A.', rating: 5, text: '"Una inversión que vale cada centavo. La doble zona de enfriamiento es perfecta, el dispensador de agua oculto es comodísimo y no hace absolutamente nada de ruido. Totalmente recomendado."', date: '28 de Febrero, 2024', color: 'var(--tertiary-fixed-dim)' },
];

const RELATED = [
  { name: 'Cava de Vinos Sommelier', price: 1800, image: '/cava.png', slug: 'cava-vinos-sommelier' },
  { name: 'Horno de Convección Pro', price: 1250, image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=600&auto=format&fit=crop', slug: 'horno-conveccion-pro' },
  { name: 'Parrilla de Inducción FlexiZone', price: 899, image: 'https://images.unsplash.com/photo-1506084868230-bb9d95c24759?q=80&w=600&auto=format&fit=crop', slug: 'parrilla-induccion-flexizone' },
  { name: 'Cafetera Espresso Touch', price: 1450, image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=600&auto=format&fit=crop', slug: 'cafetera-espresso-barista-touch' },
];

export default function ProductoPage() {
  const { addItem } = useCart();
  const { user, profile } = useAuth();
  const { showToast } = useNotifications();
  const params = useParams();
  
  const [product, setProduct] = useState(DEFAULT_PRODUCT);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Dynamic reviews states
  const [reviews, setReviews] = useState([]);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [averageRating, setAverageRating] = useState(4.8);

  // New review form states
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  async function fetchReviews(productId) {
    if (!productId) return;
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      if (data) {
        setReviews(data);
        setReviewsCount(data.length);
        if (data.length > 0) {
          const sum = data.reduce((acc, curr) => acc + curr.rating, 0);
          setAverageRating(Math.round((sum / data.length) * 10) / 10);
        } else {
          setAverageRating(0);
        }
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  }

  useEffect(() => {
    async function fetchProduct() {
      if (!params?.slug) return;
      const { data } = await supabase
        .from('products')
        .select('*, categories(name)')
        .eq('slug', params.slug)
        .single();
      
      if (data) {
        const prodData = {
          id: data.id,
          name: data.name,
          price: data.price,
          description: data.description || DEFAULT_PRODUCT.description,
          sku: data.sku || 'LX-PROD-GENERIC',
          rating: data.rating || 4.8,
          reviewCount: data.review_count || 15,
          badge: data.badge,
          inStock: data.stock > 0,
          images: data.images?.length ? data.images : DEFAULT_PRODUCT.images,
          category: data.categories?.name,
        };
        setProduct(prodData);
        // Fetch real reviews
        await fetchReviews(data.id);
      }
    }
    fetchProduct();
  }, [params?.slug]);

  // Autofill name from profile/email
  useEffect(() => {
    if (profile?.full_name) {
      setNewUserName(profile.full_name);
    } else if (user?.email) {
      setNewUserName(user.email.split('@')[0]);
    }
  }, [user, profile]);

  const handleAddToCart = () => {
    addItem({
      id: product.id || 'default-id',
      name: product.name,
      price: product.price,
      image: product.images[0],
      category: product.category || 'Electrodomésticos',
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      showToast('Error', 'Por favor escribe un comentario', 'error');
      return;
    }
    if (!newUserName.trim() && !user) {
      showToast('Error', 'Por favor ingresa tu nombre', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      const reviewData = {
        product_id: product.id,
        user_id: user?.id || null,
        user_name: newUserName || 'Anónimo',
        rating: newRating,
        comment: newComment.trim(),
      };

      const { error } = await supabase
        .from('reviews')
        .insert(reviewData);

      if (error) throw error;

      showToast('¡Reseña Creada!', 'Tu opinión ha sido registrada correctamente.', 'success');
      
      // Clear comment and close form
      setNewComment('');
      setShowReviewForm(false);
      
      // Reload reviews
      await fetchReviews(product.id);
    } catch (err) {
      console.error('Error submitting review:', err);
      showToast('Error', 'No se pudo registrar tu reseña. Inténtalo de nuevo.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const renderStars = (rating, size = 18) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<span key={i} className="material-symbols-outlined filled" style={{ fontSize: size, color: 'var(--secondary-container)' }}>star</span>);
      } else if (i === fullStars + 1 && hasHalf) {
        stars.push(<span key={i} className="material-symbols-outlined" style={{ fontSize: size, color: 'var(--secondary-container)' }}>star_half</span>);
      } else {
        stars.push(<span key={i} className="material-symbols-outlined" style={{ fontSize: size, color: 'var(--outline-variant)' }}>star</span>);
      }
    }
    return stars;
  };

  const displayRating = reviewsCount > 0 ? averageRating : product.rating;
  const displayReviewCount = reviewsCount > 0 ? reviewsCount : product.reviewCount;

  return (
    <div style={{ maxWidth: 'var(--max-width)', margin: '0 auto', padding: 'var(--space-md) var(--margin-desktop)' }}>
      {/* Breadcrumbs */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: 'var(--space-lg)' }}>
        <Link href="/" className="text-label-sm" style={{ color: 'var(--on-surface-variant)' }}>Inicio</Link>
        <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>chevron_right</span>
        <Link href="/tienda" className="text-label-sm" style={{ color: 'var(--on-surface-variant)' }}>Tienda</Link>
        <span className="material-symbols-outlined" style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>chevron_right</span>
        <span className="text-label-sm" style={{ color: 'var(--primary)', fontWeight: 700 }}>{product.name}</span>
      </nav>

      {/* Product Hero */}
      <div style={{ display: 'grid', gridTemplateColumns: '7fr 5fr', gap: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
        {/* Gallery */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
          <div style={{
            position: 'relative',
            aspectRatio: '1',
            overflow: 'hidden',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--surface-container-low)',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <img
              src={product.images[selectedImage]}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.7s' }}
              onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.target.style.transform = 'scale(1)'}
            />
            <button style={{
              position: 'absolute', top: 16, right: 16,
              background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(8px)',
              padding: 8, borderRadius: 'var(--radius-full)',
              boxShadow: 'var(--shadow-sm)',
            }}>
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>favorite</span>
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-sm)' }}>
            {product.images.map((img, i) => (
              <div
                key={i}
                onClick={() => setSelectedImage(i)}
                style={{
                  aspectRatio: '1',
                  borderRadius: 'var(--radius)',
                  overflow: 'hidden',
                  border: i === selectedImage ? '2px solid var(--secondary)' : '1px solid var(--outline-variant)',
                  opacity: i === selectedImage ? 1 : 0.7,
                  cursor: 'pointer',
                  transition: 'opacity 0.2s',
                }}
                onMouseEnter={e => { if (i !== selectedImage) e.currentTarget.style.opacity = '1'; }}
                onMouseLeave={e => { if (i !== selectedImage) e.currentTarget.style.opacity = '0.7'; }}
              >
                <img src={img} alt={`Vista ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div>
            {product.badge && <span className="badge badge-info text-label-md">{product.badge}</span>}
            <h1 className="text-display-lg" style={{ color: 'var(--on-surface)', marginTop: 16 }}>{product.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginTop: 8 }}>
              <div style={{ display: 'flex', color: 'var(--secondary-container)' }}>
                {renderStars(displayRating, 18)}
              </div>
              <span className="text-label-md" style={{ color: 'var(--on-surface-variant)' }}>({displayReviewCount} Reseñas)</span>
            </div>
          </div>

          <div className="text-headline-md" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            {formatPrice(product.price)}
          </div>

          <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7 }}>
            {product.description}
          </p>

          <div style={{
            display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)',
            padding: 'var(--space-sm) 0',
            borderTop: '1px solid var(--outline-variant)',
            borderBottom: '1px solid var(--outline-variant)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-label-md" style={{ color: 'var(--on-surface-variant)' }}>SKU:</span>
              <span className="text-label-md">{product.sku}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-label-md" style={{ color: 'var(--on-surface-variant)' }}>Disponibilidad:</span>
              <span className="text-label-md" style={{ color: 'var(--on-tertiary-container)', fontWeight: 700 }}>
                {product.inStock ? 'En Stock' : 'Agotado'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', marginTop: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
              <div className="qty-selector">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>remove</span>
                </button>
                <input type="number" value={quantity} readOnly min="1" />
                <button onClick={() => setQuantity(quantity + 1)}>
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
                </button>
              </div>
              <button
                className="btn btn-primary"
                style={{ flex: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                {added ? 'AGREGADO' : 'AGREGAR AL CARRITO'}
              </button>
            </div>
            <button className="btn btn-secondary btn-full" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              COMPRAR AHORA
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', marginTop: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
              <span className="material-symbols-outlined" style={{ color: 'var(--on-tertiary-container)' }}>local_shipping</span>
              <span className="text-label-sm">Envío de Lujo Express</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
              <span className="material-symbols-outlined" style={{ color: 'var(--on-tertiary-container)' }}>verified</span>
              <span className="text-label-sm">Garantía Oficial de 2 Años</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section style={{ marginTop: 'var(--space-xl)', paddingTop: 'var(--space-xl)', borderTop: '1px solid var(--outline-variant)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'var(--space-lg)' }}>
          <div>
            <h2 className="text-headline-md">Reseñas de Clientes</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginTop: 8 }}>
              <span className="text-display-lg" style={{ color: 'var(--primary)' }}>{displayRating}</span>
              <div>
                <div style={{ display: 'flex', color: 'var(--secondary-container)' }}>
                  {renderStars(displayRating, 18)}
                </div>
                <span className="text-label-sm" style={{ color: 'var(--on-surface-variant)' }}>Basado en {displayReviewCount} {displayReviewCount === 1 ? 'reseña' : 'reseñas'}</span>
              </div>
            </div>
          </div>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowReviewForm(!showReviewForm)}
          >
            {showReviewForm ? 'Cerrar Formulario' : 'Escribir Reseña'}
          </button>
        </div>

        {/* Formulario de Reseña */}
        {showReviewForm && (
          <div className="fade-in" style={{
            backgroundColor: 'var(--surface-container-low)',
            border: '1px solid var(--outline-variant)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-md) var(--space-lg)',
            marginBottom: 'var(--space-lg)',
          }}>
            <h3 className="text-headline-sm" style={{ marginBottom: 'var(--space-sm)', color: 'var(--primary)' }}>Escribe tu Reseña</h3>
            <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                <div>
                  <label className="input-label">Tu Nombre</label>
                  <input
                    className="input"
                    type="text"
                    placeholder="Ej. Juan Pérez"
                    value={newUserName}
                    onChange={e => setNewUserName(e.target.value)}
                    required
                    disabled={!!profile?.full_name}
                  />
                </div>
                <div>
                  <label className="input-label">Calificación</label>
                  <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        style={{ color: 'var(--secondary-container)', cursor: 'pointer', background: 'none', border: 'none' }}
                      >
                        <span className="material-symbols-outlined filled" style={{ fontSize: 28, color: star <= newRating ? 'var(--secondary-container)' : 'var(--outline-variant)' }}>
                          star
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="input-label">Tu Comentario</label>
                <textarea
                  className="input"
                  rows="4"
                  placeholder="Comparte tu experiencia con este electrodoméstico de lujo..."
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  required
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 8 }}>
                <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                  {submittingReview ? 'Enviando...' : 'Enviar Reseña'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowReviewForm(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {reviews.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-xl) 0', color: 'var(--on-surface-variant)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 48, marginBottom: 'var(--space-xs)', color: 'var(--outline)' }}>rate_review</span>
            <p className="text-body-md" style={{ margin: 0 }}>Aún no hay reseñas para este producto.</p>
            <p className="text-body-sm" style={{ color: 'var(--outline)', margin: '4px 0 0 0' }}>¡Sé el primero en compartir tu opinión!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            {reviews.map((review, i) => {
              const initials = review.user_name ? review.user_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
              const colors = ['var(--primary-fixed)', 'var(--tertiary-fixed-dim)', 'var(--secondary-fixed)', '#d3e4fe', '#ffdbca'];
              const avatarColor = colors[i % colors.length];
              
              return (
                <div key={review.id || i} className="fade-in" style={{
                  backgroundColor: 'var(--surface-container-lowest)',
                  padding: 'var(--space-md)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-sm)',
                  border: '1px solid rgba(198,198,205,0.3)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-sm)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 'var(--radius-full)',
                        backgroundColor: avatarColor,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, color: 'var(--on-primary-fixed)',
                      }}>{initials}</div>
                      <div>
                        <p className="text-label-md" style={{ margin: 0 }}>{review.user_name}</p>
                        {review.user_id && (
                          <span className="text-label-sm" style={{ color: 'var(--on-tertiary-container)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check_circle</span> Comprador Verificado
                          </span>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', color: 'var(--secondary-container)' }}>
                      {[1,2,3,4,5].map(j => (
                        <span key={j} className="material-symbols-outlined filled" style={{ fontSize: 18, color: j <= review.rating ? 'var(--secondary-container)' : 'var(--outline-variant)' }}>star</span>
                      ))}
                    </div>
                  </div>
                  <p className="text-body-md" style={{ lineHeight: 1.7, margin: 0 }}>"{review.comment}"</p>
                  <span className="text-label-sm" style={{ color: 'var(--on-surface-variant)', display: 'block', marginTop: 16 }}>
                    {new Date(review.created_at).toLocaleDateString('es-SV', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--space-lg)' }}>
          <button className="btn-text text-label-md" style={{ color: 'var(--primary)' }}>
            Ver las {displayReviewCount} {displayReviewCount === 1 ? 'Reseña' : 'Reseñas'}
          </button>
        </div>
      </section>

      {/* Related */}
      <section style={{ marginTop: 'var(--space-xl)', paddingTop: 'var(--space-xl)' }}>
        <h2 className="text-headline-md" style={{ marginBottom: 'var(--space-lg)' }}>Completa tu Cocina</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-md)' }}>
          {RELATED.map((item, i) => (
            <Link href={`/producto/${item.slug}`} key={i} style={{ cursor: 'pointer', display: 'block' }}>
              <div style={{
                position: 'relative', aspectRatio: '3/4', overflow: 'hidden',
                borderRadius: 'var(--radius)', backgroundColor: 'var(--surface-container-low)',
                marginBottom: 'var(--space-sm)',
              }}>
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
                  onMouseEnter={e => e.target.style.transform = 'scale(1.1)'}
                  onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                />
              </div>
              <h3 className="text-label-md" style={{ color: 'var(--on-surface)' }}>{item.name}</h3>
              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>{formatPrice(item.price)}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
