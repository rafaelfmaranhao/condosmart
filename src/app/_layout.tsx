import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';
import { AuthProvider } from '@/screens/auth/AuthContext';


export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <AuthProvider>
      <Stack />
    </AuthProvider>
  );
}
