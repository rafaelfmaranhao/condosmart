import React, { useCallback, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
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
    AcessoItem,
    ROTULO_TIPO_ACESSO,
    UnidadePortaria,
} from '@/services/portariaOperacaoService';
import { AbasSegmentadas } from '@/components/AbasSegmentadas';
import { ModalRegistrarEntrada } from '@/components/modals/ModalRegistrarEntrada';

export default function PortariaAcessosScreen() {
    const insets = useSafeAreaInsets();
    const { usuario } = useAuth();
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === 'web' && width >= 768;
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

    const totalAtivos = acessos.filter((a) => !a.data_saida).length;
    const acessosFiltrados =
        filtro === 'ativos' ? acessos.filter((a) => !a.data_saida) : acessos;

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
                        colors={[cores.primaria]}
                        tintColor={cores.primaria}
                    />
                }
            >
                <View style={styles.header}>
                    <View style={styles.headerLinhaSuperior}>
                        <View style={{ flex: 1, minWidth: 0 }}>
                            <Text style={styles.preTitulo}>PORTARIA</Text>
                            <Text style={styles.titulo}>Controle de Acessos</Text>
                        </View>
                        <View style={styles.headerAcoes}>
                            <TouchableOpacity
                                style={styles.novoBtn}
                                onPress={() => setModalVisivel(true)}
                                activeOpacity={0.85}
                            >
                                <Ionicons name="add" size={18} color={cores.branco} />
                                <Text style={styles.novoBtnTexto}>Entrada</Text>
                            </TouchableOpacity>
                            {!ehDesktop && <BotaoTema compacto />}
                        </View>
                    </View>
                    <Text style={styles.subtitulo}>Entradas e saídas do condomínio</Text>
                </View>

                {/* Filtros */}
                <AbasSegmentadas
                    abas={[
                        {
                            id: 'ativos',
                            titulo: `No local (${totalAtivos})`,
                            icone: 'people-outline',
                        },
                        {
                            id: 'todos',
                            titulo: `Todos recentes (${acessos.length})`,
                            icone: 'time-outline',
                        },
                    ]}
                    ativa={filtro}
                    aoSelecionar={setFiltro}
                />

                {erroAcao ? (
                    <View style={styles.erroBanner}>
                        <Ionicons name="alert-circle-outline" size={16} color={cores.erro} />
                        <Text style={styles.erroBannerTexto}>{erroAcao}</Text>
                        <TouchableOpacity onPress={() => setErroAcao('')}>
                            <Ionicons name="close" size={16} color={cores.erro} />
                        </TouchableOpacity>
                    </View>
                ) : null}

                {loading ? (
                    <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 32 }} />
                ) : acessosFiltrados.length === 0 ? (
                    <View style={styles.vazioBox}>
                        <Ionicons name="people-outline" size={40} color={cores.textoSuave} />
                        <Text style={styles.vazioTexto}>
                            {filtro === 'ativos'
                                ? 'Nenhum visitante no condomínio no momento.'
                                : 'Nenhum registro de acesso encontrado.'}
                        </Text>
                    </View>
                ) : (
                    acessosFiltrados.map((item) => (
                        <View key={item.id} style={[styles.card, styles.sombra]}>
                            <View style={styles.cardTop}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.cardNome}>{item.nome_visitante}</Text>
                                    <Text style={styles.cardInfo}>
                                        {ROTULO_TIPO_ACESSO[item.tipo] ?? item.tipo} • Unid.{' '}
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
                                        activeOpacity={0.8}
                                    >
                                        <Ionicons name="log-out-outline" size={16} color={cores.erro} />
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

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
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
            marginBottom: 16,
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
            backgroundColor: cores.primaria,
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
            alignItems: 'flex-start',
            gap: 10,
        },
        cardNome: {
            fontFamily: 'Inter_700Bold',
            fontSize: 16,
            color: cores.texto,
        },
        cardInfo: {
            fontFamily: 'Inter_400Regular',
            fontSize: 13,
            color: cores.textoSecundario,
            marginTop: 2,
        },
        cardDoc: {
            fontFamily: 'Inter_400Regular',
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },
        cardObs: {
            fontFamily: 'Inter_400Regular',
            fontSize: 13,
            color: cores.textoSuave,
            marginTop: 8,
            fontStyle: 'italic',
        },
        badge: {
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 20,
        },
        badgeAtivo: {
            backgroundColor: cores.sucessoFundo,
        },
        badgeSaiu: {
            backgroundColor: cores.neutroBadgeFundo,
        },
        badgeTexto: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: 12,
        },
        badgeTextoAtivo: {
            color: cores.sucesso,
        },
        badgeTextoSaiu: {
            color: cores.neutroBadge,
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
        cardHorario: {
            fontFamily: 'Inter_400Regular',
            fontSize: 12,
            color: cores.textoSuave,
        },
        saidaBtn: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            backgroundColor: cores.erroFundoSuave,
            borderWidth: 1,
            borderColor: cores.erroBorda,
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 8,
        },
        saidaBtnTexto: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: 12,
            color: cores.erro,
        },
        erroBanner: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: cores.erroFundoSuave,
            borderWidth: 1,
            borderColor: cores.erroBorda,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
            marginBottom: 14,
        },
        erroBannerTexto: {
            flex: 1,
            fontFamily: 'Inter_500Medium',
            fontSize: 13,
            color: cores.erro,
        },
    });
}
