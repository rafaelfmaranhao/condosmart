import { Redirect } from 'expo-router';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { verificarAuth } from '@/services/authService';

SplashScreen.preventAutoHideAsync()

export default function HomeScreen() {
  const [fontesCarregadas] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const [autenticado, setAutenticado] = useState<boolean | null>(null);
  useEffect(() => {
    async function checarToken() {
      const logado = await verificarAuth();
      setAutenticado(logado);
    }

    checarToken();
  }, []);

  useEffect(() => {
    if (fontesCarregadas && autenticado !== null) {
      SplashScreen.hideAsync();
    }
  }, [fontesCarregadas, autenticado]);

  if (!fontesCarregadas || autenticado === null) {
    return null;
  }

  return autenticado ? <Redirect href='/sindico/inicio'/> : <Redirect href='/auth/login'/>
}
