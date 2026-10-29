import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, useWindowDimensions, View, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useEffect } from 'react';
import { useAuth } from '@/screens/auth/AuthContext';
import { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs';
import { StyleSheet } from 'react-native';

function WebSidebar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.sidebarContainer}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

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
            style={[styles.sidebarItem, isFocused && styles.sidebarItemActive]}
            activeOpacity={0.7}
          >
            {options.tabBarIcon && options.tabBarIcon({ color, size: 24, focused: isFocused })}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function SindicoLayout() {
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 768;
  const router = useRouter();
  const { usuario, loadingAuth } = useAuth();

  useEffect(() => {
    if (!loadingAuth) {
      if (!usuario) {
        router.replace('/auth/login');
      } else if (!usuario.condominioId) {
        router.replace('/auth/condominio');
      } else if (usuario.papel === 'morador') {
        router.replace('/morador/inicio');
      }
    }
  }, [usuario, loadingAuth]);

  if (loadingAuth) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F7F9FC' }}>
        <ActivityIndicator size="large" color="#227dc3" />
      </View>
    );
  }

  if (!usuario || !usuario.condominioId || usuario.papel === 'morador') {
    return null;
  }
  const LARGURA_SIDEBAR = 72
  return (
    <Tabs
      tabBar={isDesktop ? (props) => <WebSidebar {...props} /> : undefined}
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          paddingLeft: isDesktop? LARGURA_SIDEBAR : 0,
          backgroundColor: '#F7F9FC',
        },
      
        tabBarStyle:{
          height: 56,
          width: '100%',
        },
      }}
    >
      <Tabs.Screen name="inicio" options={{
        title: 'Inicio', tabBarIcon: ({ color, size }) => (
          <Ionicons name='home-outline' size={size} color={color} />
        )
      }} />
      <Tabs.Screen name="financeiro" options={{
        title: 'Financeiro', tabBarIcon: ({ color, size }) => (
          <Ionicons name='receipt-outline' size={size} color={color} />
        )
      }} />
      <Tabs.Screen name="unidades" options={{ 
        title: 'Unidades', tabBarIcon: ({ color, size }) => (
          <Ionicons name='grid-outline' size={size} color={color} />
        )
      }} />
      <Tabs.Screen name="reservas" options={{
        title: 'Reservas', tabBarIcon: ({ color, size }) => (
          <Ionicons name='calendar-number-outline' size={size} color={color} />
        )
      }} />
      <Tabs.Screen name="comunicacao" options={{
        title: 'Comunicação', tabBarIcon: ({ color, size }) => (
          <Ionicons name='chatbubbles-outline' size={size} color={color} />
        )
      }} />
      <Tabs.Screen name="portaria" options={{
        title: 'Portaria', tabBarIcon: ({ color, size }) => (
          <Ionicons name='lock-open-outline' size={size} color={color} />
        )
      }} />
      <Tabs.Screen name="menu" options={{
        title: 'Menu', tabBarIcon: ({ color, size }) => (
          <Ionicons name='menu-outline' size={size} color={color} />
        )
      }} />
    </Tabs>
  );
}
const styles = StyleSheet.create({
    sidebarContainer: {
      position: 'absolute',
      left: 12,                  // Espaçamento da borda esquerda da tela
      top: 12,                   // Espaçamento do topo
      bottom: 12,                // Espaçamento do rodapé
      width: 64,
      backgroundColor: '#FFFFFF',
      borderRadius: 25,          // Arredonda todas as bordas do card
      justifyContent: 'center',
      alignItems: 'center',
      gap: 12,
      zIndex: 100,
      
      // Sombras para dar efeito flutuante
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 4,
    },
    sidebarItem: {
      width: 48,
      height: 48,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sidebarItemActive: {
      backgroundColor: '#EBF3FA', // Destaque suave para o ícone ativo
    },
});