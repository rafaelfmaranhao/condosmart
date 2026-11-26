import { ProtecaoContexto } from '@/components/ProtecaoContexto';
import { BarraLateralPerfil } from '@/components/BarraLateralPerfil';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
    Platform,
    useWindowDimensions,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/screens/auth/AuthContext';

export default function MoradorLayout() {
    const { width } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const isDesktop = Platform.OS === 'web' && width >= 768;
    const espacoLateral = Platform.OS === 'web' && width >= 768 ? width * 0.14 : 0;
    const { usuario } = useAuth();

    return (
        <ProtecaoContexto papeis={["morador"]}>
            <View
                key={usuario?.vinculoId}
                style={{ flex: 1 }}
            >
                <Tabs
                    tabBar={isDesktop ? (props) => <BarraLateralPerfil {...props} /> : undefined}
                    screenOptions={{
                        headerShown: false,

                        sceneStyle: {
                            paddingHorizontal: espacoLateral,
                            backgroundColor: '#F7F9FC',
                        },

                        tabBarStyle: {
                            height: 56 + insets.bottom,
                            paddingBottom: insets.bottom > 0 ? insets.bottom : 6,
                            paddingTop: 6,
                            width: '100%',
                        },
                    }}
                >
                    <Tabs.Screen
                        name="inicio"
                        options={{
                            title: 'Início',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons
                                    name="home-outline"
                                    size={size}
                                    color={color as string}
                                />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="encomendas"
                        options={{
                            title: 'Encomendas',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons
                                    name="cube-outline"
                                    size={size}
                                    color={color as string}
                                />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="comunicacao"
                        options={{
                            title: 'Comunicação',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons
                                    name="megaphone-outline"
                                    size={size}
                                    color={color as string}
                                />
                            ),
                        }}
                    />
                    
                    <Tabs.Screen
                        name="financeiro"
                        options={{
                            title: 'Finanças',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons
                                    name="cash-outline"
                                    size={size}
                                    color={color as string}
                                />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="menu"
                        options={{
                            title: 'Menu',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons
                                    name="menu-outline"
                                    size={size}
                                    color={color as string}
                                />
                            ),
                        }}
                    />
                </Tabs>
            </View>
        </ProtecaoContexto>
    );
}