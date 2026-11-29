import React, { useCallback, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Modal,
    TextInput,
    Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '@/screens/auth/AuthContext';
import {
    portariaService,
    EncomendaPendenteItem,
    UnidadePortaria,
} from '@/services/portariaOperacaoService';
import { ModalRegistrarEncomenda } from '@/components/ModalRegistrarEncomenda';

export default function PortariaEncomendasScreen() {
    const insets = useSafeAreaInsets();
    const { usuario } = useAuth();
    const condominioId = usuario?.condominioId;

    const [encomendas, setEncomendas] = useState<EncomendaPendenteItem[]>([]);
    const [unidades, setUnidades] = useState<UnidadePortaria[]>([]);
    const [busca, setBusca] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Controle de visibilidade do modal de nova encomenda
    const [modalNovo, setModalNovo] = useState(false);

    // Modal confirmar retirada
    const [encomendaEntrega, setEncomendaEntrega] = useState<EncomendaPendenteItem | null>(null);
    const [retiradoPor, setRetiradoPor] = useState('');
    const [entregando, setEntregando] = useState(false);

    const carregarDados = useCallback(async () => {
        if (!condominioId) return;
        try {
            const [listaEncomendas, listaUnidades] = await Promise.all([
                portariaService.listarEncomendasPendentes(condominioId),
                portariaService.listarUnidades(condominioId),
            ]);
            setEncomendas(listaEncomendas);
            setUnidades(listaUnidades);
        } catch (error) {
            console.error('Erro ao carregar encomendas:', error);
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

    const handleConfirmarEntrega = async () => {
        if (!condominioId || !encomendaEntrega) return;
        setEntregando(true);
        try {
            await portariaService.registrarEntregaEncomenda(
                condominioId,
                encomendaEntrega.id,
                retiradoPor.trim() || undefined
            );
            setEncomendaEntrega(null);
            setRetiradoPor('');
            carregarDados();
        } catch (error) {
            console.error('Erro ao entregar encomenda:', error);
            Alert.alert('Erro', 'Não foi possível confirmar a entrega.');
        } finally {
            setEntregando(false);
        }
    };

    const encomendasFiltradas = encomendas.filter((e) => {
        const termo = busca.toLowerCase();
        return (
            e.descricao.toLowerCase().includes(termo) ||
            e.unidade_numero.toLowerCase().includes(termo) ||
            (e.bloco && e.bloco.toLowerCase().includes(termo)) ||
            (e.codigo_rastreio && e.codigo_rastreio.toLowerCase().includes(termo))
        );
    });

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
                        colors={['#0F766E']}
                    />
                }
            >
                <View style={styles.headerRow}>
                    <View>
                        <Text style={styles.titulo}>Encomendas</Text>
                        <Text style={styles.subtitulo}>
                            {encomendas.length} aguardando retirada
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.novoBtn}
                        onPress={() => setModalNovo(true)}
                    >
                        <Ionicons name="add" size={20} color="#FFF" />
                        <Text style={styles.novoBtnTexto}>Receber</Text>
                    </TouchableOpacity>
                </View>

                {/* Barra de Busca */}
                <View style={styles.buscaBox}>
                    <Ionicons name="search-outline" size={18} color="#94A3B8" />
                    <TextInput
                        style={styles.buscaInput}
                        placeholder="Buscar por unidade, bloco, item ou rastreio..."
                        value={busca}
                        onChangeText={setBusca}
                    />
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color="#0F766E" style={{ marginTop: 32 }} />
                ) : encomendasFiltradas.length === 0 ? (
                    <View style={styles.vazioBox}>
                        <Ionicons name="cube-outline" size={40} color="#94A3B8" />
                        <Text style={styles.vazioTexto}>
                            Nenhuma encomenda pendente encontrada.
                        </Text>
                    </View>
                ) : (
                    encomendasFiltradas.map((enc) => (
                        <View key={enc.id} style={styles.card}>
                            <View style={styles.cardTop}>
                                <View style={styles.iconBox}>
                                    <Ionicons name="cube" size={22} color="#D97706" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.cardTitulo}>{enc.descricao}</Text>
                                    <Text style={styles.cardUnidade}>
                                        Unid. {enc.unidade_numero}
                                        {enc.bloco ? ` (${enc.bloco})` : ''}
                                    </Text>
                                    {enc.codigo_rastreio ? (
                                        <Text style={styles.cardRastreio}>
                                            Rastreio: {enc.codigo_rastreio}
                                        </Text>
                                    ) : null}
                                </View>
                            </View>

                            <View style={styles.cardFooter}>
                                <Text style={styles.cardData}>
                                    Recebido: {enc.data_recebimento}
                                </Text>

                                <TouchableOpacity
                                    style={styles.entregarBtn}
                                    onPress={() => {
                                        setEncomendaEntrega(enc);
                                        setRetiradoPor('');
                                    }}
                                >
                                    <Ionicons
                                        name="checkmark-circle-outline"
                                        size={16}
                                        color="#0F766E"
                                    />
                                    <Text style={styles.entregarBtnTexto}>Dar Baixa</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Componente Modal de Nova Encomenda */}
            <ModalRegistrarEncomenda
                visivel={modalNovo}
                condominioId={condominioId}
                unidades={unidades}
                onFechar={() => setModalNovo(false)}
                onSucesso={() => {
                    setModalNovo(false);
                    carregarDados();
                }}
            />

            {/* Modal Confirmar Entrega */}
            <Modal
                visible={!!encomendaEntrega}
                animationType="fade"
                transparent
                onRequestClose={() => setEncomendaEntrega(null)}
            >
                <View style={styles.modalOverlayCenter}>
                    <View style={styles.modalDialog}>
                        <Text style={styles.modalTitulo}>Confirmar Retirada</Text>
                        <Text style={styles.dialogSub}>
                            {encomendaEntrega?.descricao} • Unid.{' '}
                            {encomendaEntrega?.unidade_numero}
                        </Text>

                        <Text style={styles.label}>Retirado por (nome do morador)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Opcional"
                            value={retiradoPor}
                            onChangeText={setRetiradoPor}
                        />

                        <View style={styles.dialogBtns}>
                            <TouchableOpacity
                                style={styles.cancelarBtn}
                                onPress={() => setEncomendaEntrega(null)}
                            >
                                <Text style={styles.cancelarBtnTexto}>Cancelar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.confirmarBtn, entregando && { opacity: 0.6 }]}
                                onPress={handleConfirmarEntrega}
                                disabled={entregando}
                            >
                                <Text style={styles.confirmarBtnTexto}>
                                    {entregando ? 'Confirmando...' : 'Confirmar Entrega'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F7F9FC' },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    titulo: { fontSize: 24, fontWeight: '700', color: '#1E242B' },
    subtitulo: { fontSize: 14, color: '#64748B', marginTop: 2 },
    novoBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0F766E',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        gap: 6,
    },
    novoBtnTexto: { color: '#FFF', fontWeight: '600', fontSize: 14 },
    buscaBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E5E9F0',
        borderRadius: 12,
        paddingHorizontal: 12,
        marginBottom: 16,
        gap: 8,
    },
    buscaInput: { flex: 1, paddingVertical: 10, fontSize: 14, color: '#1E242B' },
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
    cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#FEF3C7',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardTitulo: { fontSize: 16, fontWeight: '700', color: '#1E242B' },
    cardUnidade: { fontSize: 13, fontWeight: '600', color: '#227dc3', marginTop: 2 },
    cardRastreio: { fontSize: 12, color: '#64748B', marginTop: 2 },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    cardData: { fontSize: 12, color: '#64748B' },
    entregarBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#CCFBF1',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    entregarBtnTexto: { fontSize: 12, fontWeight: '700', color: '#0F766E' },
    modalTitulo: { fontSize: 18, fontWeight: '700', color: '#1E242B' },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 6,
        marginTop: 10,
    },
    input: {
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: '#1E242B',
    },
    modalOverlayCenter: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalDialog: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 20,
    },
    dialogSub: { fontSize: 14, color: '#64748B', marginTop: 4, marginBottom: 8 },
    dialogBtns: { flexDirection: 'row', gap: 10, marginTop: 18 },
    cancelarBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
    },
    cancelarBtnTexto: { fontWeight: '600', color: '#475569' },
    confirmarBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#0F766E',
        alignItems: 'center',
    },
    confirmarBtnTexto: { fontWeight: '700', color: '#FFFFFF' },
});