'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: 'var(--surface-container-highest)',
      borderTop: '1px solid var(--outline-variant)',
    }}>
      <div className="container" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 'var(--space-gutter)',
        padding: 'var(--space-xl) var(--margin-desktop)',
        maxWidth: 'var(--max-width)',
        margin: '0 auto',
      }}>
        {/* Brand */}
        <div>
          <h2 className="text-headline-sm" style={{
            color: 'var(--primary)',
            marginBottom: 'var(--space-md)',
          }}>LUXE</h2>
          <p className="text-body-sm" style={{
            color: 'var(--on-surface-variant)',
            marginBottom: 'var(--space-md)',
            lineHeight: '1.6',
          }}>
            Elevando la vida cotidiana a través de colecciones meticulosamente curadas de electrodomésticos premium y diseño moderno esencial.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
            <a href="#" style={{ color: 'var(--on-surface-variant)', transition: 'color 0.2s' }}>
              <span className="material-symbols-outlined">public</span>
            </a>
            <a href="#" style={{ color: 'var(--on-surface-variant)', transition: 'color 0.2s' }}>
              <span className="material-symbols-outlined">photo_camera</span>
            </a>
            <a href="#" style={{ color: 'var(--on-surface-variant)', transition: 'color 0.2s' }}>
              <span className="material-symbols-outlined">alternate_email</span>
            </a>
          </div>
        </div>

        {/* Company */}
        <div>
          <h4 className="text-label-md" style={{
            color: 'var(--primary)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: 'var(--space-md)',
          }}>Compañía</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            <Link href="/sobre-nosotros" className="text-body-sm" style={{
              color: 'var(--on-surface-variant)',
              textDecoration: 'underline',
            }}>Sobre Nosotros</Link>
            <Link href="/sostenibilidad" className="text-body-sm" style={{
              color: 'var(--on-surface-variant)',
              textDecoration: 'underline',
            }}>Sostenibilidad</Link>
            <Link href="/privacidad" className="text-body-sm" style={{
              color: 'var(--on-surface-variant)',
              textDecoration: 'underline',
            }}>Política de Privacidad</Link>
          </div>
        </div>

        {/* Support */}
        <div>
          <h4 className="text-label-md" style={{
            color: 'var(--primary)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: 'var(--space-md)',
          }}>Soporte</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            <Link href="/envio" className="text-body-sm" style={{
              color: 'var(--on-surface-variant)',
              textDecoration: 'underline',
            }}>Política de Envío</Link>
            <Link href="/devoluciones" className="text-body-sm" style={{
              color: 'var(--on-surface-variant)',
              textDecoration: 'underline',
            }}>Devoluciones</Link>
            <Link href="/contacto" className="text-body-sm" style={{
              color: 'var(--on-surface-variant)',
              textDecoration: 'underline',
            }}>Soporte de Contacto</Link>
          </div>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="text-label-md" style={{
            color: 'var(--primary)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: 'var(--space-md)',
          }}>Boletín Informativo</h4>
          <p className="text-body-sm" style={{
            color: 'var(--on-surface-variant)',
            marginBottom: 'var(--space-md)',
          }}>Mantente al día con nuestras últimas selecciones exclusivas y lanzamientos.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            <input
              type="email"
              placeholder="Correo electrónico"
              className="input"
              style={{
                backgroundColor: 'var(--surface)',
                fontSize: 14,
              }}
            />
            <button className="btn btn-dark btn-full" style={{ padding: '10px 16px' }}>
              Suscribirse
            </button>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div style={{
        maxWidth: 'var(--max-width)',
        margin: '0 auto',
        padding: 'var(--space-md) var(--margin-desktop)',
        borderTop: '1px solid var(--outline-variant)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>
          © 2024 LUXE Electrodomésticos. Todos los derechos reservados.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-md)', opacity: 0.5 }}>
          <span className="material-symbols-outlined">payments</span>
          <span className="material-symbols-outlined">credit_card</span>
          <span className="material-symbols-outlined">account_balance_wallet</span>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          footer > div:first-child {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
}
