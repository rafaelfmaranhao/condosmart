import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function SindicoLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          height: 80,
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