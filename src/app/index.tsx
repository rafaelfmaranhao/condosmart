import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { verificarAuth, AuthStatus } from '@/services/authService';
import { useAuth } from '@/screens/auth/AuthContext';

export default function HomeScreen() {
  const { usuario, loadingAuth } = useAuth();
  const [status, setStatus] = useState<AuthStatus | null>(null);

  useEffect(() => {
    async function checarToken() {
      const resultado = await verificarAuth();
      setStatus(resultado);
    }

    checarToken();
  }, []);

  if (status === null || loadingAuth) {
    return null;
  }

  if (status === 'offline') {
    return <Redirect href='/500' />;
  }

  if (status === 'deslogado') {
    return <Redirect href='/auth/login' />;
  }

  if (!usuario?.condominioId) {
    return <Redirect href='/auth/condominio' />;
  }

  if (usuario.papel === 'morador') {
    return <Redirect href='/morador/inicio' />;
  }


  
  return <Redirect href='/sindico/inicio' />;
}
