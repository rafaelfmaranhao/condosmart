import React, { useCallback, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    TextInput,
    Platform,
    useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '@/screens/auth/AuthContext';
import { BotaoTema } from '@/components/SeletorTema';
import { PaletaTema } from '@/constants/theme';
import { useEstilos, useTema } from '@/contexts/ThemeContext';
import {
    portariaService,
    EncomendaPendenteItem,
    UnidadePortaria,
} from '@/services/portariaOperacaoService';
import { ModalBase, useModalFormStyles } from '@/components/modals/ModalBase';
import { ModalRegistrarEncomenda } from '@/components/modals/ModalRegistrarEncomenda';

export default function PortariaEncomendasScreen() {
    const insets = useSafeAreaInsets();
    const { usuario } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const modalFormStyles = useModalFormStyles();
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === 'web' && width >= 768;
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
    const [erroEntrega, setErroEntrega] = useState('');

    const corTeal = ehEscuro ? '#14B8A6' : '#0F766E';
    const corTealFundo = ehEscuro ? '#134E4A' : '#CCFBF1';
    const corTealTexto = ehEscuro ? '#5EEAD4' : '#0F766E';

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
        setErroEntrega('');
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
        } catch (error: any) {
            console.error('Erro ao entregar encomenda:', error);
            setErroEntrega(error?.message || 'Não foi possível confirmar a entrega.');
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
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingTop: insets.top + 14,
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
                        colors={[corTeal]}
                        tintColor={corTeal}
                    />
                }
            >
                <View style={styles.header}>
                    <View style={styles.headerLinhaSuperior}>
                        <View style={{ flex: 1, minWidth: 0 }}>
                            <Text style={styles.preTitulo}>PORTARIA</Text>
                            <Text style={styles.titulo}>Encomendas</Text>
                        </View>
                        <View style={styles.headerAcoes}>
                            <TouchableOpacity
                                style={styles.novoBtn}
                                onPress={() => setModalNovo(true)}
                                activeOpacity={0.85}
                            >
                                <Ionicons name="add" size={18} color={cores.branco} />
                                <Text style={styles.novoBtnTexto}>Receber</Text>
                            </TouchableOpacity>
                            {!ehDesktop && <BotaoTema compacto />}
                        </View>
                    </View>
                    <Text style={styles.subtitulo}>
                        {encomendas.length} aguardando retirada
                    </Text>
                </View>

                {/* Barra de Busca */}
                <View style={styles.buscaBox}>
                    <Ionicons name="search-outline" size={18} color={cores.placeholder} />
                    <TextInput
                        style={styles.buscaInput}
                        placeholder="Buscar por unidade, bloco, item ou rastreio..."
                        placeholderTextColor={cores.placeholder}
                        value={busca}
                        onChangeText={setBusca}
                    />
                    {busca.length > 0 && (
                        <TouchableOpacity onPress={() => setBusca('')}>
                            <Ionicons name="close-circle" size={18} color={cores.placeholder} />
                        </TouchableOpacity>
                    )}
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color={corTeal} style={{ marginTop: 32 }} />
                ) : encomendasFiltradas.length === 0 ? (
                    <View style={styles.vazioBox}>
                        <Ionicons name="cube-outline" size={40} color={cores.textoSuave} />
                        <Text style={styles.vazioTexto}>
                            Nenhuma encomenda pendente encontrada.
                        </Text>
                    </View>
                ) : (
                    encomendasFiltradas.map((enc) => (
                        <View key={enc.id} style={[styles.card, styles.sombra]}>
                            <View style={styles.cardTop}>
                                <View style={styles.iconBox}>
                                    <Ionicons name="cube" size={22} color={cores.aviso} />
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
                                    activeOpacity={0.8}
                                    onPress={() => {
                                        setEncomendaEntrega(enc);
                                        setRetiradoPor('');
                                        setErroEntrega('');
                                    }}
                                >
                                    <Ionicons
                                        name="checkmark-circle-outline"
                                        size={16}
                                        color={corTealTexto}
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
            <ModalBase
                visivel={!!encomendaEntrega}
                onFechar={() => {
                    setEncomendaEntrega(null);
                    setErroEntrega('');
                }}
                titulo="Confirmar Retirada"
                subtitulo={
                    encomendaEntrega
                        ? `${encomendaEntrega.descricao} • Unid. ${encomendaEntrega.unidade_numero}`
                        : undefined
                }
                icone="checkmark-circle-outline"
                corDestaque={corTeal}
                corIconeFundo={corTealFundo}
                erro={erroEntrega}
                salvando={entregando}
                textoSalvar="Confirmar Entrega"
                onSalvar={handleConfirmarEntrega}
                maxWidth={420}
            >
                <Text style={modalFormStyles.label}>Retirado por (nome do morador)</Text>
                <TextInput
                    style={modalFormStyles.input}
                    placeholder="Opcional"
                    placeholderTextColor={cores.placeholder}
                    value={retiradoPor}
                    onChangeText={setRetiradoPor}
                />
            </ModalBase>
        </View>
    );
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    const corTeal = ehEscuro ? '#14B8A6' : '#0F766E';
    const corTealFundo = ehEscuro ? '#134E4A' : '#CCFBF1';
    const corTealTexto = ehEscuro ? '#5EEAD4' : '#0F766E';

    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
        },
        sombra: {
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: ehEscuro ? 0.25 : 0.05,
            shadowRadius: 3.5,
            ...Platform.select({
                android: { elevation: 2 },
            }),
        },
        header: {
            marginBottom: 14,
        },
        headerLinhaSuperior: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            marginBottom: 4,
        },
        headerAcoes: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        preTitulo: {
            fontFamily: 'Inter_700Bold',
            fontSize: 12,
            color: ehEscuro ? cores.primaria : cores.primariaEscura,
            textTransform: 'uppercase',
        },
        titulo: {
            fontFamily: 'Inter_700Bold',
            fontSize: 22,
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: 'Inter_400Regular',
            fontSize: 13,
            color: cores.textoSuave,
            marginTop: 2,
        },
        novoBtn: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: corTeal,
            paddingHorizontal: 14,
            paddingVertical: 9,
            borderRadius: 10,
            gap: 6,
        },
        novoBtnTexto: {
            fontFamily: 'Inter_600SemiBold',
            color: cores.branco,
            fontSize: 13.5,
        },
        buscaBox: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 12,
            paddingHorizontal: 12,
            marginBottom: 16,
            gap: 8,
        },
        buscaInput: {
            flex: 1,
            paddingVertical: 10,
            fontFamily: 'Inter_400Regular',
            fontSize: 14,
            color: cores.texto,
        },
        vazioBox: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 48,
            gap: 10,
        },
        vazioTexto: {
            fontFamily: 'Inter_400Regular',
            fontSize: 14,
            color: cores.textoSuave,
            textAlign: 'center',
        },
        card: {
            backgroundColor: cores.superficie,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: cores.borda,
            marginBottom: 12,
        },
        cardTop: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
        },
        iconBox: {
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: cores.avisoFundo,
            alignItems: 'center',
            justifyContent: 'center',
        },
        cardTitulo: {
            fontFamily: 'Inter_700Bold',
            fontSize: 16,
            color: cores.texto,
        },
        cardUnidade: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: 13,
            color: cores.primaria,
            marginTop: 2,
        },
        cardRastreio: {
            fontFamily: 'Inter_400Regular',
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },
        cardFooter: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 12,
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },
        cardData: {
            fontFamily: 'Inter_400Regular',
            fontSize: 12,
            color: cores.textoSuave,
        },
        entregarBtn: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            backgroundColor: corTealFundo,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
        },
        entregarBtnTexto: {
            fontFamily: 'Inter_700Bold',
            fontSize: 12,
            color: corTealTexto,
        },
    });
}
