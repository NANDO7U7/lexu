'use client';

export default function DevolucionesPage() {
  const steps = [
    { num: '1', title: 'Iniciar Solicitud', desc: 'Contáctanos a través de nuestro soporte de ayuda o WhatsApp detallando tu número de orden y motivo del retorno.' },
    { num: '2', title: 'Evaluación Técnica', desc: 'Nuestro equipo técnico certificado realizará una breve inspección del producto en tu domicilio o en nuestro taller autorizado.' },
    { num: '3', title: 'Reembolso o Sustitución', desc: 'Aprobada la devolución, efectuaremos el reembolso a tu tarjeta original o coordinaremos la entrega de una unidad nueva de reemplazo.' }
  ];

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
            Política de Devoluciones y Reembolsos
          </h1>
          <p className="text-body-md" style={{ color: '#d3e4fe', lineHeight: 1.6 }}>
            Garantizamos tu total satisfacción. Conoce los términos de nuestra política de devolución de 30 días.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section style={{
        maxWidth: '800px',
        margin: '0 auto',
        padding: 'var(--space-xl) var(--margin-desktop)',
        display: 'flex',
        flexDirection: 'column',
        gap: '32px'
      }}>
        {/* Main Terms */}
        <div style={{
          backgroundColor: 'var(--surface-container-low)',
          border: '1px solid var(--outline-variant)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>
            Términos de Garantía y Devolución
          </h2>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7, marginBottom: 12 }}>
            Queremos que ames tu compra. Si por alguna razón un producto no cumple con tus expectativas de diseño o rendimiento, tienes derecho a solicitar una devolución bajo los siguientes lineamientos:
          </p>
          <ul style={{ color: 'var(--on-surface-variant)', fontSize: 14, lineHeight: 1.7, paddingLeft: 20 }}>
            <li><strong>Plazo Límite</strong>: Hasta 30 días calendario posteriores a la fecha de entrega del electrodoméstico.</li>
            <li><strong>Condición del Producto</strong>: El artículo debe estar sin daños estéticos graves, conservar sus empaques originales en buen estado y todos sus accesorios de fábrica (manuales, cables, adaptadores).</li>
            <li><strong>Defectos de Fábrica</strong>: Cubiertos completamente a costo cero de recolección y con cambio directo inmediato dentro del período de garantía legal salvadoreña de 1 año.</li>
          </ul>
        </div>

        {/* Steps */}
        <div>
          <h2 className="text-headline-md" style={{ color: 'var(--primary)', textAlign: 'center', marginBottom: 32, fontSize: 28, fontWeight: 700 }}>
            Proceso de Devolución Paso a Paso
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-md)' }}>
            {steps.map((s, idx) => (
              <div key={idx} style={{
                backgroundColor: 'var(--surface-container-low)',
                border: '1px solid var(--outline-variant)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-md) var(--space-lg)',
                textAlign: 'center',
                position: 'relative'
              }}>
                <div style={{
                  position: 'absolute',
                  top: -20,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  backgroundColor: 'var(--secondary)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: 16,
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  {s.num}
                </div>
                <h3 className="text-headline-sm" style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)', marginTop: 24, marginBottom: 12 }}>
                  {s.title}
                </h3>
                <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.5 }}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Refund Details */}
        <div style={{
          backgroundColor: 'var(--surface-container-low)',
          border: '1px solid var(--outline-variant)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>
            Plazos de Reembolso
          </h2>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7 }}>
            Una vez validado el retorno por nuestro taller oficial, procesaremos el reembolso del dinero. Si pagaste con tarjeta de crédito/débito en nuestra plataforma de checkout, la orden de reembolso se emite inmediatamente a tu banco, y se reflejará en tu estado de cuenta dentro de 3 a 5 días hábiles (según las políticas de tu entidad bancaria en El Salvador).
          </p>
        </div>
      </section>

      <style jsx global>{`
        @media (max-width: 768px) {
          section > div:nth-child(2) {
            grid-template-columns: 1fr !important;
            gap: var(--space-xl) !important;
          }
        }
      `}</style>
    </div>
  );
}
