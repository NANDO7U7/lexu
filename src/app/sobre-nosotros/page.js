'use client';

export default function SobreNosotrosPage() {
  return (
    <div style={{ minHeight: '80vh', backgroundColor: 'var(--surface-container-lowest)' }}>
      {/* Hero Header */}
      <section style={{
        background: 'linear-gradient(135deg, #0b1c30 0%, #173254 100%)',
        color: '#ffffff',
        padding: '80px var(--margin-desktop)',
        textAlign: 'center',
        borderBottom: '4px solid var(--secondary)'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 className="text-display-lg" style={{ fontSize: 44, fontWeight: 800, marginBottom: 16, letterSpacing: '-0.02em' }}>
            Sobre Nosotros
          </h1>
          <p className="text-body-lg" style={{ color: '#d3e4fe', lineHeight: 1.6, fontSize: 18 }}>
            En LUXE, redefinimos la experiencia del hogar a través de la fusión perfecta entre ingeniería de clase mundial y arte estético contemporáneo.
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
        {/* Our Story */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space-xl)',
          alignItems: 'center'
        }}>
          <div>
            <h2 className="text-headline-md" style={{ color: 'var(--primary)', marginBottom: 20, fontSize: 28, fontWeight: 700 }}>
              Nuestra Historia
            </h2>
            <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.8, marginBottom: 16 }}>
              Fundada en 2024, LUXE nació con la visión de transformar los electrodomésticos comunes de la cocina y el hogar en verdaderas piezas de arte funcional. Nos dimos cuenta de que los hogares modernos en El Salvador y la región merecían algo más que plástico blanco y funcionalidad ordinaria; merecían excelencia en diseño y longevidad técnica.
            </p>
            <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.8 }}>
              Hoy en día, importamos de forma exclusiva marcas internacionales galardonadas con premios Red Dot Design, llevando cafeteras de precisión, refrigeración inteligente de alta gama y sistemas de climatización silenciosos a clientes que aprecian los detalles más finos de la vida.
            </p>
          </div>
          <div style={{
            position: 'relative',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            aspectRatio: '16/10',
            backgroundColor: '#0b1c30',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            padding: 40,
            background: 'radial-gradient(circle, #173254 0%, #0b1c30 100%)',
            border: '1px solid var(--outline-variant)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 64, color: 'var(--secondary)', marginBottom: 16 }}>
                workspace_premium
              </span>
              <h3 className="text-headline-sm" style={{ fontWeight: 700, margin: 0 }}>Calidad que Inspira</h3>
              <p style={{ color: '#c6c6cd', fontSize: 13, marginTop: 8 }}>
                Garantía oficial y soporte técnico especializado local.
              </p>
            </div>
          </div>
        </div>

        {/* Our Core Values */}
        <div>
          <h2 className="text-headline-md" style={{ color: 'var(--primary)', textAlign: 'center', marginBottom: 40, fontSize: 32 }}>
            Valores Fundacionales
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-md)' }}>
            {[
              {
                title: 'Diseño Vanguardista',
                desc: 'Creemos que cada electrodoméstico debe elevar el diseño arquitectónico de tu hogar. Seleccionamos artículos de líneas limpias, metal cepillado y acabados mate.',
                icon: 'architecture'
              },
              {
                title: 'Ingeniería Absoluta',
                desc: 'No comprometemos la potencia. Desde motores italianos de alta presión en cafeteras hasta compresores lineales silenciosos de nivel aeroespacial.',
                icon: 'precision_manufacturing'
              },
              {
                title: 'Soporte Excepcional',
                desc: 'Un concierge dedicado para cada cliente. Atendemos consultas de instalación, garantías y asesorías de diseño de interiores personalizadas.',
                icon: 'chat'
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
                  color: 'var(--secondary)',
                  backgroundColor: 'rgba(253, 118, 26, 0.05)',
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
