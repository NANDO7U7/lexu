'use client';

import { useState } from 'react';
import { useNotifications } from '@/context/NotificationContext';

export default function ContactoPage() {
  const { showToast } = useNotifications();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    setSending(false);
    showToast(
      '📧 ¡Mensaje Recibido!',
      'Hemos registrado tu consulta de soporte. Un asesor premium de LUXE te contactará a la brevedad.',
      'success'
    );
    
    // Clear form
    setFormData({ name: '', email: '', subject: '', message: '' });
  }

  return (
    <div style={{ minHeight: '80vh', backgroundColor: 'var(--surface-container-lowest)' }}>
      {/* Hero Header */}
      <section style={{
        background: 'linear-gradient(135deg, #0b1c30 0%, #1e3554 100%)',
        color: '#ffffff',
        padding: '60px var(--margin-desktop)',
        textAlign: 'center',
        borderBottom: '4px solid var(--secondary)'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 className="text-display-lg" style={{ fontSize: 36, fontWeight: 800, marginBottom: 12, letterSpacing: '-0.02em' }}>
            Soporte de Contacto
          </h1>
          <p className="text-body-md" style={{ color: '#d3e4fe', lineHeight: 1.6 }}>
            ¿Tienes dudas de diseño o soporte? Nuestro equipo concierge está a tu servicio.
          </p>
        </div>
      </section>

      {/* Main Content Grid */}
      <section style={{
        maxWidth: 'var(--max-width)',
        margin: '0 auto',
        padding: 'var(--space-xl) var(--margin-desktop)',
        display: 'grid',
        gridTemplateColumns: '5fr 7fr',
        gap: 'var(--space-xl)'
      }}>
        {/* Contact info details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{
            backgroundColor: 'var(--surface-container-low)',
            border: '1px solid var(--outline-variant)',
            borderRadius: 'var(--radius-lg)',
            padding: '24px',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 20, fontWeight: 700 }}>
              Canales Directos
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* WhatsApp */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ color: 'var(--secondary)', backgroundColor: 'rgba(253, 118, 26, 0.05)', padding: 10, borderRadius: '50%', display: 'flex' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 24 }}>call</span>
                </div>
                <div>
                  <p className="text-label-sm" style={{ color: 'var(--on-surface-variant)', textTransform: 'uppercase', margin: 0 }}>Línea y WhatsApp</p>
                  <p className="text-body-md" style={{ fontWeight: 600, margin: 0, color: 'var(--primary)' }}>+503 2209-4800 / +503 7038-4806</p>
                </div>
              </div>

              {/* Email */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ color: 'var(--secondary)', backgroundColor: 'rgba(253, 118, 26, 0.05)', padding: 10, borderRadius: '50%', display: 'flex' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 24 }}>mail</span>
                </div>
                <div>
                  <p className="text-label-sm" style={{ color: 'var(--on-surface-variant)', textTransform: 'uppercase', margin: 0 }}>Correo de Soporte</p>
                  <p className="text-body-md" style={{ fontWeight: 600, margin: 0, color: 'var(--primary)' }}>concierge@luxe.com.sv</p>
                </div>
              </div>

              {/* Location */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ color: 'var(--secondary)', backgroundColor: 'rgba(253, 118, 26, 0.05)', padding: 10, borderRadius: '50%', display: 'flex' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 24 }}>storefront</span>
                </div>
                <div>
                  <p className="text-label-sm" style={{ color: 'var(--on-surface-variant)', textTransform: 'uppercase', margin: 0 }}>Showroom Principal</p>
                  <p className="text-body-md" style={{ fontWeight: 600, margin: 0, color: 'var(--primary)' }}>
                    Paseo General Escalón, C.C. Galerías, Local #34<br />
                    San Salvador, El Salvador.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div style={{
            backgroundColor: 'var(--surface-container-low)',
            border: '1px solid var(--outline-variant)',
            borderRadius: 'var(--radius-lg)',
            padding: '24px',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h3 className="text-label-md" style={{ color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 12 }}>Horario de Atención</h3>
            <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.6, margin: 0 }}>
              <strong>Lunes a Viernes</strong>: 9:00 AM - 7:00 PM<br />
              <strong>Sábados y Domingos</strong>: 10:00 AM - 6:00 PM
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div style={{
          backgroundColor: 'var(--surface-container-low)',
          border: '1px solid var(--outline-variant)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 20, fontWeight: 700 }}>
            Envíanos un Mensaje
          </h2>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label className="input-label">Nombre Completo</label>
              <input 
                type="text" 
                className="input" 
                placeholder="Ej. Roberto Flamenco" 
                value={formData.name} 
                onChange={e => setFormData({ ...formData, name: e.target.value })} 
                required 
              />
            </div>
            
            <div>
              <label className="input-label">Correo Electrónico</label>
              <input 
                type="email" 
                className="input" 
                placeholder="tu@correo.com" 
                value={formData.email} 
                onChange={e => setFormData({ ...formData, email: e.target.value })} 
                required 
              />
            </div>

            <div>
              <label className="input-label">Asunto</label>
              <input 
                type="text" 
                className="input" 
                placeholder="Ej. Consulta sobre garantía de cafetera" 
                value={formData.subject} 
                onChange={e => setFormData({ ...formData, subject: e.target.value })} 
                required 
              />
            </div>

            <div>
              <label className="input-label">Mensaje o Comentario</label>
              <textarea 
                className="input" 
                rows="5" 
                placeholder="Escribe en detalle tu consulta aquí..." 
                style={{ resize: 'vertical', fontFamily: 'inherit', padding: '12px 16px' }}
                value={formData.message} 
                onChange={e => setFormData({ ...formData, message: e.target.value })} 
                required 
              />
            </div>

            <div style={{ marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary btn-full" disabled={sending}>
                {sending ? 'Registrando Mensaje...' : 'Enviar Mensaje a LUXE'}
              </button>
            </div>
          </form>
        </div>
      </section>

      <style jsx global>{`
        @media (max-width: 768px) {
          section {
            grid-template-columns: 1fr !important;
            gap: var(--space-xl) !important;
          }
        }
      `}</style>
    </div>
  );
}
