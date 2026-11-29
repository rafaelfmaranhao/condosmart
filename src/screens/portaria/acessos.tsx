import React, { useCallback, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '@/screens/auth/AuthContext';
import {
    portariaService,
    AcessoItem,
    UnidadePortaria,
} from '@/services/portariaOperacaoService';
import { ModalRegistrarEntrada } from '@/components/modals/ModalRegistrarEntrada';

export default function PortariaAcessosScreen() {
    const insets = useSafeAreaInsets();
    const { usuario } = useAuth();
    const condominioId = usuario?.condominioId;

    const [acessos, setAcessos] = useState<AcessoItem[]>([]);
    const [unidades, setUnidades] = useState<UnidadePortaria[]>([]);
    const [filtro, setFiltro] = useState<'ativos' | 'todos'>('ativos');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisivel, setModalVisivel] = useState(false);
    const [erroAcao, setErroAcao] = useState('');

    const carregarDados = useCallback(async () => {
        if (!condominioId) return;
        try {
            const [listaAcessos, listaUnidades] = await Promise.all([
                portariaService.listarAcessosRecentes(condominioId),
                portariaService.listarUnidades(condominioId),
            ]);
            setAcessos(listaAcessos);
            setUnidades(listaUnidades);
        } catch (error) {
            console.error('Erro ao carregar acessos:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [condominioId]);

    useFocusEffect(
        useCallback(() => {
            carregarDados();
        }, [carregarDados])
    );

    const handleRegistrarSaida = async (item: AcessoItem) => {
        if (!condominioId) return;
        setErroAcao('');
        try {
            await portariaService.registrarSaida(condominioId, item.id);
            carregarDados();
        } catch (error: any) {
            console.error('Erro ao registrar saída:', error);
            setErroAcao(error?.message || 'Não foi possível registrar a saída.');
        }
    };

    const acessosFiltrados =
        filtro === 'ativos' ? acessos.filter((a) => !a.data_saida) : acessos;

    const rotuloTipo: Record<string, string> = {
        visitante: 'Visitante',
        prestador: 'Prestador',
        outro: 'Outro',
    };

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={{
                    paddingTop: insets.top + 16,
                    paddingBottom: 32,
                    paddingHorizontal: 16,
                }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => {
                            setRefreshing(true);
                            carregarDados();
                        }}
                        colors={['#227dc3']}
                    />
                }
            >
                <View style={styles.headerRow}>
                    <View>
                        <Text style={styles.titulo}>Controle de Acessos</Text>
                        <Text style={styles.subtitulo}>Entradas e saídas do condomínio</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.novoBtn}
                        onPress={() => setModalVisivel(true)}
                    >
                        <Ionicons name="add" size={20} color="#FFF" />
                        <Text style={styles.novoBtnTexto}>Entrada</Text>
                    </TouchableOpacity>
                </View>

                {/* Filtros */}
                <View style={styles.filtrosRow}>
                    <TouchableOpacity
                        style={[
                            styles.filtroChip,
                            filtro === 'ativos' && styles.filtroChipAtivo,
                        ]}
                        onPress={() => setFiltro('ativos')}
                    >
                        <Text
                            style={[
                                styles.filtroTexto,
                                filtro === 'ativos' && styles.filtroTextoAtivo,
                            ]}
                        >
                            No local ({acessos.filter((a) => !a.data_saida).length})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.filtroChip,
                            filtro === 'todos' && styles.filtroChipAtivo,
                        ]}
                        onPress={() => setFiltro('todos')}
                    >
                        <Text
                            style={[
                                styles.filtroTexto,
                                filtro === 'todos' && styles.filtroTextoAtivo,
                            ]}
                        >
                            Todos recentes ({acessos.length})
                        </Text>
                    </TouchableOpacity>
                </View>

                {erroAcao ? (
                    <View style={styles.erroBanner}>
                        <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
                        <Text style={styles.erroBannerTexto}>{erroAcao}</Text>
                        <TouchableOpacity onPress={() => setErroAcao('')}>
                            <Ionicons name="close" size={16} color="#DC2626" />
                        </TouchableOpacity>
                    </View>
                ) : null}

                {loading ? (
                    <ActivityIndicator size="large" color="#227dc3" style={{ marginTop: 32 }} />
                ) : acessosFiltrados.length === 0 ? (
                    <View style={styles.vazioBox}>
                        <Ionicons name="people-outline" size={40} color="#94A3B8" />
                        <Text style={styles.vazioTexto}>
                            {filtro === 'ativos'
                                ? 'Nenhum visitante no condomínio no momento.'
                                : 'Nenhum registro de acesso encontrado.'}
                        </Text>
                    </View>
                ) : (
                    acessosFiltrados.map((item) => (
                        <View key={item.id} style={styles.card}>
                            <View style={styles.cardTop}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.cardNome}>{item.nome_visitante}</Text>
                                    <Text style={styles.cardInfo}>
                                        {rotuloTipo[item.tipo] ?? item.tipo} • Unid.{' '}
                                        {item.unidade_numero}
                                        {item.bloco ? ` (${item.bloco})` : ''}
                                    </Text>
                                    {item.documento ? (
                                        <Text style={styles.cardDoc}>Doc: {item.documento}</Text>
                                    ) : null}
                                </View>

                                <View
                                    style={[
                                        styles.badge,
                                        item.data_saida ? styles.badgeSaiu : styles.badgeAtivo,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.badgeTexto,
                                            item.data_saida
                                                ? styles.badgeTextoSaiu
                                                : styles.badgeTextoAtivo,
                                        ]}
                                    >
                                        {item.data_saida ? 'Finalizado' : 'No local'}
                                    </Text>
                                </View>
                            </View>

                            {item.observacao ? (
                                <Text style={styles.cardObs}>Obs: {item.observacao}</Text>
                            ) : null}

                            <View style={styles.cardFooter}>
                                <Text style={styles.cardHorario}>
                                    Entrada: {item.data_entrada}
                                    {item.data_saida ? `  •  Saída: ${item.data_saida}` : ''}
                                </Text>

                                {!item.data_saida && (
                                    <TouchableOpacity
                                        style={styles.saidaBtn}
                                        onPress={() => handleRegistrarSaida(item)}
                                    >
                                        <Ionicons name="log-out-outline" size={16} color="#DC2626" />
                                        <Text style={styles.saidaBtnTexto}>Registrar Saída</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            <ModalRegistrarEntrada
                visivel={modalVisivel}
                condominioId={condominioId}
                unidades={unidades}
                onFechar={() => setModalVisivel(false)}
                onSucesso={() => {
                    setModalVisivel(false);
                    carregarDados();
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F7F9FC' },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    titulo: { fontSize: 24, fontWeight: '700', color: '#1E242B' },
    subtitulo: { fontSize: 14, color: '#64748B', marginTop: 2 },
    novoBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#227dc3',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        gap: 6,
    },
    novoBtnTexto: { color: '#FFF', fontWeight: '600', fontSize: 14 },
    filtrosRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    filtroChip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E5E9F0',
    },
    filtroChipAtivo: { backgroundColor: '#227dc3', borderColor: '#227dc3' },
    filtroTexto: { fontSize: 13, fontWeight: '600', color: '#64748B' },
    filtroTextoAtivo: { color: '#FFFFFF' },
    vazioBox: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 48,
        gap: 10,
    },
    vazioTexto: { fontSize: 14, color: '#94A3B8', textAlign: 'center' },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E5E9F0',
        marginBottom: 12,
    },
    cardTop: { flexDirection: 'row', alignItems: 'flex-start' },
    cardNome: { fontSize: 16, fontWeight: '700', color: '#1E242B' },
    cardInfo: { fontSize: 13, color: '#475569', marginTop: 2 },
    cardDoc: { fontSize: 12, color: '#64748B', marginTop: 2 },
    cardObs: { fontSize: 13, color: '#64748B', marginTop: 8, fontStyle: 'italic' },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    badgeAtivo: { backgroundColor: '#DCFCE7' },
    badgeSaiu: { backgroundColor: '#F1F5F9' },
    badgeTexto: { fontSize: 12, fontWeight: '600' },
    badgeTextoAtivo: { color: '#15803D' },
    badgeTextoSaiu: { color: '#64748B' },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    cardHorario: { fontSize: 12, color: '#64748B' },
    saidaBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#FEF2F2',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    saidaBtnTexto: { fontSize: 12, fontWeight: '600', color: '#DC2626' },
    erroBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 14,
    },
    erroBannerTexto: {
        flex: 1,
        fontSize: 13,
        fontWeight: '500',
        color: '#DC2626',
    },
});