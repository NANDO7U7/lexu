'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

import { supabase } from '@/lib/supabase';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const { user, profile } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState({ show: false, title: '', message: '', type: 'success' });

  // Show Toast helper
  const showToast = (title, message, type = 'success') => {
    setToast({ show: true, title, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 6000);
  };

  // Load notifications from Supabase and subscribe to Realtime changes
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    
    async function loadNotifications() {
      try {
        const { data, error } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setNotifications(data || []);
      } catch (err) {
        console.error('Failed to load notifications from database:', err);
      }
    }

    loadNotifications();

    // Subscribe to postgres_changes for current user notifications
    const channel = supabase
      .channel(`user-notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const newNotif = payload.new;
          setNotifications(prev => {
            if (prev.some(n => n.id === newNotif.id)) return prev;
            return [newNotif, ...prev];
          });
          showToast(newNotif.title, newNotif.message, newNotif.type);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const updatedNotif = payload.new;
          setNotifications(prev =>
            prev.map(n => n.id === updatedNotif.id ? updatedNotif : n)
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const deletedNotif = payload.old;
          setNotifications(prev =>
            prev.filter(n => n.id !== deletedNotif.id)
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Add a new notification
  const addNotification = async (title, message, type = 'info') => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('notifications')
        .insert({
          user_id: user.id,
          title,
          message,
          type
        })
        .select()
        .single();

      if (error) throw error;
      
      setNotifications(prev => {
        if (prev.some(n => n.id === data.id)) return prev;
        return [data, ...prev];
      });
      showToast(title, message, type);
    } catch (e) {
      console.error('Failed to save notification:', e);
    }
  };

  // Check and trigger welcome notification / email
  useEffect(() => {
    if (user && profile) {
      const welcomedKey = `luxe-welcomed-${user.id}`;
      const hasBeenWelcomed = localStorage.getItem(welcomedKey);

      if (!hasBeenWelcomed) {
        // 1. Add notification in app
        addNotification(
          '¡Bienvenido a LUXE! 🎉',
          'Tu cuenta se ha registrado con éxito. Disfruta de nuestra gama exclusiva de electrodomésticos premium para tu hogar.',
          'success'
        );

        // 2. Call send-email API
        fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: user.email,
            subject: '¡Te damos la bienvenida a LUXE! 🎉',
            type: 'welcome',
            userName: profile.full_name || user.email
          })
        }).catch(err => console.error('Error triggering welcome email:', err));

        // 3. Mark as welcomed
        localStorage.setItem(welcomedKey, 'true');
      }
    }
  }, [user, profile]);

  // Trigger purchase notification & email
  const triggerOrderNotification = async (orderData) => {
    if (!user) return;

    const formattedTotal = new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' }).format(orderData.total);

    // 1. Add in-app notification
    addNotification(
      '🛍️ ¡Compra Confirmada!',
      `Tu pedido por un total de ${formattedTotal} ha sido registrado con éxito.`,
      'success'
    );

    // 2. Call send-email API
    try {
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: user.email,
          subject: 'Confirmación de Pedido - LUXE 📦',
          type: 'order',
          orderData: {
            subtotal: orderData.subtotal,
            shipping: orderData.shipping,
            tax: orderData.tax,
            total: orderData.total,
            paymentMethod: orderData.paymentMethod,
            shippingAddress: orderData.shippingAddress,
            items: orderData.items
          }
        })
      });
    } catch (err) {
      console.error('Error triggering order email:', err);
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;
    try {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', user.id)
        .eq('read', false);

      if (error) throw error;
    } catch (e) {
      console.error('Failed to mark notifications as read:', e);
    }
  };

  const clearNotifications = async () => {
    if (!user) return;
    try {
      setNotifications([]);
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;
    } catch (e) {
      console.error('Failed to clear notifications:', e);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        triggerOrderNotification,
        markAllAsRead,
        clearNotifications,
        unreadCount,
        showToast
      }}
    >
      {children}

      {/* Floating Toast Notification - Premium design */}
      {toast.show && (
        <div style={{
          position: 'fixed',
          top: 96,
          right: 24,
          zIndex: 9999,
          maxWidth: 360,
          backgroundColor: '#0b1c30',
          borderLeft: `5px solid ${toast.type === 'success' ? '#009668' : '#fd761a'}`,
          borderRadius: '8px',
          boxShadow: '0 10px 25px rgba(11, 28, 48, 0.2)',
          padding: '16px 20px',
          color: '#ffffff',
          display: 'flex',
          gap: 14,
          alignItems: 'flex-start',
          animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        }}>
          {/* Icon */}
          <div style={{ color: toast.type === 'success' ? '#009668' : '#fd761a', flexShrink: 0, marginTop: 2 }}>
            {toast.type === 'success' ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" style={{ width: 20, height: 20 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" style={{ width: 20, height: 20 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
              </svg>
            )}
          </div>
          {/* Content */}
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: '0 0 4px 0', fontSize: 15, fontWeight: 700, letterSpacing: '-0.01em' }}>{toast.title}</h4>
            <p style={{ margin: 0, fontSize: 13, color: '#c6c6cd', lineHeight: 1.4 }}>{toast.message}</p>
          </div>
          {/* Close button */}
          <button 
            onClick={() => setToast(prev => ({ ...prev, show: false }))}
            style={{
              background: 'none', border: 'none', color: '#c6c6cd', padding: 2, cursor: 'pointer', display: 'flex'
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: 14, height: 14 }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      <style jsx global>{`
        @keyframes slideIn {
          from { transform: translateX(120%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
