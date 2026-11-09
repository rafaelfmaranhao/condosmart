import '@/global.css';
import { SplashScreen, Stack } from 'expo-router';
import Head from 'expo-router/head';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/screens/auth/AuthContext';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { useEffect } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;
  const espacoLateral = isDesktop ? width * 0.14 : 0;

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
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              paddingHorizontal: espacoLateral,
              backgroundColor: '#F7F9FC',
            },
          }}
        >
          <Stack.Screen
            name="sindico"
            options={{
              contentStyle: {
                paddingHorizontal: 0,
              },
            }}
          />
          <Stack.Screen
            name="auth"
            options={{
              contentStyle: {
                paddingHorizontal: 0,
              },
            }}
          />
          <Stack.Screen
            name="morador"
            options={{
              contentStyle: {
                paddingHorizontal: 0,
              },
            }}
          />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
