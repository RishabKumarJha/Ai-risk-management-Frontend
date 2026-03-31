'use client';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <h1 style={styles.code}>404</h1>
        <p style={styles.title}>Page not found</p>
        <p style={styles.subtitle}>The page you're looking for doesn't exist.</p>
        <button onClick={() => router.push('/dashboard')} style={styles.button}>
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh', background: '#0f172a',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  content: { textAlign: 'center' },
  code: { fontSize: '80px', fontWeight: '700', color: '#6366f1', margin: '0' },
  title: { fontSize: '24px', fontWeight: '600', color: '#f1f5f9', marginBottom: '8px' },
  subtitle: { fontSize: '14px', color: '#94a3b8', marginBottom: '32px' },
  button: {
    padding: '12px 24px', borderRadius: '10px', border: 'none',
    background: '#6366f1', color: '#fff', fontSize: '14px',
    fontWeight: '600', cursor: 'pointer',
  },
};