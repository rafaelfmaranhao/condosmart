import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { verificarAuth, AuthStatus } from '@/services/authService';

export default function HomeScreen() {
  const [status, setStatus] = useState<AuthStatus | null>(null);

  useEffect(() => {
    async function checarToken() {
      const resultado = await verificarAuth();
      setStatus(resultado);
    }

    checarToken();
  }, []);

  if (status === null) {
    return null;
  }

  if (status === 'offline') {
    return <Redirect href='/404' />;
  }

  return status === 'autenticado' ? <Redirect href='/sindico/inicio' /> : <Redirect href='/auth/login' />;
}
