import { ProtecaoContexto } from '@/components/ProtecaoContexto';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
    Platform,
    useWindowDimensions,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/screens/auth/AuthContext';

function WebSidebar({ state, descriptors, navigation }: any) {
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
            {state.routes.map((route: any, index: number) => {
                const { options } = descriptors[route.key];

                if ((options as any).href === null) return null;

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
                            {options.tabBarIcon &&
                                options.tabBarIcon({
                                    color,
                                    size: 24,
                                    focused: isFocused,
                                })}
                        </View>

                        {expandida && (
                            <Text
                                numberOfLines={1}
                                style={[
                                    styles.sidebarLabel,
                                    isFocused && styles.sidebarLabelAtivo,
                                ]}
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

export default function PortariaLayout() {
    const { width } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const isDesktop = Platform.OS === 'web' && width >= 768;
    const espacoLateral = isDesktop ? width * 0.14 : 0;
    const { usuario } = useAuth();

    return (
        <ProtecaoContexto papeis={['portaria', 'porteiro']}>
            <View key={usuario?.vinculoId} style={{ flex: 1 }}>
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
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="shield-checkmark-outline" size={size} color={color as string} />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="acessos"
                        options={{
                            title: 'Acessos',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="people-outline" size={size} color={color as string} />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="encomendas"
                        options={{
                            title: 'Encomendas',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="cube-outline" size={size} color={color as string} />
                            ),
                        }}
                    />

                    <Tabs.Screen
                        name="menu"
                        options={{
                            title: 'Menu',
                            tabBarIcon: ({ color, size }) => (
                                <Ionicons name="menu-outline" size={size} color={color as string} />
                            ),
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
        left: 0,
        top: 0,
        bottom: 0,
        backgroundColor: '#FFFFFF',
        borderRightWidth: 1,
        borderRightColor: '#E5E9F0',
        paddingTop: 24,
        paddingHorizontal: 10,
        zIndex: 50,
    },
    sidebarRecolhida: {
        width: 72,
    },
    sidebarExpandida: {
        width: 220,
    },
    sidebarItem: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 48,
        borderRadius: 12,
        marginBottom: 8,
        paddingHorizontal: 12,
    },
    sidebarItemExpandido: {
        justifyContent: 'flex-start',
    },
    sidebarItemActive: {
        backgroundColor: '#EBF4FC',
    },
    iconeBox: {
        width: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sidebarLabel: {
        marginLeft: 12,
        fontSize: 15,
        fontWeight: '500',
        color: '#5A606A',
    },
    sidebarLabelAtivo: {
        color: '#227dc3',
        fontWeight: '700',
    },
});