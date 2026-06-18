'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminPage() {
  const { user, profile, loading: authLoading, isAdmin } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('promociones'); // 'promociones', 'usuarios', 'productos'
  const [usersList, setUsersList] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Form fields for promotion
  const [promoSubject, setPromoSubject] = useState('');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoMessage, setPromoMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sendProgress, setSendProgress] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' }); // type: 'success' | 'error' | 'warning'

  // Product management state
  const [productsList, setProductsList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);

  // Form fields for products
  const [productId, setProductId] = useState(null); // null represents creating new product
  const [prodName, setProdName] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCategoryId, setProdCategoryId] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodBadge, setProdBadge] = useState('');
  const [prodStock, setProdStock] = useState(10);
  const [prodActive, setProdActive] = useState(true);

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      router.push('/');
    }
  }, [user, authLoading, isAdmin, router]);

  // Fetch users list
  useEffect(() => {
    async function loadUsers() {
      if (!user || !isAdmin) return;
      setLoadingUsers(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name, email, role, created_at')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setUsersList(data || []);
      } catch (err) {
        console.error('Error loading users:', err);
      } finally {
        setLoadingUsers(false);
      }
    }
    loadUsers();
  }, [user, isAdmin]);

  // Fetch products and categories list
  useEffect(() => {
    async function loadProductsData() {
      if (!user || !isAdmin || activeTab !== 'productos') return;
      setLoadingProducts(true);
      try {
        const { data: prods, error: prodsErr } = await supabase
          .from('products')
          .select('*, categories(name)')
          .order('created_at', { ascending: false });

        if (prodsErr) throw prodsErr;
        setProductsList(prods || []);

        const { data: cats, error: catsErr } = await supabase
          .from('categories')
          .select('*')
          .order('name', { ascending: true });

        if (catsErr) throw catsErr;
        setCategoriesList(cats || []);
        
        // Select first category by default in form if empty
        if (cats && cats.length > 0 && !prodCategoryId) {
          setProdCategoryId(cats[0].id);
        }
      } catch (err) {
        console.error('Error loading products/categories:', err);
        setMsg({ type: 'error', text: 'Error al cargar productos o categorías: ' + err.message });
      } finally {
        setLoadingProducts(false);
      }
    }
    loadProductsData();
  }, [user, isAdmin, activeTab]);

  const handleOpenCreateForm = () => {
    setProductId(null);
    setProdName('');
    setProdDescription('');
    setProdPrice('');
    if (categoriesList.length > 0) {
      setProdCategoryId(categoriesList[0].id);
    } else {
      setProdCategoryId('');
    }
    setProdImageUrl('');
    setProdBadge('');
    setProdStock(10);
    setProdActive(true);
    setShowProductForm(true);
    setMsg({ type: '', text: '' });
  };

  const handleOpenEditForm = (prod) => {
    setProductId(prod.id);
    setProdName(prod.name || '');
    setProdDescription(prod.description || '');
    setProdPrice(prod.price || '');
    setProdCategoryId(prod.category_id || '');
    setProdImageUrl(prod.images?.[0] || '');
    setProdBadge(prod.badge || '');
    setProdStock(prod.stock ?? 10);
    setProdActive(prod.active ?? true);
    setShowProductForm(true);
    setMsg({ type: '', text: '' });
  };

  async function handleSaveProduct(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    
    if (!prodName || !prodPrice || !prodCategoryId) {
      setMsg({ type: 'error', text: 'Por favor completa los campos obligatorios.' });
      return;
    }

    const priceNum = parseFloat(prodPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setMsg({ type: 'error', text: 'El precio debe ser un número positivo.' });
      return;
    }

    const stockNum = parseInt(prodStock, 10);
    if (isNaN(stockNum) || stockNum < 0) {
      setMsg({ type: 'error', text: 'El stock no puede ser un número negativo.' });
      return;
    }

    const slug = prodName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const productData = {
      name: prodName,
      slug: slug,
      description: prodDescription,
      price: priceNum,
      category_id: prodCategoryId,
      images: prodImageUrl ? [prodImageUrl] : [],
      badge: prodBadge || null,
      stock: stockNum,
      active: prodActive
    };

    try {
      if (productId) {
        // Update product
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', productId);

        if (error) throw error;
        setMsg({ type: 'success', text: '¡Producto actualizado correctamente!' });
      } else {
        // Create product
        const { error } = await supabase
          .from('products')
          .insert(productData);

        if (error) throw error;
        setMsg({ type: 'success', text: '¡Producto creado y agregado al catálogo con éxito!' });
      }

      // Reload products list
      const { data: updatedProds } = await supabase
        .from('products')
        .select('*, categories(name)')
        .order('created_at', { ascending: false });
      setProductsList(updatedProds || []);

      setShowProductForm(false);
    } catch (err) {
      console.error('Error saving product:', err);
      setMsg({ type: 'error', text: 'Error al guardar el producto: ' + err.message });
    }
  }

  async function handleDeleteProduct(prodId) {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto permanentemente del catálogo? Esta acción no se puede deshacer.')) return;
    setMsg({ type: '', text: '' });
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', prodId);

      if (error) throw error;
      setMsg({ type: 'success', text: 'Producto eliminado correctamente.' });

      // Refresh list
      setProductsList(productsList.filter(p => p.id !== prodId));
    } catch (err) {
      console.error('Error deleting product:', err);
      setMsg({ type: 'error', text: 'Error al eliminar el producto: ' + err.message });
    }
  }

  async function handleToggleStock(prod) {
    setMsg({ type: '', text: '' });
    const newStock = prod.stock > 0 ? 0 : 10;
    try {
      const { error } = await supabase
        .from('products')
        .update({ stock: newStock })
        .eq('id', prod.id);

      if (error) throw error;
      
      // Update local state
      setProductsList(productsList.map(p => 
        p.id === prod.id ? { ...p, stock: newStock } : p
      ));
      
      setMsg({ 
        type: 'success', 
        text: `Estado de stock para "${prod.name}" actualizado a ${newStock > 0 ? 'Disponible' : 'Agotado'}.` 
      });
    } catch (err) {
      console.error('Error toggling stock:', err);
      setMsg({ type: 'error', text: 'Error al cambiar el stock: ' + err.message });
    }
  }

  if (authLoading || (!user && authLoading) || !isAdmin) {
    return (
      <div style={{
        minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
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

  // Handle sending promotions
  async function handleSendPromotions(e) {
    e.preventDefault();
    if (usersList.length === 0) {
      setMsg({ type: 'error', text: 'No hay usuarios registrados para enviar promociones.' });
      return;
    }

    setSending(true);
    setMsg({ type: '', text: '' });
    setSendProgress(`Iniciando envío a ${usersList.length} usuarios...`);

    // 1. Enviar correos por nodemailer
    let sentCount = 0;
    let failCount = 0;

    for (let i = 0; i < usersList.length; i++) {
      const targetUser = usersList[i];
      if (!targetUser.email) continue;

      setSendProgress(`Enviando a: ${targetUser.email} (${i + 1}/${usersList.length})...`);

      try {
        const res = await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: targetUser.email,
            subject: promoSubject,
            type: 'promotion',
            userName: targetUser.full_name,
            orderData: {
              promoTitle: promoTitle,
              promoMessage: promoMessage,
            }
          })
        });

        if (res.ok) {
          sentCount++;
        } else {
          failCount++;
        }
      } catch (err) {
        console.error(`Error sending email to ${targetUser.email}:`, err);
        failCount++;
      }
    }

    // 2. Insertar notificaciones en tiempo real en Supabase para todos los usuarios registrados
    try {
      const notificationsToInsert = usersList
        .filter(u => u.id)
        .map(u => ({
          user_id: u.id,
          title: `📢 ${promoTitle}`,
          message: promoMessage,
          type: 'info'
        }));

      if (notificationsToInsert.length > 0) {
        const { error: notifyErr } = await supabase
          .from('notifications')
          .insert(notificationsToInsert);
        if (notifyErr) throw notifyErr;
      }
    } catch (err) {
      console.error('Error insertando notificaciones en la base de datos:', err);
    }

    setSending(false);
    setSendProgress('');
    
    if (failCount === 0) {
      setMsg({ type: 'success', text: `¡Promoción enviada con éxito a los ${sentCount} usuarios registrados (por correo y notificación interna)!` });
      setPromoSubject('');
      setPromoTitle('');
      setPromoMessage('');
    } else {
      setMsg({ 
        type: 'warning', 
        text: `Envío completado: ${sentCount} exitosos, ${failCount} fallidos en correos (Las notificaciones internas se crearon).` 
      });
    }
  }

  const totalUsers = usersList.length;
  const adminUsers = usersList.filter(u => u.role === 'admin').length;
  const customerUsers = totalUsers - adminUsers;

  return (
    <div style={{
      maxWidth: 'var(--max-width)', margin: '0 auto',
      padding: 'var(--space-lg) var(--margin-desktop)', minHeight: '80vh',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid var(--outline-variant)', paddingBottom: 'var(--space-sm)',
        marginBottom: 'var(--space-lg)',
      }}>
        <div>
          <h1 className="text-display-lg" style={{ color: 'var(--primary)', fontSize: 36 }}>Panel de Administración</h1>
          <p className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>Bienvenido, {profile?.full_name || user.email} (Administrador)</p>
        </div>
        <Link href="/cuenta" className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 16, height: 16 }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
          </svg>
          Mi Perfil
        </Link>
      </div>

      {/* Stats Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
        {[
          { title: 'Total Usuarios', count: totalUsers, icon: 'M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.109A11.386 11.386 0 0 1 12 20.25a11.38 11.38 0 0 1-3-.109v-.109m0-1.013a7.5 7.5 0 0 0-7.488-7.5M12 15.75a7.488 7.488 0 0 0-5.212 2.12M3 16.128c0-2.278 1.846-4.128 4.125-4.128h2.25c1.127 0 2.155.454 2.91 1.189' },
          { title: 'Clientes', count: customerUsers, icon: 'M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z' },
          { title: 'Administradores', count: adminUsers, icon: 'M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z' },
        ].map((stat, i) => (
          <div key={i} style={{
            backgroundColor: 'var(--surface-container-lowest)',
            border: '1px solid var(--outline-variant)', borderRadius: 'var(--radius-md)',
            padding: 'var(--space-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <div>
              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginBottom: 4 }}>{stat.title}</p>
              <h3 className="text-display-lg" style={{ fontSize: 32, margin: 0, fontWeight: 700, color: 'var(--primary)' }}>{stat.count}</h3>
            </div>
            <div style={{ color: 'var(--secondary)', backgroundColor: 'rgba(253, 118, 26, 0.05)', padding: 12, borderRadius: '50%' }}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" style={{ width: 24, height: 24 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d={stat.icon} />
              </svg>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Sidebar + Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 9fr', gap: 'var(--space-xl)' }}>
        {/* Navigation Sidebar */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {[
            { id: 'promociones', label: 'Enviar Promociones', icon: 'M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5' },
            { id: 'usuarios', label: 'Usuarios Registrados', icon: 'M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z' },
            { id: 'productos', label: 'Gestionar Productos', icon: 'M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z' },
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
          {msg.text && (
            <div style={{
              backgroundColor: msg.type === 'success' ? 'var(--tertiary-fixed)' : msg.type === 'warning' ? 'var(--secondary-container)' : 'var(--error-container)',
              color: msg.type === 'success' ? 'var(--on-tertiary-fixed)' : msg.type === 'warning' ? 'var(--on-secondary-container)' : 'var(--on-error-container)',
              padding: '12px 16px', borderRadius: 'var(--radius)', fontSize: 14,
              marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 18, height: 18 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
              </svg>
              {msg.text}
            </div>
          )}

          {/* TAB: Enviar Promociones */}
          {activeTab === 'promociones' && (
            <div className="fade-in">
              <h2 className="text-headline-sm" style={{ marginBottom: 4, color: 'var(--primary)' }}>Campaña Promocional por Correo</h2>
              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginBottom: 'var(--space-md)' }}>
                Envía un correo electrónico masivo con ofertas, cupones o novedades de electrodomésticos a todos tus usuarios registrados.
              </p>

              <form onSubmit={handleSendPromotions} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <div>
                  <label className="input-label">Asunto del Correo (Subject)</label>
                  <input 
                    className="input" 
                    type="text" 
                    placeholder="Ej. ¡25% de Descuento en Cafeteras Inteligentes! ☕" 
                    value={promoSubject} 
                    onChange={e => setPromoSubject(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label className="input-label">Título de la Promoción (Cuerpo)</label>
                  <input 
                    className="input" 
                    type="text" 
                    placeholder="Ej. ¡OFERTA EXCLUSIVA DE VERANO!" 
                    value={promoTitle} 
                    onChange={e => setPromoTitle(e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <label className="input-label">Mensaje / Contenido Promocional</label>
                  <textarea 
                    className="input" 
                    rows="6" 
                    placeholder="Escribe el mensaje publicitario que llegará a las bandejas de entrada de tus usuarios..." 
                    style={{ resize: 'vertical', fontFamily: 'inherit', padding: '12px 16px' }}
                    value={promoMessage} 
                    onChange={e => setPromoMessage(e.target.value)} 
                    required 
                  />
                </div>

                {sendProgress && (
                  <div style={{
                    padding: 12, backgroundColor: 'var(--surface-container-low)',
                    border: '1px solid var(--outline-variant)', borderRadius: 'var(--radius)',
                    fontSize: 13, color: 'var(--on-surface)', display: 'flex', alignItems: 'center', gap: 10
                  }}>
                    <div className="mini-spinner" />
                    <span>{sendProgress}</span>
                  </div>
                )}

                <div style={{ marginTop: 'var(--space-sm)' }}>
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    disabled={sending || usersList.length === 0}
                  >
                    {sending ? 'Enviando Correos...' : 'Enviar Promoción Masiva'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB: Usuarios Registrados */}
          {activeTab === 'usuarios' && (
            <div className="fade-in">
              <h2 className="text-headline-sm" style={{ marginBottom: 4, color: 'var(--primary)' }}>Directorio de Usuarios</h2>
              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginBottom: 'var(--space-md)' }}>
                Lista de todos los perfiles de usuario registrados en LUXE.
              </p>

              {loadingUsers ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-lg)' }}>Cargando usuarios...</div>
              ) : (
                <div style={{ overflowX: 'auto', border: '1px solid var(--outline-variant)', borderRadius: 'var(--radius-md)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
                    <thead>
                      <tr style={{ backgroundColor: 'var(--surface-container-low)', borderBottom: '1px solid var(--outline-variant)' }}>
                        <th style={{ padding: '12px 16px', fontWeight: 600 }}>Nombre</th>
                        <th style={{ padding: '12px 16px', fontWeight: 600 }}>Correo Electrónico</th>
                        <th style={{ padding: '12px 16px', fontWeight: 600 }}>Rol</th>
                        <th style={{ padding: '12px 16px', fontWeight: 600 }}>Registro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map(u => (
                        <tr key={u.id} style={{ borderBottom: '1px solid var(--outline-variant)' }}>
                          <td style={{ padding: '12px 16px', fontWeight: 600 }}>{u.full_name || 'Sin nombre'}</td>
                          <td style={{ padding: '12px 16px', color: 'var(--on-surface-variant)' }}>{u.email || 'Sin correo'}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-secondary'}`} style={{ textTransform: 'capitalize' }}>
                              {u.role === 'admin' ? 'Administrador' : 'Cliente'}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px', color: 'var(--outline)' }}>
                            {new Date(u.created_at).toLocaleDateString('es-SV')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: Gestionar Productos */}
          {activeTab === 'productos' && (
            <div className="fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                <div>
                  <h2 className="text-headline-sm" style={{ marginBottom: 4, color: 'var(--primary)' }}>Inventario y Productos</h2>
                  <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>
                    Administra el catálogo de LUXE: añade nuevos artículos, edita precios, nombres, imágenes y controla la disponibilidad en la tienda.
                  </p>
                </div>
                {!showProductForm && (
                  <button onClick={handleOpenCreateForm} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 18, height: 18 }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Añadir Producto
                  </button>
                )}
              </div>

              {/* Product Form (Create / Edit) */}
              {showProductForm ? (
                <form onSubmit={handleSaveProduct} style={{
                  backgroundColor: 'var(--surface-container-low)',
                  border: '1px solid var(--outline-variant)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-md) var(--space-lg)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-md)',
                  marginBottom: 'var(--space-lg)',
                  animation: 'fadeIn 0.3s ease-out'
                }}>
                  <h3 className="text-headline-sm" style={{ color: 'var(--primary)', fontSize: 20 }}>
                    {productId ? 'Editar Producto' : 'Añadir Nuevo Producto'}
                  </h3>

                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-md)' }}>
                    <div>
                      <label className="input-label">Nombre del Producto *</label>
                      <input 
                        className="input" 
                        type="text" 
                        placeholder="Ej. Cafetera Italiana Premium" 
                        value={prodName} 
                        onChange={e => setProdName(e.target.value)} 
                        required 
                      />
                    </div>
                    <div>
                      <label className="input-label">Precio ($ USD) *</label>
                      <input 
                        className="input" 
                        type="number" 
                        step="0.01"
                        placeholder="Ej. 1450.00" 
                        value={prodPrice} 
                        onChange={e => setProdPrice(e.target.value)} 
                        required 
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                    <div>
                      <label className="input-label">Categoría *</label>
                      <select 
                        className="input" 
                        value={prodCategoryId} 
                        onChange={e => setProdCategoryId(e.target.value)} 
                        required
                      >
                        {categoriesList.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="input-label">Etiqueta (Badge / Opcional)</label>
                      <input 
                        className="input" 
                        type="text" 
                        placeholder="Ej. Nuevo, Destacado, Oferta" 
                        value={prodBadge} 
                        onChange={e => setProdBadge(e.target.value)} 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="input-label">URL de la Imagen del Producto</label>
                    <input 
                      className="input" 
                      type="text" 
                      placeholder="Ej. /freidora.png, /refrigerador.png o URL externa" 
                      value={prodImageUrl} 
                      onChange={e => setProdImageUrl(e.target.value)} 
                    />
                    <p className="text-label-sm" style={{ color: 'var(--outline)', marginTop: 4 }}>
                      Recomendado usar recursos locales como `/refrigerador.png`, `/cava.png`, `/freidora.png` o enlaces seguros HTTPS.
                    </p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', alignItems: 'center' }}>
                    <div>
                      <label className="input-label">Stock Inicial *</label>
                      <input 
                        className="input" 
                        type="number" 
                        value={prodStock} 
                        onChange={e => setProdStock(e.target.value)} 
                        required 
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 24, marginTop: 20 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={prodActive} 
                          onChange={e => setProdActive(e.target.checked)} 
                          style={{ accentColor: 'var(--secondary)', width: 18, height: 18 }}
                        />
                        <span className="text-body-sm" style={{ fontWeight: 600 }}>Activo en Tienda</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="input-label">Descripción del Producto</label>
                    <textarea 
                      className="input" 
                      rows="4" 
                      placeholder="Escribe las especificaciones, características y detalles del electrodoméstico de lujo..." 
                      style={{ resize: 'vertical', fontFamily: 'inherit', padding: '12px 16px' }}
                      value={prodDescription} 
                      onChange={e => setProdDescription(e.target.value)} 
                    />
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-xs)' }}>
                    <button type="submit" className="btn btn-primary">
                      {productId ? 'Guardar Cambios' : 'Añadir Producto'}
                    </button>
                    <button type="button" onClick={() => setShowProductForm(false)} className="btn btn-secondary">
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : null}

              {/* Products Table Directory */}
              {loadingProducts ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-lg)' }}>Cargando inventario...</div>
              ) : (
                <div style={{ overflowX: 'auto', border: '1px solid var(--outline-variant)', borderRadius: 'var(--radius-md)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
                    <thead>
                      <tr style={{ backgroundColor: 'var(--surface-container-low)', borderBottom: '1px solid var(--outline-variant)' }}>
                        <th style={{ padding: '12px 16px', fontWeight: 600, width: 80 }}>Imagen</th>
                        <th style={{ padding: '12px 16px', fontWeight: 600 }}>Producto</th>
                        <th style={{ padding: '12px 16px', fontWeight: 600 }}>Categoría</th>
                        <th style={{ padding: '12px 16px', fontWeight: 600, width: 100 }}>Precio</th>
                        <th style={{ padding: '12px 16px', fontWeight: 600, width: 80 }}>Stock</th>
                        <th style={{ padding: '12px 16px', fontWeight: 600, width: 120 }}>Disponibilidad</th>
                        <th style={{ padding: '12px 16px', fontWeight: 600, width: 150, textAlign: 'center' }}>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productsList.map(p => {
                        const isAvailable = p.stock > 0;
                        return (
                          <tr key={p.id} style={{ borderBottom: '1px solid var(--outline-variant)', backgroundColor: p.active ? 'transparent' : 'rgba(0,0,0,0.02)' }}>
                            <td style={{ padding: '12px 16px' }}>
                              <div style={{ width: 50, height: 50, borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--outline-variant)', backgroundColor: 'white' }}>
                                <img src={p.images?.[0] || '/refrigerador.png'} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              </div>
                            </td>
                            <td style={{ padding: '12px 16px' }}>
                              <div style={{ fontWeight: 600, color: 'var(--primary)' }}>{p.name}</div>
                              <div style={{ fontSize: 11, color: 'var(--outline)' }}>SKU: {p.sku || 'N/A'}</div>
                            </td>
                            <td style={{ padding: '12px 16px', color: 'var(--on-surface-variant)' }}>{p.categories?.name || 'General'}</td>
                            <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--secondary)' }}>${parseFloat(p.price).toFixed(2)}</td>
                            <td style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>{p.stock}</td>
                            <td style={{ padding: '12px 16px' }}>
                              <button
                                type="button"
                                onClick={() => handleToggleStock(p)}
                                className={`badge ${isAvailable ? 'badge-success' : 'badge-secondary'}`}
                                style={{
                                  border: 'none',
                                  cursor: 'pointer',
                                  textTransform: 'capitalize',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4
                                }}
                                title="Haga clic para alternar Disponibilidad"
                              >
                                <span style={{
                                  width: 6,
                                  height: 6,
                                  borderRadius: '50%',
                                  backgroundColor: isAvailable ? '#009668' : '#6b7280',
                                  display: 'inline-block'
                                }} />
                                {isAvailable ? 'Disponible' : 'Agotado'}
                              </button>
                            </td>
                            <td style={{ padding: '12px 16px' }}>
                              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                                <button 
                                  type="button"
                                  onClick={() => handleOpenEditForm(p)}
                                  className="btn btn-secondary btn-sm"
                                  style={{ padding: '6px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 13, height: 13 }}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                                  </svg>
                                  Editar
                                </button>
                                <button 
                                  type="button"
                                  onClick={() => handleDeleteProduct(p.id)}
                                  className="btn btn-secondary btn-sm"
                                  style={{ padding: '6px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, color: 'var(--error)' }}
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 13, height: 13, color: 'var(--error)' }}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                  </svg>
                                  Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <style jsx global>{`
        .fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .mini-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid var(--outline-variant);
          border-top-color: var(--secondary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
