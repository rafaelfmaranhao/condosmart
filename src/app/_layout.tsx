import '@/global.css';
import { SplashScreen, Stack } from 'expo-router';
import Head from 'expo-router/head';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/screens/auth/AuthContext';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const [fontesCarregadas] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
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

  return (
    <SafeAreaProvider>
      <Head>
        <title>CondoSmart</title>
        <meta name="description" content="Sistema de Gestão de Condomínio" />
      </Head>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
