'use client';

export default function PrivacidadPage() {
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
            Política de Privacidad
          </h1>
          <p className="text-body-md" style={{ color: '#d3e4fe', lineHeight: 1.6 }}>
            En LUXE, tu privacidad es una prioridad absoluta. Conoce cómo gestionamos y protegemos tus datos personales.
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
        gap: '24px'
      }}>
        <div style={{
          backgroundColor: 'var(--surface-container-low)',
          border: '1px solid var(--outline-variant)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>
            1. Información que Recopilamos
          </h2>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7, marginBottom: 12 }}>
            Recopilamos información personal que tú nos proporcionas directamente al interactuar con nuestra plataforma:
          </p>
          <ul style={{ color: 'var(--on-surface-variant)', fontSize: 14, lineHeight: 1.7, paddingLeft: 20 }}>
            <li><strong>Datos de Cuenta</strong>: Nombre completo, correo electrónico, contraseña.</li>
            <li><strong>Datos de Compra</strong>: Direcciones de facturación y de envío (departamentos y municipios en El Salvador).</li>
            <li><strong>Datos de Pago</strong>: Nombre en la tarjeta y fecha de expiración. <em>Nota: LUXE no almacena números de tarjeta completos; los datos son procesados de forma segura a través de pasarelas de pago cifradas tokenizadas.</em></li>
          </ul>
        </div>

        <div style={{
          backgroundColor: 'var(--surface-container-low)',
          border: '1px solid var(--outline-variant)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>
            2. Uso de la Información
          </h2>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7, marginBottom: 12 }}>
            Utilizamos tus datos únicamente para los siguientes fines legítimos:
          </p>
          <ul style={{ color: 'var(--on-surface-variant)', fontSize: 14, lineHeight: 1.7, paddingLeft: 20 }}>
            <li>Procesar, facturar y entregar tus pedidos de electrodomésticos.</li>
            <li>Enviar alertas de compra, facturas y correos de bienvenida automáticos.</li>
            <li>Enviar correos de campañas promocionales y ofertas especiales, los cuales puedes dar de baja en cualquier momento con un clic.</li>
            <li>Brindar servicio de soporte técnico y atención post-venta.</li>
          </ul>
        </div>

        <div style={{
          backgroundColor: 'var(--surface-container-low)',
          border: '1px solid var(--outline-variant)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>
            3. Seguridad y Protección de Datos
          </h2>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7 }}>
            Implementamos altos estándares de seguridad tecnológica. Tus perfiles e historial de direcciones y pedidos se resguardan de forma segura bajo la base de datos de Supabase, protegida mediante políticas RLS (seguridad de nivel de fila), impidiendo que terceros no autorizados accedan a tu información personal. Todo canal de comunicación se cifra mediante protocolos SSL/TLS de extremo a extremo.
          </p>
        </div>

        <div style={{
          backgroundColor: 'var(--surface-container-low)',
          border: '1px solid var(--outline-variant)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 16, fontWeight: 700 }}>
            4. Tus Derechos de Control (ARCO)
          </h2>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.7 }}>
            Tienes pleno derecho a acceder, rectificar, cancelar u oponerte al uso de tus datos. Puedes actualizar directamente tus nombres, números telefónicos, direcciones y tarjetas desde la sección de <strong>Mi Cuenta</strong>, o solicitar la baja completa enviándonos un correo a nuestro soporte de atención al cliente.
          </p>
        </div>
      </section>
    </div>
  );
}
