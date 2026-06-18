import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request) {
  try {
    const { to, subject, type, userName, orderData } = await request.json();

    if (!to) {
      return NextResponse.json({ error: 'Falta el destinatario (to)' }, { status: 400 });
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
    const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);

    // HTML Email Templates
    let htmlContent = '';

    if (type === 'welcome') {
      htmlContent = `
        <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #c6c6cd; border-radius: 12px; overflow: hidden; background-color: #f8f9ff; color: #0b1c30;">
          <div style="background-color: #0b1c30; padding: 24px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px; letter-spacing: 0.05em; font-weight: 700;">LUXE</h1>
          </div>
          <div style="padding: 32px; background-color: #ffffff;">
            <h2 style="color: #0b1c30; margin-top: 0; font-size: 22px;">¡Bienvenido a LUXE, ${userName || 'Usuario'}! 🎉</h2>
            <p style="font-size: 16px; line-height: 1.6; color: #45464d;">
              Tu cuenta ha sido creada con éxito. Nos entusiasma mucho tenerte en nuestra comunidad de electrodomésticos premium.
            </p>
            <p style="font-size: 16px; line-height: 1.6; color: #45464d; margin-bottom: 24px;">
              Desde hoy tienes acceso a nuestro catálogo completo de refrigeradores de última tecnología, cafeteras inteligentes, lavadoras de alta eficiencia y mucho más.
            </p>
            <div style="text-align: center; margin: 32px 0;">
              <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/tienda" style="background-color: #fd761a; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(253, 118, 26, 0.25);">
                Comenzar a Explorar
              </a>
            </div>
            <hr style="border: 0; border-top: 1px solid #c6c6cd; margin: 24px 0;" />
            <p style="font-size: 12px; line-height: 1.5; color: #9d4300; text-align: center;">
              Este es un correo automático de bienvenida. No respondas a este mensaje.
            </p>
          </div>
          <div style="background-color: #d3e4fe; padding: 16px; text-align: center; font-size: 12px; color: #45464d;">
            &copy; 2026 LUXE E-Commerce. Todos los derechos reservados.
          </div>
        </div>
      `;
    } else if (type === 'order' && orderData) {
      const itemsHtml = orderData.items.map(item => `
        <tr style="border-bottom: 1px solid #c6c6cd;">
          <td style="padding: 12px 0; font-size: 14px;">
            <div style="font-weight: 600; color: #0b1c30;">${item.name}</div>
          </td>
          <td style="padding: 12px 0; text-align: center; font-size: 14px; color: #45464d;">${item.quantity}</td>
          <td style="padding: 12px 0; text-align: right; font-size: 14px; font-weight: 600; color: #0b1c30;">
            $${(item.price * item.quantity).toFixed(2)}
          </td>
        </tr>
      `).join('');

      htmlContent = `
        <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #c6c6cd; border-radius: 12px; overflow: hidden; background-color: #f8f9ff; color: #0b1c30;">
          <div style="background-color: #0b1c30; padding: 24px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px; letter-spacing: 0.05em; font-weight: 700;">LUXE</h1>
          </div>
          <div style="padding: 32px; background-color: #ffffff;">
            <div style="text-align: center; margin-bottom: 24px;">
              <span style="font-size: 48px;">📦</span>
              <h2 style="color: #009668; margin: 12px 0 0 0; font-size: 22px;">¡Gracias por tu compra!</h2>
              <p style="color: #45464d; font-size: 14px; margin: 4px 0 0 0;">Tu pedido se ha registrado correctamente.</p>
            </div>

            <div style="background-color: #f8f9ff; border: 1px solid #c6c6cd; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
              <h3 style="margin-top: 0; font-size: 14px; text-transform: uppercase; color: #45464d; letter-spacing: 0.05em;">Resumen de Entrega</h3>
              <p style="font-size: 14px; margin: 4px 0; color: #0b1c30;">
                <strong>Cliente:</strong> ${orderData.shippingAddress.firstName} ${orderData.shippingAddress.lastName}<br />
                <strong>Dirección:</strong> ${orderData.shippingAddress.street}, ${orderData.shippingAddress.city}, ${orderData.shippingAddress.state}<br />
                ${orderData.shippingAddress.zip ? `<strong>Código Postal:</strong> ${orderData.shippingAddress.zip}<br />` : ''}
                <strong>Método de Pago:</strong> ${orderData.paymentMethod}
              </p>
            </div>

            <h3 style="font-size: 14px; text-transform: uppercase; color: #45464d; letter-spacing: 0.05em; margin-bottom: 12px; border-bottom: 1px solid #c6c6cd; padding-bottom: 8px;">Detalle de Artículos</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
              <thead>
                <tr style="border-bottom: 1px solid #c6c6cd;">
                  <th style="text-align: left; padding-bottom: 8px; font-size: 12px; color: #45464d;">Producto</th>
                  <th style="text-align: center; padding-bottom: 8px; font-size: 12px; color: #45464d; width: 60px;">Cant</th>
                  <th style="text-align: right; padding-bottom: 8px; font-size: 12px; color: #45464d; width: 100px;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <div style="width: 200px; margin-left: auto; margin-bottom: 24px;">
              <div style="display: flex; justify-content: space-between; font-size: 14px; padding: 4px 0;">
                <span style="color: #45464d;">Subtotal:</span>
                <span style="font-weight: 600; color: #0b1c30;">$${orderData.subtotal.toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 14px; padding: 4px 0;">
                <span style="color: #45464d;">Envío:</span>
                <span style="font-weight: 600; color: #009668;">${orderData.shipping === 0 ? 'Gratis' : `$${orderData.shipping.toFixed(2)}`}</span>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 14px; padding: 4px 0;">
                <span style="color: #45464d;">Impuesto:</span>
                <span style="font-weight: 600; color: #0b1c30;">$${orderData.tax.toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 16px; padding: 8px 0; border-top: 1px solid #c6c6cd; margin-top: 4px; font-weight: bold; color: #fd761a;">
                <span>Total:</span>
                <span>$${orderData.total.toFixed(2)}</span>
              </div>
            </div>

            <div style="text-align: center; margin: 32px 0 16px 0;">
              <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/cuenta" style="background-color: #0b1c30; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
                Ver Historial de Pedidos
              </a>
            </div>
          </div>
          <div style="background-color: #d3e4fe; padding: 16px; text-align: center; font-size: 12px; color: #45464d;">
            &copy; 2026 LUXE E-Commerce. Todos los derechos reservados.
          </div>
        </div>
      `;
    } else if (type === 'promotion') {
      htmlContent = `
        <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #c6c6cd; border-radius: 12px; overflow: hidden; background-color: #f8f9ff; color: #0b1c30;">
          <div style="background-color: #0b1c30; padding: 24px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px; letter-spacing: 0.05em; font-weight: 700;">LUXE</h1>
          </div>
          <div style="padding: 32px; background-color: #ffffff;">
            <h2 style="color: #fd761a; margin-top: 0; font-size: 24px; text-align: center;">${orderData?.promoTitle || 'Promoción Exclusiva'}</h2>
            <p style="font-size: 16px; line-height: 1.6; color: #0b1c30; text-align: center; white-space: pre-line;">
              ${orderData?.promoMessage || 'Tenemos ofertas increíbles para ti.'}
            </p>
            <div style="text-align: center; margin: 32px 0;">
              <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/tienda" style="background-color: #0b1c30; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
                Ver Ofertas en la Tienda
              </a>
            </div>
            <hr style="border: 0; border-top: 1px solid #c6c6cd; margin: 24px 0;" />
            <p style="font-size: 11px; line-height: 1.5; color: #9d4300; text-align: center;">
              Recibes este correo porque te registraste en LUXE. Si deseas cancelar tu suscripción, puedes hacerlo en tu panel de usuario.
            </p>
          </div>
          <div style="background-color: #d3e4fe; padding: 16px; text-align: center; font-size: 12px; color: #45464d;">
            &copy; 2026 LUXE E-Commerce. Todos los derechos reservados.
          </div>
        </div>
      `;
    }

    if (!smtpUser || !smtpPass) {
      console.warn('--- CORREO DE SIMULACIÓN (Credenciales SMTP no configuradas) ---');
      console.warn(`Para: ${to}`);
      console.warn(`Asunto: ${subject}`);
      console.warn(`Tipo: ${type}`);
      console.warn(`Contenido HTML generado:\n${htmlContent}`);
      console.warn('----------------------------------------------------------------');
      
      return NextResponse.json({ 
        success: true, 
        simulated: true, 
        message: 'Correo simulado correctamente (configura SMTP_USER y SMTP_PASS en .env.local para envíos reales)' 
      });
    }

    // Configure SMTP Transport
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465, // true for 465, false for other ports
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    // Send email
    const mailOptions = {
      from: `"LUXE" <${smtpUser}>`,
      to,
      subject,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, messageId: info.messageId });
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json({ error: 'Error al enviar el correo: ' + error.message }, { status: 500 });
  }
}
