import { Redirect } from 'expo-router';
import SindicoInicio from './sindico/inicio';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import Login from '@/screens/auth/Login';
import Unidades from './sindico/unidades';
import Comunicacao from './sindico/comunicacao';

SplashScreen.preventAutoHideAsync()

export default function HomeScreen() {
  const [fontesCarregadas] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontesCarregadas) {
      SplashScreen.hideAsync();
    }
  }, [fontesCarregadas]);

  if (!fontesCarregadas) {
    return null;
  }

  return <Redirect href='/sindico/inicio' />
  
}

