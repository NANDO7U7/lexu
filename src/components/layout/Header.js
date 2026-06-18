'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { useState } from 'react';

export default function Header() {
  const { itemCount } = useCart();
  const { user } = useAuth();
  const { notifications, unreadCount, markAllAsRead, clearNotifications } = useNotifications();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <header style={{
      backgroundColor: 'var(--surface)',
      borderBottom: '1px solid var(--outline-variant)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px var(--margin-desktop)',
        maxWidth: 'var(--max-width)',
        margin: '0 auto',
      }}>
        {/* Logo + Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xl)' }}>
          <Link href="/" className="text-headline-md" style={{
            fontWeight: 700,
            color: 'var(--primary)',
            letterSpacing: '-0.01em',
          }}>
            LUXE
          </Link>
          <nav style={{ display: 'flex', gap: 'var(--space-md)' }} className="desktop-nav">
            <Link href="/tienda" className="text-body-md" style={{
              color: 'var(--on-surface-variant)',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.target.style.color = 'var(--secondary)'}
            onMouseLeave={e => e.target.style.color = 'var(--on-surface-variant)'}
            >
              Tienda
            </Link>
            <Link href="/tienda" className="text-body-md" style={{
              color: 'var(--on-surface-variant)',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.target.style.color = 'var(--secondary)'}
            onMouseLeave={e => e.target.style.color = 'var(--on-surface-variant)'}
            >
              Categorías
            </Link>
            <Link href="/tienda" className="text-body-md" style={{
              color: 'var(--on-surface-variant)',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.target.style.color = 'var(--secondary)'}
            onMouseLeave={e => e.target.style.color = 'var(--on-surface-variant)'}
            >
              Ofertas
            </Link>
            <Link href="/tienda" className="text-body-md" style={{
              color: 'var(--on-surface-variant)',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.target.style.color = 'var(--secondary)'}
            onMouseLeave={e => e.target.style.color = 'var(--on-surface-variant)'}
            >
              Novedades
            </Link>
          </nav>
        </div>

        {/* Search */}
        <div style={{ flex: 1, maxWidth: '320px', margin: '0 var(--space-md)', position: 'relative' }} className="search-container">
          <div style={{
            position: 'absolute',
            left: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--on-surface-variant)',
            display: 'flex',
            alignItems: 'center',
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 18, height: 18 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.602 10.602Z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Buscar productos..."
            className="input"
            style={{
              paddingLeft: 40,
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--surface-container-low)',
              fontSize: 14,
            }}
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          {/* Notifications Bell */}
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              style={{
                padding: 8,
                borderRadius: 'var(--radius-full)',
                color: 'var(--on-surface-variant)',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                position: 'relative',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-container-high)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 22, height: 22 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
              </svg>
              {user && unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: 2,
                  right: 2,
                  backgroundColor: 'var(--secondary-container)',
                  color: 'white',
                  fontSize: 9,
                  fontWeight: 700,
                  width: 14,
                  height: 14,
                  borderRadius: 'var(--radius-full)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                }}>
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown Menu */}
            {notificationsOpen && (
              <div style={{
                position: 'absolute',
                top: 44,
                right: 0,
                width: 320,
                backgroundColor: 'var(--surface-container-lowest)',
                border: '1px solid var(--outline-variant)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 100,
                padding: '12px 0',
                display: 'flex',
                flexDirection: 'column',
                animation: 'dropdownFadeIn 0.2s ease-out forwards',
              }}>
                {/* Header */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '0 16px 8px 16px', borderBottom: '1px solid var(--outline-variant)',
                  marginBottom: 8,
                }}>
                  <h3 className="text-label-md" style={{ color: 'var(--primary)', margin: 0, fontWeight: 700 }}>Notificaciones</h3>
                  {user && notifications.length > 0 && (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button 
                        onClick={markAllAsRead}
                        style={{ background: 'none', border: 'none', color: 'var(--secondary)', fontSize: 11, fontWeight: 600, cursor: 'pointer', padding: 0 }}
                      >
                        Leer todas
                      </button>
                      <span style={{ color: 'var(--outline-variant)' }}>|</span>
                      <button 
                        onClick={clearNotifications}
                        style={{ background: 'none', border: 'none', color: 'var(--on-surface-variant)', fontSize: 11, fontWeight: 600, cursor: 'pointer', padding: 0 }}
                      >
                        Limpiar
                      </button>
                    </div>
                  )}
                </div>

                {/* Notifications List */}
                <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                  {!user ? (
                    <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--on-surface-variant)', fontSize: 13 }}>
                      Inicia sesión para ver tus notificaciones.
                    </div>
                  ) : notifications.length === 0 ? (
                    <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--on-surface-variant)', fontSize: 13 }}>
                      No tienes notificaciones.
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div 
                        key={n.id}
                        style={{
                          padding: '10px 16px',
                          borderBottom: '1px solid var(--outline-variant)',
                          backgroundColor: n.read ? 'transparent' : 'var(--surface-container-low)',
                          display: 'flex',
                          gap: 10,
                          alignItems: 'flex-start',
                          transition: 'background-color 0.2s',
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 2 }}>
                            <h4 style={{ margin: 0, fontSize: 13, fontWeight: n.read ? 600 : 700, color: 'var(--primary)' }}>{n.title}</h4>
                            <span style={{ fontSize: 10, color: 'var(--outline)' }}>
                              {new Date(n.date).toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontSize: 12, color: 'var(--on-surface-variant)', lineHeight: 1.4 }}>{n.message}</p>
                        </div>
                        {!n.read && (
                          <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--secondary-container)', flexShrink: 0, marginTop: 4 }} />
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Footer Link */}
                {user && (
                  <div style={{ padding: '8px 16px 0 16px', textAlign: 'center', borderTop: '1px solid var(--outline-variant)', marginTop: 8 }}>
                    <Link 
                      href="/cuenta" 
                      onClick={() => setNotificationsOpen(false)}
                      style={{ fontSize: 12, color: 'var(--secondary)', fontWeight: 600, textDecoration: 'underline' }}
                    >
                      Ver mi cuenta
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          <Link href={user ? '/cuenta' : '/auth/login'} style={{
            padding: 8,
            borderRadius: 'var(--radius-full)',
            color: 'var(--on-surface-variant)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-container-high)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 22, height: 22 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          </Link>

          <Link href="/carrito" style={{
            padding: 8,
            borderRadius: 'var(--radius-full)',
            color: 'var(--on-surface-variant)',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-container-high)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 22, height: 22 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
            </svg>
            {itemCount > 0 && (
              <span style={{
                position: 'absolute',
                top: 2,
                right: 2,
                backgroundColor: 'var(--secondary)',
                color: 'white',
                fontSize: 9,
                fontWeight: 700,
                width: 15,
                height: 15,
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
              }}>
                {itemCount}
              </span>
            )}
          </Link>

          {/* Mobile menu */}
          <button
            className="mobile-menu-btn"
            style={{ padding: 8, display: 'none' }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <nav className="mobile-nav" style={{
          padding: '0 var(--margin-mobile) var(--space-sm)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-xs)',
          borderTop: '1px solid var(--outline-variant)',
        }}>
          <Link href="/tienda" className="text-body-md" style={{ padding: '8px 0', color: 'var(--on-surface-variant)' }}>Tienda</Link>
          <Link href="/tienda" className="text-body-md" style={{ padding: '8px 0', color: 'var(--on-surface-variant)' }}>Categorías</Link>
          <Link href="/tienda" className="text-body-md" style={{ padding: '8px 0', color: 'var(--on-surface-variant)' }}>Ofertas</Link>
          <Link href="/tienda" className="text-body-md" style={{ padding: '8px 0', color: 'var(--on-surface-variant)' }}>Novedades</Link>
        </nav>
      )}

      <style jsx>{`
        @keyframes dropdownFadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .search-container { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
        @media (min-width: 769px) {
          .mobile-nav { display: none !important; }
        }
      `}</style>
    </header>
  );
}
