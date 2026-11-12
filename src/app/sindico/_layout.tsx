import { ProtecaoContexto } from '@/components/ProtecaoContexto';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
    Platform,
    useWindowDimensions,
    View,
    Text,
    ActivityIndicator,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/screens/auth/AuthContext';
import { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs';

function WebSidebar({ state, descriptors, navigation }: BottomTabBarProps) {
    const [expandida, setExpandida] = useState(false);

    return (
        <View
            onPointerEnter={() => setExpandida(true)}
            onPointerLeave={() => setExpandida(false)}
            style={[
                styles.sidebarContainer,
                expandida ? styles.sidebarExpandida : styles.sidebarRecolhida,
            ]}
        >
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];

                if ((options as any).href === null || !options.tabBarIcon) return null;

                const isFocused = state.index === index;
                const label =
                    typeof options.tabBarLabel === 'string'
                        ? options.tabBarLabel
                        : options.title !== undefined
                            ? options.title
                            : route.name;

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name);
                    }
                };

                const color = isFocused ? '#227dc3' : '#8D8B84';

                return (
                    <TouchableOpacity
                        key={route.key}
                        onPress={onPress}
                        style={[
                            styles.sidebarItem,
                            expandida && styles.sidebarItemExpandido,
                            isFocused && styles.sidebarItemActive,
                        ]}
                        activeOpacity={0.7}
                    >
                        <View style={styles.iconeBox}>
                            {options.tabBarIcon && options.tabBarIcon({
                                color,
                                size: 24,
                                focused: isFocused
                            })}
                        </View>

                        {expandida && (
                            <Text
                                numberOfLines={1}
                                style={[styles.sidebarLabel, isFocused && styles.sidebarLabelAtivo]}
                            >
                                {label}
                            </Text>
                        )}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

export default function SindicoLayout() {
    const { width } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const isDesktop = Platform.OS === 'web' && width >= 768;
    const espacoLateral = Platform.OS === 'web' && width >= 768 ? width * 0.15 : 0;
    const router = useRouter();
    const { usuario, loadingAuth } = useAuth();

    return (
        <ProtecaoContexto papeis={["sindico", "administrador"]}>
            <View
                key={usuario?.vinculoId}
                style={{ flex: 1 }}
            >
                <Tabs
                    tabBar={isDesktop ? (props) => <WebSidebar {...props} /> : undefined}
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

const styles = StyleSheet.create({
    sidebarContainer: {
        position: 'absolute',
        left: 12,
        top: 12,
        bottom: 12,
        backgroundColor: '#FFFFFF',
        borderRadius: 25,
        justifyContent: 'center',
        paddingHorizontal: 8,
        gap: 12,
        zIndex: 100,
        overflow: 'hidden',
        shadowColor: '#000',

        shadowOffset: {
            width: 0,
            height: 4
        },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
        ...(Platform.OS === 'web'
            ? ({
                transitionProperty: 'width',
                transitionDuration: '200ms',
                transitionTimingFunction: 'ease-in-out',
            } as any)
            : {}),
    },

    sidebarRecolhida: {
        width: 64,
        alignItems: 'center',
    },

    sidebarExpandida: {
        width: 204,
        alignItems: 'stretch',
    },

    sidebarItem: {
        height: 48,
        width: 48,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
    },

    sidebarItemExpandido: {
        width: '100%',
        paddingRight: 14,
    },

    sidebarItemActive: {
        backgroundColor: '#EBF3FA',
    },

    iconeBox: {
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
    },

    sidebarLabel: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 14,
        color: '#8D8B84',
        marginLeft: 4,
    },

    sidebarLabelAtivo: {
        color: '#227dc3',
        fontWeight: '700',
    },
});
