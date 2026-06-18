'use client';

export default function SostenibilidadPage() {
  return (
    <div style={{ minHeight: '80vh', backgroundColor: 'var(--surface-container-lowest)' }}>
      {/* Hero Header */}
      <section style={{
        background: 'linear-gradient(135deg, #004d34 0%, #009668 100%)',
        color: '#ffffff',
        padding: '80px var(--margin-desktop)',
        textAlign: 'center',
        borderBottom: '4px solid var(--secondary)'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 className="text-display-lg" style={{ fontSize: 44, fontWeight: 800, marginBottom: 16, letterSpacing: '-0.02em' }}>
            Sostenibilidad
          </h1>
          <p className="text-body-lg" style={{ color: '#dcfce7', lineHeight: 1.6, fontSize: 18 }}>
            Diseñando un futuro donde el lujo doméstico coexiste en armonía perfecta con nuestro ecosistema global.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section style={{
        maxWidth: 'var(--max-width)',
        margin: '0 auto',
        padding: 'var(--space-xl) var(--margin-desktop)',
        display: 'flex',
        flexDirection: 'column',
        gap: '60px'
      }}>
        {/* Our Approach */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-xl)',
          alignItems: 'center'
        }}>
          <div style={{
            position: 'relative',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            aspectRatio: '16/10',
            backgroundColor: '#004d34',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            padding: 40,
            background: 'radial-gradient(circle, #009668 0%, #004d34 100%)',
            border: '1px solid var(--outline-variant)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 64, color: 'var(--secondary)', marginBottom: 16 }}>
                eco
              </span>
              <h3 className="text-headline-sm" style={{ fontWeight: 700, margin: 0 }}>Hogar Eco-Consciente</h3>
              <p style={{ color: '#dcfce7', fontSize: 13, marginTop: 8 }}>
                Eficiencia que reduce el consumo de agua y energía.
              </p>
            </div>
          </div>
          <div>
            <h2 className="text-headline-md" style={{ color: 'var(--primary)', marginBottom: 20, fontSize: 28, fontWeight: 700 }}>
              Nuestro Compromiso Ecológico
            </h2>
            <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.8, marginBottom: 16 }}>
              En LUXE, entendemos que el verdadero refinamiento debe medirse también por el impacto que dejamos en el planeta. Por ello, seleccionamos activamente fabricantes que lideran el desarrollo sostenible e implementan prácticas eco-eficientes en todo su ciclo de manufactura.
            </p>
            <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.8 }}>
              Nuestra misión es hacer posible que el disfrute de un estilo de vida de alta gama sea compatible con el cuidado ambiental, promoviendo electrodomésticos diseñados para durar décadas y consumir solo los recursos indispensables.
            </p>
          </div>
        </div>

        {/* Green Pillars */}
        <div>
          <h2 className="text-headline-md" style={{ color: 'var(--primary)', textAlign: 'center', marginBottom: 40, fontSize: 32 }}>
            Pilares de Sostenibilidad
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-md)' }}>
            {[
              {
                title: 'Máxima Eficiencia Energética',
                desc: 'Solo integramos productos con clasificación Clase A+++ o equivalentes. Esto reduce el uso de electricidad y agua en tu hogar en hasta un 45% frente a electrodomésticos convencionales.',
                icon: 'energy_savings_leaf'
              },
              {
                title: 'Empaque Biodegradable',
                desc: 'Hemos sustituido el poliestireno (durapax) y plásticos de un solo uso en nuestros despachos por cartón corrugado reciclado y rellenos compostables de fécula de maíz.',
                icon: 'package_2'
              },
              {
                title: 'Ciclo de Vida Extendido',
                desc: 'La lucha principal contra los desechos electrónicos es la durabilidad. Vendemos equipos con chasis de aleaciones reciclables y componentes modulares fáciles de reparar.',
                icon: 'loop'
              }
            ].map((val, i) => (
              <div key={i} style={{
                backgroundColor: 'var(--surface-container-low)',
                border: '1px solid var(--outline-variant)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-lg)',
                boxShadow: 'var(--shadow-sm)',
                transition: 'transform 0.2s',
                textAlign: 'center'
              }}>
                <div style={{
                  color: 'var(--tertiary)',
                  backgroundColor: 'rgba(0, 150, 104, 0.05)',
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px auto'
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 28 }}>
                    {val.icon}
                  </span>
                </div>
                <h3 className="text-headline-sm" style={{ fontSize: 20, fontWeight: 700, color: 'var(--primary)', marginBottom: 12 }}>
                  {val.title}
                </h3>
                <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.6 }}>
                  {val.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style jsx global>{`
        @media (max-width: 768px) {
          section > div {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
