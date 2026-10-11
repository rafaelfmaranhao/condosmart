import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, useWindowDimensions } from 'react-native';

export default function SindicoLayout() {
  const { width } = useWindowDimensions();
  // Espaço vazio nas laterais apenas no desktop (web); mobile não é afetado
  const espacoLateral = Platform.OS === 'web' && width >= 768 ? width * 0.1 : 0;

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
      <Tabs.Screen name="inicio" options={{ title: 'Inicio', tabBarIcon: ({color, size})=>(
        <Ionicons name='home-outline' size={size} color={color}/>
      )}} />
      <Tabs.Screen name="financeiro" options={{ title: 'Financeiro', tabBarIcon: ({color, size})=>(
        <Ionicons name='receipt-outline' size={size} color={color}/>
      ) }} />
      <Tabs.Screen name="reservas" options={{ title: 'Reservas', tabBarIcon: ({color, size})=>(
        <Ionicons name='calendar-number-outline' size={size} color={color}/>
      ) }} />
      <Tabs.Screen name="comunicacao" options={{ title: 'Comunicação', tabBarIcon: ({color, size})=>(
        <Ionicons name='chatbubbles-outline' size={size} color={color}/>
      ) }} />
      <Tabs.Screen name="portaria" options={{ title: 'Portaria', tabBarIcon: ({color, size})=>(
        <Ionicons name='lock-open-outline' size={size} color={color}/>
      ) }} />
      <Tabs.Screen name="unidades" options={{ title: 'Menu', tabBarIcon: ({color, size})=>(
        <Ionicons name='menu-outline' size={size} color={color}/>
      ) }} />
    </Tabs>
  );
}