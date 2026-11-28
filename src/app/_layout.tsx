import { EstadoSessao } from '@/components/ProtecaoContexto';
import '@/global.css';
import { SplashScreen, Stack } from 'expo-router';
import Head from 'expo-router/head';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/screens/auth/AuthContext';
import { ThemeProvider, useTema } from '@/contexts/ThemeContext';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, useFonts } from '@expo-google-fonts/inter';
import { useEffect } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

SplashScreen.preventAutoHideAsync();

function AppNavigator() {
    const { width } = useWindowDimensions();
    const { cores } = useTema();
    const isDesktop = Platform.OS === 'web' && width >= 768;
    const espacoLateral = isDesktop ? width * 0.15 : 0;

    return (
        <AuthProvider>
            <EstadoSessao>
                <Stack
                    screenOptions={{
                        headerShown: false,

                        contentStyle: {
                            paddingHorizontal: espacoLateral,
                            backgroundColor: cores.fundo,
                        },
                    }}
                >
                    <Stack.Screen
                        name="sindico"
                        options={{
                            contentStyle: {
                                paddingHorizontal: 0,
                                backgroundColor: cores.fundo,
                            },
                        }}
                    />

                    <Stack.Screen
                        name="auth"
                        options={{
                            contentStyle: {
                                paddingHorizontal: 0,
                                backgroundColor: cores.fundo,
                            },
                        }}
                    />

                    <Stack.Screen
                        name="proprietario"
                        options={{
                            contentStyle: {
                                paddingHorizontal: 0,
                                backgroundColor: cores.fundo,
                            },
                        }}
                    />

                    <Stack.Screen
                        name="morador"
                        options={{
                            contentStyle: {
                                paddingHorizontal: 0,
                                backgroundColor: cores.fundo,
                            },
                        }}
                    />
                </Stack>
            </EstadoSessao>
        </AuthProvider>
    );
}

export default function TabLayout() {
    const [fontesCarregadas] = useFonts({
        Inter_400Regular,
        Inter_500Medium,
        Inter_600SemiBold,
        Inter_700Bold,
        Inter_800ExtraBold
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

                <meta
                    name="description"
                    content="Sistema de Gestão de Condomínio"
                />
            </Head>

            <ThemeProvider>
                <AppNavigator />
            </ThemeProvider>
        </SafeAreaProvider>
    );
}
