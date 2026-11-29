import { Tabs } from "expo-router";
import { View, Platform, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BarraLateralPerfil } from "@/components/BarraLateralPerfil";
import { useAuth } from "@/screens/auth/AuthContext";
import { ProtecaoContexto } from "@/components/ProtecaoContexto";
import { useTema } from "@/contexts/ThemeContext";

export default function ProprietarioLayout() {
    const { usuario } = useAuth();
    const { width } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const { cores } = useTema();

    const desktop = Platform.OS === "web" && width >= 768;

    return (
        <ProtecaoContexto papeis={["proprietario"]}>
            <View
                key={usuario?.vinculoId}
                style={{
                    flex: 1,
                    backgroundColor: cores.fundo,
                }}
            >
                <Tabs
                    tabBar={desktop ? (props) => <BarraLateralPerfil {...props} /> : undefined}
                    screenOptions={{
                        headerShown: false,
                        sceneStyle: {
                            backgroundColor: cores.fundo,
                            paddingHorizontal: desktop ? width * 0.15 : 0,
                        },
                        tabBarActiveTintColor: cores.primaria,
                        tabBarInactiveTintColor: cores.textoSuave,
                        tabBarLabelStyle: { fontFamily: "Inter_500Medium", fontSize: 10 },
                        tabBarStyle: {
                            height: 58 + insets.bottom,
                            paddingBottom: Math.max(insets.bottom, 6),
                            paddingTop: 6,
                            backgroundColor: cores.tabBarFundo,
                            borderTopColor: cores.tabBarBorda,
                        },
                    }}
                >
                    <Tabs.Screen
                        name="inicio"
                        options={{
                            title: "Início",
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="home-outline" color={color} size={size} />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="unidades"
                        options={{
                            title: "Unidades",
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="key-outline" color={color} size={size} />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="financeiro"
                        options={{
                            title: "Financeiro",
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="receipt-outline" color={color} size={size} />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="comunicacao"
                        options={{
                            title: "Comunicação",
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="megaphone-outline" color={color} size={size} />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="menu"
                        options={{
                            title: "Menu",
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="menu-outline" color={color} size={size} />
                            ),
                        }}
                    />
                </Tabs>
            </View>
        </ProtecaoContexto>
    );
}
