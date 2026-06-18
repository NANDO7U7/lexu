'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';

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

export default function CuentaPage() {
  const { user, profile, loading: authLoading, signOut, fetchProfile, isAdmin } = useAuth();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState('perfil'); // 'perfil', 'direccion', 'pagos', 'pedidos'
  const [updating, setUpdating] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' }); // type: 'success' | 'error'

  // Profile fields state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  // Address fields state (El Salvador)
  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: 'San Salvador',
    zip: '',
  });
  const [addressId, setAddressId] = useState(null);

  // Payment methods state
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [newCard, setNewCard] = useState({
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  const [showAddCard, setShowAddCard] = useState(false);

  // Orders state
  const [orders, setOrders] = useState([]);

  // Sync profile details when loaded
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
    }
  }, [profile]);

  // Fetch address and payment methods from new tables
  useEffect(() => {
    async function loadUserData() {
      if (!user) return;

      // 1. Fetch Address
      const { data: addrData } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (addrData) {
        setAddressId(addrData.id);
        setAddress({
          street: addrData.street || '',
          city: addrData.city || '',
          state: addrData.state || 'San Salvador',
          zip: addrData.zip || '',
        });
      }

      // 2. Fetch Payment Methods
      const { data: cardData } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('user_id', user.id);
      
      if (cardData) {
        setPaymentMethods(cardData);
      }

      // 3. Fetch Orders
      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (ordersData) {
        setOrders(ordersData);
      }
    }
    loadUserData();
  }, [user]);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, authLoading, router]);

  if (authLoading || (!user && authLoading)) {
    return (
      <div style={{
        minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          width: 50, height: 50, border: '4px solid var(--outline-variant)',
          borderTopColor: 'var(--secondary)', borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
        <style jsx global>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!user) return null;

  // Save profile updates (Name, Phone)
  async function handleUpdateProfile(e) {
    e.preventDefault();
    setUpdating(true);
    setMsg({ type: '', text: '' });

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        phone: phone,
      })
      .eq('id', user.id);

    setUpdating(false);
    if (error) {
      setMsg({ type: 'error', text: 'Error al actualizar perfil: ' + error.message });
    } else {
      setMsg({ type: 'success', text: 'Perfil actualizado correctamente.' });
      fetchProfile(user.id);
    }
  }

  // Save address updates to addresses table (El Salvador)
  async function handleUpdateAddress(e) {
    e.preventDefault();
    setUpdating(true);
    setMsg({ type: '', text: '' });

    let error = null;
    let data = null;

    if (addressId) {
      // Update
      const res = await supabase
        .from('addresses')
        .update({
          street: address.street,
          city: address.city,
          state: address.state,
          zip: address.zip,
        })
        .eq('id', addressId);
      error = res.error;
    } else {
      // Insert
      const res = await supabase
        .from('addresses')
        .insert({
          user_id: user.id,
          street: address.street,
          city: address.city,
          state: address.state,
          zip: address.zip,
        })
        .select()
        .single();
      error = res.error;
      data = res.data;
      if (data) {
        setAddressId(data.id);
      }
    }

    setUpdating(false);
    if (error) {
      setMsg({ type: 'error', text: 'Error al guardar dirección: ' + error.message });
    } else {
      setMsg({ type: 'success', text: 'Dirección de El Salvador guardada correctamente en tu historial.' });
      fetchProfile(user.id);
    }
  }

  // Save payment method updates to payment_methods table
  async function handleAddCard(e) {
    e.preventDefault();
    setUpdating(true);
    setMsg({ type: '', text: '' });

    // Mask the card number for security (show only last 4 digits)
    const last4 = newCard.cardNumber.replace(/\s+/g, '').slice(-4);
    const maskedNumber = `•••• •••• •••• ${last4 || '4242'}`;

    const { data, error } = await supabase
      .from('payment_methods')
      .insert({
        user_id: user.id,
        card_name: newCard.cardName,
        card_number: maskedNumber,
        expiry: newCard.expiry,
      })
      .select()
      .single();

    setUpdating(false);
    if (error) {
      setMsg({ type: 'error', text: 'Error al agregar tarjeta: ' + error.message });
    } else {
      setMsg({ type: 'success', text: 'Tarjeta guardada correctamente en tus métodos de pago.' });
      setPaymentMethods([...paymentMethods, data]);
      setNewCard({ cardName: '', cardNumber: '', expiry: '', cvv: '' });
      setShowAddCard(false);
      fetchProfile(user.id);
    }
  }

  // Delete payment method from payment_methods table
  async function handleDeleteCard(cardId) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta tarjeta?')) return;
    setUpdating(true);
    setMsg({ type: '', text: '' });

    const { error } = await supabase
      .from('payment_methods')
      .delete()
      .eq('id', cardId);

    setUpdating(false);
    if (error) {
      setMsg({ type: 'error', text: 'Error al eliminar tarjeta: ' + error.message });
    } else {
      setMsg({ type: 'success', text: 'Tarjeta eliminada correctamente de tu historial.' });
      setPaymentMethods(paymentMethods.filter(card => card.id !== cardId));
      fetchProfile(user.id);
    }
  }

  async function handleLogout() {
    await signOut();
    router.push('/');
  }

  return (
    <div style={{
      maxWidth: 'var(--max-width)', margin: '0 auto',
      padding: 'var(--space-lg) var(--margin-desktop)', minHeight: '80vh',
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid var(--outline-variant)', paddingBottom: 'var(--space-sm)',
        marginBottom: 'var(--space-lg)',
      }}>
        <div>
          <h1 className="text-display-lg" style={{ color: 'var(--primary)', fontSize: 36 }}>Mi Cuenta</h1>
          <p className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>Bienvenido, {fullName || user.email}</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {isAdmin && (
            <Link href="/admin" className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 16, height: 16 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
              </svg>
              Panel Admin
            </Link>
          )}
          <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 16, height: 16 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
            </svg>
            Cerrar Sesión
          </button>
        </div>
      </div>

      {msg.text && (
        <div style={{
          backgroundColor: msg.type === 'success' ? 'var(--tertiary-fixed)' : 'var(--error-container)',
          color: msg.type === 'success' ? 'var(--on-tertiary-fixed)' : 'var(--on-error-container)',
          padding: '12px 16px', borderRadius: 'var(--radius)', fontSize: 14,
          marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: 8,
          boxShadow: 'var(--shadow-sm)',
        }}>
          {msg.type === 'success' ? (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 18, height: 18 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 18, height: 18 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
            </svg>
          )}
          {msg.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 9fr', gap: 'var(--space-xl)' }}>
        {/* Navigation Sidebar */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {[
            { id: 'perfil', label: 'Mi Perfil', icon: 'M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z' },
            { id: 'direccion', label: 'Dirección de Envío', icon: 'M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm-3-7.5a8.25 8.25 0 1 0 0 16.5 8.25 8.25 0 0 0 0-16.5Z' },
            { id: 'pagos', label: 'Métodos de Pago', icon: 'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z' },
            { id: 'pedidos', label: 'Historial de Pedidos', icon: 'M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H3.745c-.669 0-1.189-.578-1.119-1.243l1.263-12c.065-.62.583-1.077 1.206-1.077h13.914c.623 0 1.14.457 1.206 1.077Z' },
          ].map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setMsg({ type: '', text: '' }); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 16px', borderRadius: 'var(--radius)',
                  textAlign: 'left', fontWeight: 600, fontSize: 14,
                  transition: 'all 0.2s',
                  backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                  color: isActive ? 'var(--on-primary)' : 'var(--on-surface-variant)',
                  border: 'none', cursor: 'pointer',
                }}
                onMouseEnter={e => { if(!isActive) e.currentTarget.style.backgroundColor = 'var(--surface-container-low)'; }}
                onMouseLeave={e => { if(!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 18, height: 18 }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                </svg>
                {tab.label}
              </button>
            );
          })}
        </aside>

        {/* Content Area */}
        <main style={{
          backgroundColor: 'var(--surface-container-lowest)',
          border: '1px solid var(--outline-variant)', borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-md) var(--space-lg)', boxShadow: 'var(--shadow-sm)',
        }}>
          {/* TAB: Perfil */}
          {activeTab === 'perfil' && (
            <div className="fade-in">
              <h2 className="text-headline-sm" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>Información Personal</h2>
              <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                  <div>
                    <label className="input-label">Nombre Completo</label>
                    <input className="input" type="text" value={fullName} onChange={e => setFullName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="input-label">Teléfono de Contacto</label>
                    <input className="input" type="text" placeholder="Ej. +503 7038-4806" value={phone} onChange={e => setPhone(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="input-label">Dirección de Correo Electrónico</label>
                  <input className="input" type="email" value={user.email} disabled style={{ backgroundColor: 'var(--surface-container-low)', color: 'var(--outline)' }} />
                  <p className="text-label-sm" style={{ color: 'var(--outline)', marginTop: 4 }}>El correo electrónico no se puede modificar.</p>
                </div>
                <div style={{ marginTop: 'var(--space-sm)' }}>
                  <button type="submit" className="btn btn-primary" disabled={updating}>
                    {updating ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB: Dirección de Envío */}
          {activeTab === 'direccion' && (
            <div className="fade-in">
              <h2 className="text-headline-sm" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>Dirección de Envío Principal (El Salvador)</h2>
              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginBottom: 'var(--space-md)' }}>
                Esta dirección se completará automáticamente en tus pedidos durante el checkout.
              </p>
              <form onSubmit={handleUpdateAddress} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <div>
                  <label className="input-label">Calle y Número de Casa / Colonia / Avenida</label>
                  <input className="input" type="text" placeholder="Ej. Calle Principal Sentido Oeste, Casa #12" value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 'var(--space-md)' }}>
                  <div>
                    <label className="input-label">Municipio / Distrito / Ciudad</label>
                    <input className="input" type="text" placeholder="Ej. San Salvador Centro" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} required />
                  </div>
                  <div>
                    <label className="input-label">Departamento</label>
                    <select className="input" value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })}>
                      {DEPARTAMENTOS_ES.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Código Postal (Opcional)</label>
                    <input className="input" type="text" placeholder="Ej. 01101" value={address.zip} onChange={e => setAddress({ ...address, zip: e.target.value })} />
                  </div>
                </div>
                <div style={{ marginTop: 'var(--space-sm)' }}>
                  <button type="submit" className="btn btn-primary" disabled={updating}>
                    {updating ? 'Guardando Dirección...' : 'Guardar Dirección'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB: Métodos de Pago */}
          {activeTab === 'pagos' && (
            <div className="fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                <h2 className="text-headline-sm" style={{ color: 'var(--primary)' }}>Métodos de Pago Guardados</h2>
                {!showAddCard && (
                  <button onClick={() => setShowAddCard(true)} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 16, height: 16 }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Añadir Tarjeta
                  </button>
                )}
              </div>

              {showAddCard ? (
                <form onSubmit={handleAddCard} style={{
                  backgroundColor: 'var(--surface-container-low)', padding: 'var(--space-md)',
                  borderRadius: 'var(--radius-md)', border: '1px solid var(--outline-variant)',
                  display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', marginBottom: 'var(--space-md)',
                }}>
                  <h3 className="text-label-md" style={{ color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Nueva Tarjeta</h3>
                  <div>
                    <label className="input-label">Nombre en la Tarjeta</label>
                    <input className="input" type="text" placeholder="Ej. Fernando Cruz" value={newCard.cardName} onChange={e => setNewCard({ ...newCard, cardName: e.target.value })} required />
                  </div>
                  <div>
                    <label className="input-label">Número de Tarjeta</label>
                    <input className="input" type="text" placeholder="0000 0000 0000 0000" maxLength="19" value={newCard.cardNumber} onChange={e => setNewCard({ ...newCard, cardNumber: e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim() })} required />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                    <div>
                      <label className="input-label">Fecha de Vencimiento (MM/AA)</label>
                      <input className="input" placeholder="MM/AA" maxLength="5" value={newCard.expiry} onChange={e => setNewCard({ ...newCard, expiry: e.target.value })} required />
                    </div>
                    <div>
                      <label className="input-label">CVV</label>
                      <input className="input" type="password" placeholder="123" maxLength="3" value={newCard.cvv} onChange={e => setNewCard({ ...newCard, cvv: e.target.value })} required />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-xs)' }}>
                    <button type="submit" className="btn btn-primary" disabled={updating}>
                      {updating ? 'Guardando...' : 'Guardar Tarjeta'}
                    </button>
                    <button type="button" onClick={() => setShowAddCard(false)} className="btn btn-secondary">
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : null}

              {paymentMethods.length === 0 ? (
                <div style={{
                  padding: 'var(--space-lg)', textAlign: 'center',
                  backgroundColor: 'var(--surface-container-low)', borderRadius: 'var(--radius-md)',
                  border: '1px dashed var(--outline-variant)', color: 'var(--on-surface-variant)',
                }}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: 48, height: 48, margin: '0 auto var(--space-xs) auto', opacity: 0.5 }}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
                  </svg>
                  <p className="text-body-md">No tienes ningún método de pago guardado.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                  {paymentMethods.map((card) => (
                    <div key={card.id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: 'var(--space-md)', backgroundColor: 'var(--surface-container-low)',
                      border: '1px solid var(--outline-variant)', borderRadius: 'var(--radius-md)',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                        <div style={{ color: 'var(--primary)' }}>
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: 32, height: 32 }}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-label-md" style={{ color: 'var(--primary)' }}>{card.card_number || card.cardNumber}</p>
                          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>
                            {card.card_name || card.cardName} | Expira: {card.expiry}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteCard(card.id)}
                        disabled={updating}
                        style={{
                          padding: 8, borderRadius: 'var(--radius-full)', border: 'none', background: 'transparent',
                          color: 'var(--on-surface-variant)', display: 'flex', cursor: 'pointer', transition: 'all 0.2s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.color = 'var(--error)'; e.currentTarget.style.backgroundColor = 'rgba(186, 26, 26, 0.05)'; }}
                        onMouseLeave={e => { e.currentTarget.style.color = 'var(--on-surface-variant)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 18, height: 18 }}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: Historial de Pedidos */}
          {activeTab === 'pedidos' && (
            <div className="fade-in">
              <h2 className="text-headline-sm" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>Historial de Pedidos</h2>
              
              {orders.length === 0 ? (
                <div style={{
                  padding: 'var(--space-lg)', textAlign: 'center',
                  backgroundColor: 'var(--surface-container-low)', borderRadius: 'var(--radius-md)',
                  border: '1px dashed var(--outline-variant)', color: 'var(--on-surface-variant)',
                }}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: 48, height: 48, margin: '0 auto var(--space-xs) auto', opacity: 0.5 }}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H3.745c-.669 0-1.189-.578-1.119-1.243l1.263-12c.065-.62.583-1.077 1.206-1.077h13.914c.623 0 1.14.457 1.206 1.077Z" />
                  </svg>
                  <p className="text-body-md">Aún no has realizado ningún pedido.</p>
                  <Link href="/tienda" className="btn btn-primary btn-sm" style={{ marginTop: 'var(--space-md)', display: 'inline-flex' }}>Comenzar a Comprar</Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                  {orders.map((order) => (
                    <div key={order.id} style={{
                      backgroundColor: 'var(--surface-container-low)',
                      border: '1px solid var(--outline-variant)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}>
                      {/* Order Header */}
                      <div style={{
                        display: 'flex', justifyContent: 'space-between',
                        padding: '12px 16px', backgroundColor: 'var(--surface-container-high)',
                        borderBottom: '1px solid var(--outline-variant)',
                      }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: 'var(--space-md)' }}>
                          <div>
                            <p className="text-label-sm" style={{ color: 'var(--on-surface-variant)', textTransform: 'uppercase' }}>Pedido Realizado</p>
                            <p className="text-body-sm" style={{ fontWeight: 600 }}>{new Date(order.created_at).toLocaleDateString('es-ES')}</p>
                          </div>
                          <div>
                            <p className="text-label-sm" style={{ color: 'var(--on-surface-variant)', textTransform: 'uppercase' }}>Total</p>
                            <p className="text-body-sm" style={{ fontWeight: 600, color: 'var(--secondary)' }}>{formatPrice(order.total)}</p>
                          </div>
                          <div>
                            <p className="text-label-sm" style={{ color: 'var(--on-surface-variant)', textTransform: 'uppercase' }}>Estado</p>
                            <span className="badge badge-success text-label-sm" style={{ textTransform: 'capitalize' }}>
                              {order.status === 'pending' ? 'Pendiente' : order.status === 'confirmed' ? 'Confirmado' : order.status}
                            </span>
                          </div>
                        </div>
                        <p className="text-label-sm" style={{ color: 'var(--on-surface-variant)' }}>ID: #{order.id.slice(0, 8)}</p>
                      </div>

                      {/* Order Items */}
                      <div style={{ padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                        {order.items?.map((item, index) => (
                          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <div style={{ width: 48, height: 48, backgroundColor: 'white', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--outline-variant)', flexShrink: 0 }}>
                              <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div style={{ flex: 1 }}>
                              <p className="text-label-md">{item.name}</p>
                              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>Cantidad: {item.quantity}</p>
                            </div>
                            <p className="text-label-md">{formatPrice(item.price * item.quantity)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <style jsx>{`
        .fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
