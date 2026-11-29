import { EstadoSessao } from '@/components/ProtecaoContexto';
import '@/global.css';
import { SplashScreen, Stack } from 'expo-router';
import Head from 'expo-router/head';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/screens/auth/AuthContext';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, useFonts } from '@expo-google-fonts/inter';
import { useEffect } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
    const { width } = useWindowDimensions();
    const isDesktop = Platform.OS === 'web' && width >= 768;
    const espacoLateral = isDesktop ? width * 0.15 : 0;
    const [fontesCarregadas, erroFontes] = useFonts({
        Inter_400Regular,
        Inter_500Medium,
        Inter_600SemiBold,
        Inter_700Bold,
        Inter_800ExtraBold
    });

    useEffect(() => {
        if (fontesCarregadas || erroFontes) {
            SplashScreen.hideAsync();
        }
    }, [fontesCarregadas, erroFontes]);

    if (!fontesCarregadas && !erroFontes) {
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

            <AuthProvider>
                <EstadoSessao>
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
                            name="proprietario"
                            options={{ contentStyle: { paddingHorizontal: 0 } }}
                        />

                        <Stack.Screen
                            name="morador"
                            options={{
                                contentStyle: {
                                    paddingHorizontal: 0,
                                },
                            }}
                        />
                        <Stack.Screen
                            name="portaria"
                            options={{
                                contentStyle: {
                                    paddingHorizontal: 0,
                                },
                            }}
                        />
                    </Stack>
                </EstadoSessao>
            </AuthProvider>
        </SafeAreaProvider>
    );
}
