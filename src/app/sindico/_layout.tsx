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

export default function SindicoLayout() {
    const { width } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const isDesktop = Platform.OS === 'web' && width >= 768;
    const espacoLateral = isDesktop ? width * 0.15 : 0;
    const { usuario } = useAuth();

    return (
        <ProtecaoContexto papeis={["sindico", "administrador"]}>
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
                            tabBarIcon: ({ color, size }) => <Ionicons
                                name="home-outline"
                                size={size}
                                color={color}
                            />,
                        }}
                    />

                    <Tabs.Screen
                        name="financeiro"
                        options={{
                            title: 'Financeiro',
                            tabBarIcon: ({ color, size }) => <Ionicons
                                name="receipt-outline"
                                size={size}
                                color={color}
                            />,
                        }}
                    />

                    <Tabs.Screen
                        name="unidades"
                        options={{
                            title: 'Unidades',
                            tabBarIcon: ({ color, size }) => <Ionicons
                                name="grid-outline"
                                size={size}
                                color={color}
                            />,
                        }}
                    />

                    <Tabs.Screen
                        name="reservas"
                        options={{
                            title: 'Reservas',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons
                                    name="calendar-number-outline"
                                    size={size}
                                    color={color}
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
                                    name="chatbubbles-outline"
                                    size={size}
                                    color={color}
                                />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="portaria"
                        options={{
                            title: 'Portaria',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons
                                    name="lock-open-outline"
                                    size={size}
                                    color={color}
                                />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="menu"
                        options={{
                            title: 'Menu',
                            tabBarIcon: ({ color, size }) => <Ionicons
                                name="menu-outline"
                                size={size}
                                color={color}
                            />,
                        }}
                    />

                    <Tabs.Screen
                        name="relatorios"
                        options={{
                            href: null,
                        }}
                    />
                </Tabs>
            </View>
        </ProtecaoContexto>
    );
}
