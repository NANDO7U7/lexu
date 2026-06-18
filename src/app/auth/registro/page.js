'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function RegistroPage() {
  const { signUp } = useAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error: err } = await signUp(email, password, fullName);
    if (err) {
      setError(err.message);
      setLoading(false);
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <div style={{
        minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 'var(--space-xl)',
      }}>
        <div style={{ textAlign: 'center', maxWidth: 440 }}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: 64, height: 64, color: 'var(--on-tertiary-container)', margin: '0 auto var(--space-md) auto' }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
          </svg>
          <h1 className="text-headline-md" style={{ marginBottom: 'var(--space-sm)' }}>Verifica tu Correo</h1>
          <p className="text-body-md" style={{ color: 'var(--on-surface-variant)', marginBottom: 'var(--space-lg)' }}>
            Hemos enviado un enlace de confirmación a tu correo electrónico: <strong>{email}</strong>. Por favor, haz clic en el enlace para activar tu cuenta.
          </p>
          <Link href="/auth/login" className="btn btn-primary">Ir al Inicio de Sesión</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'var(--space-xl) var(--margin-desktop)',
    }}>
      <div style={{
        width: '100%', maxWidth: 440, backgroundColor: 'var(--surface-container-lowest)',
        border: '1px solid var(--outline-variant)', borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-xl)', boxShadow: 'var(--shadow-md)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
          <h1 className="text-headline-md" style={{ color: 'var(--primary)', marginBottom: 'var(--space-xs)' }}>Crear Cuenta</h1>
          <p className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>Únete a la comunidad LUXE</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div>
            <label className="input-label">Nombre Completo</label>
            <input className="input" type="text" placeholder="María García" value={fullName} onChange={e => setFullName(e.target.value)} required />
          </div>
          <div>
            <label className="input-label">Correo Electrónico</label>
            <input className="input" type="email" placeholder="tu@ejemplo.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="input-label">Contraseña</label>
            <input className="input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
            <p className="text-label-sm" style={{ color: 'var(--on-surface-variant)', marginTop: 4 }}>Mínimo 6 caracteres</p>
          </div>

          {error && (
            <div style={{
              backgroundColor: 'var(--error-container)', color: 'var(--on-error-container)',
              padding: 'var(--space-sm)', borderRadius: 'var(--radius)', fontSize: 14,
            }}>{error}</div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
          </button>
        </form>

        <p className="text-body-sm" style={{ textAlign: 'center', marginTop: 'var(--space-md)', color: 'var(--on-surface-variant)' }}>
          ¿Ya tienes una cuenta?{' '}
          <Link href="/auth/login" style={{ color: 'var(--secondary)', fontWeight: 600, textDecoration: 'underline' }}>
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
