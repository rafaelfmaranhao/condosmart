import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/screens/auth/AuthContext';
import { nomePapel } from '@/utils/contextoAtivo';

export default function PortariaMenuScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario, logout } = useAuth();

    const possuiMultiplosVinculos = (usuario?.vinculos?.length ?? 0) > 1;

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={{
                paddingTop: insets.top + 16,
                paddingBottom: 32,
                paddingHorizontal: 16,
            }}
        >
            <Text style={styles.titulo}>Menu</Text>

            {/* Cartão do Perfil */}
            <View style={styles.perfilCard}>
                <View style={styles.avatar}>
                    <Ionicons name="shield-checkmark" size={28} color="#227dc3" />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.nome}>{usuario?.nome || 'Porteiro'}</Text>
                    {usuario?.email ? (
                        <Text style={styles.email}>{usuario.email}</Text>
                    ) : null}
                    <View style={styles.badge}>
                        <Text style={styles.badgeTexto}>
                            {nomePapel(usuario?.papel || 'porteiro')}
                            {usuario?.condominioNome ? ` • ${usuario.condominioNome}` : ''}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Atalhos Rápidos */}
            <View style={styles.grupoCard}>
                <TouchableOpacity
                    style={styles.opcaoRow}
                    onPress={() => router.push('/portaria/acessos')}
                >
                    <View style={[styles.opcaoIcon, { backgroundColor: '#EBF4FC' }]}>
                        <Ionicons name="people-outline" size={20} color="#227dc3" />
                    </View>
                    <Text style={styles.opcaoTexto}>Controle de Acessos</Text>
                    <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.opcaoRow, styles.opcaoBorda]}
                    onPress={() => router.push('/portaria/encomendas')}
                >
                    <View style={[styles.opcaoIcon, { backgroundColor: '#FEF3C7' }]}>
                        <Ionicons name="cube-outline" size={20} color="#D97706" />
                    </View>
                    <Text style={styles.opcaoTexto}>Encomendas Pendentes</Text>
                    <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                </TouchableOpacity>

                {possuiMultiplosVinculos && (
                    <TouchableOpacity
                        style={[styles.opcaoRow, styles.opcaoBorda]}
                        onPress={() => router.push('/auth/selecionar-contexto')}
                    >
                        <View style={[styles.opcaoIcon, { backgroundColor: '#F3E8FF' }]}>
                            <Ionicons name="swap-horizontal-outline" size={20} color="#7E22CE" />
                        </View>
                        <Text style={styles.opcaoTexto}>Trocar Perfil / Condomínio</Text>
                        <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                    </TouchableOpacity>
                )}
            </View>

            {/* Sair */}
            <TouchableOpacity style={styles.sairBtn} onPress={logout}>
                <Ionicons name="log-out-outline" size={20} color="#DC2626" />
                <Text style={styles.sairTexto}>Sair da conta</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F7F9FC' },
    titulo: { fontSize: 24, fontWeight: '700', color: '#1E242B', marginBottom: 16 },
    perfilCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E5E9F0',
        marginBottom: 16,
        gap: 14,
    },
    avatar: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: '#EBF4FC',
        alignItems: 'center',
        justifyContent: 'center',
    },
    nome: { fontSize: 17, fontWeight: '700', color: '#1E242B' },
    email: { fontSize: 13, color: '#64748B', marginTop: 2 },
    badge: {
        alignSelf: 'flex-start',
        backgroundColor: '#EBF4FC',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 6,
    },
    badgeTexto: { fontSize: 12, fontWeight: '600', color: '#227dc3' },
    grupoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E5E9F0',
        marginBottom: 20,
        overflow: 'hidden',
    },
    opcaoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        gap: 12,
    },
    opcaoBorda: {
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    opcaoIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    opcaoTexto: { flex: 1, fontSize: 15, fontWeight: '600', color: '#1E242B' },
    sairBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        paddingVertical: 14,
        borderRadius: 14,
        gap: 8,
    },
    sairTexto: { fontSize: 15, fontWeight: '700', color: '#DC2626' },
});