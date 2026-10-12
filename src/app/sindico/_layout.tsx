import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, useWindowDimensions, View, ActivityIndicator } from 'react-native';
import { useEffect } from 'react';
import { useAuth } from '@/screens/auth/AuthContext';

export default function SindicoLayout() {
  const { width } = useWindowDimensions();
  const espacoLateral = Platform.OS === 'web' && width >= 768 ? width * 0.11 : 0;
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

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          paddingHorizontal: espacoLateral,
          backgroundColor: '#F7F9FC',
        },
        tabBarStyle: {
          height: 80,
          paddingHorizontal: espacoLateral,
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