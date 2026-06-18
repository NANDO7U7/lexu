'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { supabase } from '@/lib/supabase';
import { formatPrice, calculateTax, calculateShipping } from '@/lib/utils';
import Link from 'next/link';

const STEPS = [
  { label: 'Envío' },
  { label: 'Pago' },
  { label: 'Revisión' },
];

const DEPARTAMENTOS_ES = [
  'San Salvador',
  'La Libertad',
  'Santa Ana',
  'San Miguel',
  'Sonsonate',
  'Usulután',
  'Ahuachapán',
  'La Paz',
  'Cabañas',
  'Cuscatlán',
  'Chalatenango',
  'Morazán',
  'San Vicente',
  'La Unión'
];

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { triggerOrderNotification } = useNotifications();
  const [currentStep, setCurrentStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const shipping = calculateShipping(subtotal);
  const tax = calculateTax(subtotal);
  const total = subtotal + shipping + tax;

  const { user, profile } = useAuth();
  
  // Saved data states
  const [savedAddress, setSavedAddress] = useState(null);
  const [useSavedAddress, setUseSavedAddress] = useState(false);
  
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [useSavedPayment, setUseSavedPayment] = useState(false);
  
  // Save preferences
  const [saveAddressToProfile, setSaveAddressToProfile] = useState(true);
  const [saveCardToProfile, setSaveCardToProfile] = useState(true);
  const [loadingDb, setLoadingDb] = useState(false);
  const [orderSaving, setOrderSaving] = useState(false);

  const [form, setForm] = useState({
    firstName: '', lastName: '', street: '', city: '', state: 'San Salvador', zip: '',
    cardName: '', cardNumber: '', expiry: '', cvv: '',
  });

  const updateForm = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  // Load saved address and card
  useEffect(() => {
    async function loadSavedData() {
      if (!user) return;
      setLoadingDb(true);
      try {
        const { data: addrData } = await supabase
          .from('addresses')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (addrData) {
          setSavedAddress(addrData);
          setUseSavedAddress(true);
        }

        const { data: cardData } = await supabase
          .from('payment_methods')
          .select('*')
          .eq('user_id', user.id);

        if (cardData && cardData.length > 0) {
          setPaymentMethods(cardData);
          setSelectedCard(cardData[0]);
          setUseSavedPayment(true);
        }
      } catch (err) {
        console.error('Error al cargar datos guardados:', err);
      } finally {
        setLoadingDb(false);
      }
    }
    loadSavedData();
  }, [user]);

  // Autofill name from profile
  useEffect(() => {
    if (profile) {
      const nameParts = (profile.full_name || '').split(' ');
      setForm(prev => ({
        ...prev,
        firstName: prev.firstName || nameParts[0] || '',
        lastName: prev.lastName || nameParts.slice(1).join(' ') || '',
      }));
    }
  }, [profile]);

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    setCurrentStep(2);
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    setCurrentStep(3);
  };

  const handlePlaceOrder = async () => {
    setOrderSaving(true);
    try {
      if (user) {
        // 1. Save Address if new and selected to save
        if (!useSavedAddress && saveAddressToProfile) {
          const { error: addrErr } = await supabase
            .from('addresses')
            .insert({
              user_id: user.id,
              street: form.street,
              city: form.city,
              state: form.state,
              zip: form.zip || null,
            });
          if (addrErr) console.error('Error saving address:', addrErr);
        }

        // 2. Save Card if new and selected to save
        if (!useSavedPayment && saveCardToProfile) {
          const last4 = form.cardNumber.replace(/\s+/g, '').slice(-4);
          const maskedNumber = `•••• •••• •••• ${last4 || '4242'}`;
          const { error: cardErr } = await supabase
            .from('payment_methods')
            .insert({
              user_id: user.id,
              card_name: form.cardName,
              card_number: maskedNumber,
              expiry: form.expiry,
            });
          if (cardErr) console.error('Error saving card:', cardErr);
        }
      }

      // 3. Create the order in orders table
      const orderItems = items.map(item => ({
        product_id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      }));

      const shippingAddressJson = {
        firstName: form.firstName,
        lastName: form.lastName,
        street: form.street,
        city: form.city,
        state: form.state,
        zip: form.zip || '',
      };

      const last4Digits = form.cardNumber.replace(/\s+/g, '').slice(-4) || '4242';

      const { error: orderErr } = await supabase
        .from('orders')
        .insert({
          user_id: user?.id || null,
          status: 'pending',
          subtotal: subtotal,
          shipping: shipping,
          tax: tax,
          total: total,
          shipping_address: shippingAddressJson,
          payment_method: `Tarjeta de crédito terminada en ${last4Digits}`,
          items: orderItems,
        });

      if (orderErr) {
        alert('Error al registrar el pedido: ' + orderErr.message);
        throw orderErr;
      }

      // Trigger order email and notification
      if (user) {
        triggerOrderNotification({
          subtotal,
          shipping,
          tax,
          total,
          paymentMethod: `Tarjeta de crédito terminada en ${last4Digits}`,
          shippingAddress: shippingAddressJson,
          items: orderItems,
        });
      }

      setOrderPlaced(true);
      clearCart();
    } catch (err) {
      console.error('Error placing order:', err);
    } finally {
      setOrderSaving(false);
    }
  };

  if (orderPlaced) {
    return (
      <div style={{
        maxWidth: 600, margin: '0 auto', padding: 'var(--space-xl)', textAlign: 'center',
        minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: 80, height: 80, color: 'var(--on-tertiary-container)', marginBottom: 'var(--space-md)' }}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
        <h1 className="text-headline-md" style={{ marginBottom: 'var(--space-sm)' }}>¡Pedido Confirmado!</h1>
        <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', marginBottom: 'var(--space-lg)' }}>
          Muchísimas gracias por tu compra. Tu pedido se ha registrado correctamente en tu historial.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Link href="/cuenta" className="btn btn-secondary">Ver Mis Pedidos</Link>
          <Link href="/" className="btn btn-primary">Continuar Comprando</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 'var(--max-width)', margin: '0 auto', padding: 'var(--space-lg) var(--margin-desktop)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '8fr 4fr', gap: 'var(--space-xl)' }}>
        {/* Left */}
        <div>
          {/* Step Indicator */}
          <nav style={{ marginBottom: 'var(--space-xl)' }}>
            <ol className="step-indicator">
              {STEPS.map((step, i) => {
                const stepNum = i + 1;
                const status = stepNum < currentStep ? 'completed' : stepNum === currentStep ? 'active' : 'pending';
                return (
                  <li key={i} className="step">
                    <span className={`step-icon ${status}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {status === 'completed' ? (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" style={{ width: 16, height: 16 }}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                      ) : i === 0 ? (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 16, height: 16 }}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124l-.317-5.077a1.957 1.957 0 0 0-1.428-1.808l-3.324-1.026m-3.076 11.25V9H10.5m-8.25 5.25h14.25m-14.25 0V9.75A1.125 1.125 0 0 1 3.375 8.625h10.5a1.125 1.125 0 0 1 1.125 1.125v4.5" />
                        </svg>
                      ) : i === 1 ? (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 16, height: 16 }}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 16, height: 16 }}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.377 12.408-.621 3.3a.225.225 0 0 1-.328.176l-.318-.177a.225.225 0 0 0-.255 0l-.318.177a.225.225 0 0 1-.328-.176l-.621-3.3a.225.225 0 0 1 .145-.248c.15-.06.29-.162.408-.297a.224.224 0 0 1 .328 0c.118.135.258.237.408.297a.225.225 0 0 1 .145.248Z" />
                        </svg>
                      )}
                    </span>
                    <div style={{ marginLeft: 16 }}>
                      <h3 className="text-label-md" style={{
                        color: status === 'active' ? 'var(--secondary)' : status === 'completed' ? 'var(--on-tertiary-container)' : 'var(--outline)',
                        fontWeight: status === 'active' ? 700 : 600,
                      }}>{step.label}</h3>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className={`step-line ${status === 'completed' || (status === 'active' && i === 0) ? 'completed' : stepNum <= currentStep ? 'active' : 'pending'}`}
                        style={{ background: stepNum < currentStep ? 'var(--on-tertiary-container)' : stepNum === currentStep ? 'var(--secondary)' : 'var(--outline-variant)' }} />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* Step 1: Shipping */}
          {currentStep === 1 && (
            <section>
              <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 'var(--space-lg)' }}>Dirección de Envío</h2>
              
              {loadingDb ? (
                <div style={{ padding: 'var(--space-md)', textAlign: 'center' }}>Cargando dirección...</div>
              ) : useSavedAddress && savedAddress ? (
                <div style={{
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--surface-container-low)',
                  border: '1px solid var(--outline-variant)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-sm)',
                }}>
                  <h3 className="text-label-md" style={{ color: 'var(--primary)', marginBottom: 12, fontSize: 16 }}>Confirmar Dirección de Envío</h3>
                  <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', marginBottom: 20, lineHeight: 1.6 }}>
                    ¿Deseas enviar tu pedido a esta dirección de El Salvador?<br /><br />
                    <strong>Destinatario:</strong> {profile?.full_name || user.email}<br />
                    <strong>Calle/Colonia:</strong> {savedAddress.street}<br />
                    <strong>Municipio/Ciudad:</strong> {savedAddress.city}<br />
                    <strong>Departamento:</strong> {savedAddress.state}<br />
                    {savedAddress.zip && <><strong>Código Postal:</strong> {savedAddress.zip}<br /></>}
                  </p>
                  
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button 
                      type="button" 
                      className="btn btn-primary" 
                      onClick={() => {
                        const nameParts = (profile?.full_name || '').split(' ');
                        setForm(prev => ({
                          ...prev,
                          firstName: nameParts[0] || '',
                          lastName: nameParts.slice(1).join(' ') || '',
                          street: savedAddress.street,
                          city: savedAddress.city,
                          state: savedAddress.state,
                          zip: savedAddress.zip || '',
                        }));
                        setCurrentStep(2);
                      }}
                    >
                      Confirmar y Continuar
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      onClick={() => setUseSavedAddress(false)}
                    >
                      Ingresar otra dirección
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleShippingSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                  <div>
                    <label className="input-label">Nombre</label>
                    <input className="input" placeholder="María" value={form.firstName} onChange={e => updateForm('firstName', e.target.value)} required />
                  </div>
                  <div>
                    <label className="input-label">Apellido</label>
                    <input className="input" placeholder="García" value={form.lastName} onChange={e => updateForm('lastName', e.target.value)} required />
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label className="input-label">Calle y Número de Casa / Colonia / Avenida</label>
                    <input className="input" placeholder="Ej. Calle Principal Sentido Oeste, Casa #12" value={form.street} onChange={e => updateForm('street', e.target.value)} required />
                  </div>
                  <div>
                    <label className="input-label">Municipio / Distrito / Ciudad</label>
                    <input className="input" placeholder="Ej. Santiago de María" value={form.city} onChange={e => updateForm('city', e.target.value)} required />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 'var(--space-md)' }}>
                    <div>
                      <label className="input-label">Departamento</label>
                      <select className="input" value={form.state} onChange={e => updateForm('state', e.target.value)} required>
                        {DEPARTAMENTOS_ES.map(dept => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="input-label">Código Postal (Opcional)</label>
                      <input className="input" placeholder="Ej. P 3424" value={form.zip} onChange={e => updateForm('zip', e.target.value)} />
                    </div>
                  </div>
                  
                  {user && (
                    <div style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <input 
                        type="checkbox" 
                        id="saveAddress" 
                        checked={saveAddressToProfile} 
                        onChange={e => setSaveAddressToProfile(e.target.checked)} 
                        style={{ width: 16, height: 16, accentColor: 'var(--secondary-container)' }}
                      />
                      <label htmlFor="saveAddress" className="text-body-sm" style={{ color: 'var(--on-surface-variant)', cursor: 'pointer' }}>
                        Guardar esta dirección en mi perfil para futuras compras
                      </label>
                    </div>
                  )}

                  <div style={{ gridColumn: 'span 2', marginTop: 'var(--space-md)', display: 'flex', gap: 12 }}>
                    <button type="submit" className="btn btn-primary">Continuar al Pago</button>
                    {savedAddress && (
                      <button type="button" className="btn btn-secondary" onClick={() => setUseSavedAddress(true)}>
                        Usar dirección guardada
                      </button>
                    )}
                  </div>
                </form>
              )}
            </section>
          )}

          {/* Step 2: Payment */}
          {currentStep === 2 && (
            <section>
              <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 'var(--space-lg)' }}>Método de Pago</h2>
              
              {loadingDb ? (
                <div style={{ padding: 'var(--space-md)', textAlign: 'center' }}>Cargando métodos de pago...</div>
              ) : useSavedPayment && selectedCard ? (
                <div style={{
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--surface-container-low)',
                  border: '1px solid var(--outline-variant)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-sm)',
                }}>
                  <h3 className="text-label-md" style={{ color: 'var(--primary)', marginBottom: 12, fontSize: 16 }}>Confirmar Método de Pago</h3>
                  
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 'var(--space-md)',
                    padding: '12px 16px', backgroundColor: 'var(--surface-container-lowest)',
                    border: '1px solid var(--outline-variant)', borderRadius: 'var(--radius-md)',
                    marginBottom: 20,
                  }}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: 32, height: 32, color: 'var(--secondary)' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
                    </svg>
                    <div>
                      <p className="text-label-md" style={{ color: 'var(--primary)' }}>{selectedCard.card_number}</p>
                      <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>
                        <strong>Titular:</strong> {selectedCard.card_name} | <strong>Expira:</strong> {selectedCard.expiry}
                      </p>
                    </div>
                  </div>

                  {paymentMethods.length > 1 && (
                    <div style={{ marginBottom: 20 }}>
                      <label className="input-label">Seleccionar otra tarjeta guardada</label>
                      <select 
                        className="input" 
                        value={selectedCard.id} 
                        onChange={e => setSelectedCard(paymentMethods.find(c => c.id === e.target.value))}
                      >
                        {paymentMethods.map(card => (
                          <option key={card.id} value={card.id}>
                            {card.card_number} - {card.card_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 12 }}>
                    <button 
                      type="button" 
                      className="btn btn-primary" 
                      onClick={() => {
                        setForm(prev => ({
                          ...prev,
                          cardName: selectedCard.card_name || '',
                          cardNumber: selectedCard.card_number || '',
                          expiry: selectedCard.expiry || '',
                          cvv: '•••',
                        }));
                        setCurrentStep(3);
                      }}
                    >
                      Confirmar y Continuar
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      onClick={() => setUseSavedPayment(false)}
                    >
                      Ingresar otra tarjeta
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePaymentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                  <div style={{
                    padding: 'var(--space-md)', border: '2px solid var(--secondary)',
                    backgroundColor: 'var(--surface-container-low)', borderRadius: 'var(--radius-md)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 24, height: 24, color: 'var(--secondary)' }}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
                      </svg>
                      <div>
                        <p className="text-label-md">Tarjeta de Crédito o Débito</p>
                        <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>Pago seguro encriptado con SSL</p>
                      </div>
                    </div>
                    <div style={{ width: 24, height: 24, borderRadius: 'var(--radius-full)', border: '4px solid var(--secondary)', backgroundColor: 'white' }} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', marginTop: 'var(--space-xs)' }}>
                    <div style={{ gridColumn: 'span 2' }}>
                      <label className="input-label">Nombre del Titular de Tarjeta</label>
                      <input className="input" placeholder="Fernando Cruz" value={form.cardName} onChange={e => updateForm('cardName', e.target.value)} required />
                    </div>
                    <div style={{ gridColumn: 'span 2', position: 'relative' }}>
                      <label className="input-label">Número de Tarjeta</label>
                      <input 
                        className="input" 
                        placeholder="0000 0000 0000 0000" 
                        maxLength="19"
                        value={form.cardNumber} 
                        onChange={e => updateForm('cardNumber', e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())} 
                        required 
                      />
                    </div>
                    <div>
                      <label className="input-label">Fecha de Vencimiento (MM/AA)</label>
                      <input className="input" placeholder="MM/AA" maxLength="5" value={form.expiry} onChange={e => updateForm('expiry', e.target.value)} required />
                    </div>
                    <div>
                      <label className="input-label">CVV</label>
                      <input className="input" type="password" placeholder="123" maxLength="3" value={form.cvv} onChange={e => updateForm('cvv', e.target.value)} required />
                    </div>
                  </div>

                  {user && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <input 
                        type="checkbox" 
                        id="saveCard" 
                        checked={saveCardToProfile} 
                        onChange={e => setSaveCardToProfile(e.target.checked)} 
                        style={{ width: 16, height: 16, accentColor: 'var(--secondary-container)' }}
                      />
                      <label htmlFor="saveCard" className="text-body-sm" style={{ color: 'var(--on-surface-variant)', cursor: 'pointer' }}>
                        Guardar esta tarjeta en mis métodos de pago
                      </label>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-md)' }}>
                    <button type="submit" className="btn btn-primary">Revisar Pedido</button>
                    {paymentMethods.length > 0 && (
                      <button type="button" className="btn btn-secondary" onClick={() => setUseSavedPayment(true)}>
                        Usar tarjeta guardada
                      </button>
                    )}
                    <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep(1)}>Volver al Envío</button>
                  </div>
                </form>
              )}
            </section>
          )}

          {/* Step 3: Review */}
          {currentStep === 3 && (
            <section>
              <h2 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 'var(--space-lg)' }}>Revisión Final</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)', borderBottom: '1px solid var(--outline-variant)', paddingBottom: 'var(--space-lg)' }}>
                  <div>
                    <h4 className="text-label-md" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-xs)' }}>Enviar A</h4>
                    <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.5 }}>
                      {form.firstName} {form.lastName}<br />{form.street}<br />{form.city}, {form.state} {form.zip}
                    </p>
                    <button className="text-label-sm" style={{ color: 'var(--secondary)', fontWeight: 700, marginTop: 'var(--space-xs)', background: 'none', border: 'none', cursor: 'pointer' }}
                      onClick={() => setCurrentStep(1)}>Editar</button>
                  </div>
                  <div>
                    <h4 className="text-label-md" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-xs)' }}>Método de Pago</h4>
                    <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.5 }}>
                      Tarjeta terminada en {form.cardNumber.slice(-4) || '4242'}
                    </p>
                    <button className="text-label-sm" style={{ color: 'var(--secondary)', fontWeight: 700, marginTop: 'var(--space-xs)', background: 'none', border: 'none', cursor: 'pointer' }}
                      onClick={() => setCurrentStep(2)}>Editar</button>
                  </div>
                </div>

                {items.map((item, i) => (
                  <div key={i} style={{
                    backgroundColor: 'var(--surface-container-low)', padding: 'var(--space-md)',
                    borderRadius: 'var(--radius-md)', border: '1px solid var(--outline-variant)',
                    display: 'flex', alignItems: 'center', gap: 'var(--space-md)',
                  }}>
                    <div style={{ width: 64, height: 64, backgroundColor: 'white', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--outline-variant)' }}>
                      <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p className="text-label-md">{item.name}</p>
                      <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>Cant: {item.quantity}</p>
                    </div>
                    <p className="text-label-md">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}

                <div style={{ display: 'flex', gap: 'var(--space-md)', paddingTop: 'var(--space-lg)' }}>
                  <button
                    className="btn btn-primary btn-lg"
                    style={{ boxShadow: 'var(--shadow-lg)' }}
                    onClick={handlePlaceOrder}
                    disabled={orderSaving}
                  >
                    {orderSaving ? 'Procesando...' : 'Confirmar Pedido'}
                  </button>
                  <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', maxWidth: 300, display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 18, height: 18, color: 'var(--on-surface-variant)' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
                    </svg>
                    Al confirmar tu pedido, aceptas los términos de servicio y la política de privacidad de LUXE.
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right: Summary */}
        <aside>
          <div className="sticky-summary">
            <h3 className="text-headline-sm" style={{ color: 'var(--primary)', marginBottom: 'var(--space-md)' }}>Resumen del Pedido</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', borderBottom: '1px solid var(--outline-variant)', paddingBottom: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>Subtotal ({items.length} artículo{items.length !== 1 ? 's' : ''})</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>Envío</span>
                <span style={{ color: shipping === 0 ? 'var(--on-tertiary-container)' : 'inherit', fontWeight: 500 }}>{shipping === 0 ? 'Gratis' : formatPrice(shipping)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>Impuesto Estimado</span>
                <span>{formatPrice(tax)}</span>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'var(--space-lg)' }}>
              <span className="text-headline-sm">Total</span>
              <span className="text-headline-sm" style={{ color: 'var(--secondary)' }}>{formatPrice(total)}</span>
            </div>

            <div style={{ marginBottom: 'var(--space-lg)' }}>
              <label className="text-label-sm" style={{ color: 'var(--on-surface-variant)', display: 'block', marginBottom: 'var(--space-xs)' }}>Código Promocional</label>
              <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                <input className="input" placeholder="Introduce el código" style={{ flex: 1, fontSize: 14, padding: '8px 12px' }} />
                <button style={{
                  padding: '8px 16px', border: '1px solid var(--primary)', borderRadius: 'var(--radius)',
                  fontWeight: 600, fontSize: 12, background: 'transparent',
                }}>Aplicar</button>
              </div>
            </div>

            <div style={{
              backgroundColor: 'var(--surface-container-low)', padding: 'var(--space-sm)',
              borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)',
            }}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 18, height: 18, color: 'var(--on-tertiary-container)', flexShrink: 0 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 0 0 .495-7.467 5.99 5.99 0 0 0-1.925-3.546 5.974 5.974 0 0 1-2.133 2.6A3.75 3.75 0 0 0 12 18Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.666 8.573a5.96 5.96 0 0 1 1.624-1.006 5.96 5.96 0 0 0-5.462 7.228 3.75 3.75 0 0 1 3.838-6.222Z" />
              </svg>
              <p className="text-body-sm" style={{ color: 'var(--on-tertiary-container)', margin: 0 }}>Este pedido apoya el envío con huella de carbono neutral.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
