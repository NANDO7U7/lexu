'use client';

export default function EnvioPage() {
  const deliveryZones = [
    { zone: 'Zona Central', depts: 'San Salvador, La Libertad, Cuscatlán, Chalatenango', days: '1 a 2 días hábiles' },
    { zone: 'Zona Occidental', depts: 'Santa Ana, Sonsonate, Ahuachapán', days: '2 a 3 días hábiles' },
    { zone: 'Zona Paracentral', depts: 'La Paz, Cabañas, San Vicente', days: '2 a 3 días hábiles' },
    { zone: 'Zona Oriental', depts: 'San Miguel, Usulután, Morazán, La Unión', days: '3 a 4 días hábiles' }
  ];

  return (
    <div style={{ minHeight: '80vh', backgroundColor: 'var(--surface-container-lowest)' }}>
      {/* Hero Header */}
      <section style={{
        background: 'linear-gradient(135deg, #0b1c30 0%, #173254 100%)',
        color: '#ffffff',
        padding: '60px var(--margin-desktop)',
        textAlign: 'center',
        borderBottom: '4px solid var(--secondary)'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 className="text-display-lg" style={{ fontSize: 36, fontWeight: 800, marginBottom: 12, letterSpacing: '-0.02em' }}>
            Política de Envío
          </h1>
          <p className="text-body-md" style={{ color: '#d3e4fe', lineHeight: 1.6 }}>
            Entregamos electrodomésticos premium con total seguridad y rapidez en todo el territorio de El Salvador.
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
        {/* Shipping Rates Tiers */}
        <div style={{
          backgroundColor: 'var(--surface-container-low)',
          border: '1px solid var(--outline-variant)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 20, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--secondary)' }}>local_shipping</span>
            Costos de Envío por Niveles
          </h2>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7, marginBottom: 20 }}>
            Nuestras tarifas de envío se calculan automáticamente en el checkout basándose en el subtotal de tu orden:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { tier: 'Envío de Lujo Gratis', condition: 'Compras de $500.00 o más', price: '$0.00', color: 'var(--tertiary)' },
              { tier: 'Tarifa Estándar Intermedia', condition: 'Compras entre $300.00 y $499.99', price: '$15.00', color: 'var(--primary)' },
              { tier: 'Tarifa Estándar Base', condition: 'Compras menores de $300.00', price: '$25.00', color: 'var(--primary)' }
            ].map((rate, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px 20px',
                backgroundColor: 'var(--surface-container-lowest)',
                border: '1px solid var(--outline-variant)',
                borderRadius: 'var(--radius-md)'
              }}>
                <div>
                  <h4 className="text-label-md" style={{ color: rate.color, fontWeight: 700, margin: 0 }}>{rate.tier}</h4>
                  <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', margin: '4px 0 0 0', fontSize: 13 }}>{rate.condition}</p>
                </div>
                <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--secondary)' }}>{rate.price}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Coverage & Speeds */}
        <div style={{
          backgroundColor: 'var(--surface-container-low)',
          border: '1px solid var(--outline-variant)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 20, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--secondary)' }}>map</span>
            Zonas de Cobertura y Tiempos de Entrega
          </h2>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7, marginBottom: 20 }}>
            Llegamos a los 14 departamentos de El Salvador a través de nuestra flota propia certificada en el manejo de cargas frágiles:
          </p>
          <div style={{ overflowX: 'auto', border: '1px solid var(--outline-variant)', borderRadius: 'var(--radius-md)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--surface-container-high)', borderBottom: '1px solid var(--outline-variant)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>Zona</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600 }}>Departamentos</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, width: 150 }}>Tiempo Promedio</th>
                </tr>
              </thead>
              <tbody>
                {deliveryZones.map((z, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--outline-variant)', backgroundColor: 'var(--surface-container-lowest)' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--primary)' }}>{z.zone}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--on-surface-variant)' }}>{z.depts}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--secondary)' }}>{z.days}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Security Info */}
        <div style={{
          backgroundColor: 'var(--surface-container-low)',
          border: '1px solid var(--outline-variant)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>
            Entrega Segura
          </h2>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7 }}>
            Todos nuestros envíos requieren que una persona adulta firme la recepción del equipo. Al ser electrodomésticos de gran valor y precisión, nuestro personal abrirá la caja en tu presencia para realizar una inspección visual conjunta y confirmar que el producto ha sido entregado en condiciones impecables antes de firmar el acta de conformidad.
          </p>
        </div>
      </section>
    </div>
  );
}
