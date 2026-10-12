import { Slot, useRouter } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useEffect } from 'react';
import { useAuth } from '@/screens/auth/AuthContext';

export default function MoradorLayout() {
  const router = useRouter();
  const { usuario, loadingAuth } = useAuth();

  useEffect(() => {
    if (!loadingAuth) {
      if (!usuario) {
        router.replace('/auth/login');
      } else if (!usuario.condominioId) {
        router.replace('/auth/condominio');
      } else if (usuario.papel !== 'morador') {
        router.replace('/sindico/inicio');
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

  if (!usuario || !usuario.condominioId || usuario.papel !== 'morador') {
    return null;
  }

  return <Slot />;
}
