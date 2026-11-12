import { Redirect } from 'expo-router';
import { useAuth } from '@/screens/auth/AuthContext';
import { destinoContexto } from '@/utils/contextoAtivo';

export default function HomeScreen() {
    const { usuario } = useAuth();

    return <Redirect href={destinoContexto(usuario)} />;
}
