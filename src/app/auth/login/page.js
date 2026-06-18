'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error: err } = await signIn(email, password);
    if (err) {
      setError(err.message === 'Invalid login credentials' ? 'Credenciales de acceso incorrectas.' : err.message);
      setLoading(false);
    } else {
      router.push('/cuenta');
    }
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
          <h1 className="text-headline-md" style={{ color: 'var(--primary)', marginBottom: 'var(--space-xs)' }}>Iniciar Sesión</h1>
          <p className="text-body-md" style={{ color: 'var(--on-surface-variant)' }}>Ingresa a tu cuenta de LUXE</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div>
            <label className="input-label">Correo Electrónico</label>
            <input className="input" type="email" placeholder="tu@ejemplo.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="input-label">Contraseña</label>
            <input className="input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>

          {error && (
            <div style={{
              backgroundColor: 'var(--error-container)', color: 'var(--on-error-container)',
              padding: 'var(--space-sm)', borderRadius: 'var(--radius)', fontSize: 14,
            }}>{error}</div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>

        <p className="text-body-sm" style={{ textAlign: 'center', marginTop: 'var(--space-md)', color: 'var(--on-surface-variant)' }}>
          ¿No tienes una cuenta?{' '}
          <Link href="/auth/registro" style={{ color: 'var(--secondary)', fontWeight: 600, textDecoration: 'underline' }}>
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
