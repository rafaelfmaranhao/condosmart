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
import { useFocusEffect, useRouter } from 'expo-router';
import { useAuth } from '@/screens/auth/AuthContext';
import { AvisosCard } from '@/components/CardAvisos';
import { BotaoTema } from '@/components/SeletorTema';
import { PaletaTema } from '@/constants/theme';
import { useEstilos, useTema } from '@/contexts/ThemeContext';
import { Aviso, listarAviso } from '@/services/avisoService';
import {
    portariaService,
    AcessoItem,
    EncomendaPendenteItem,
    UnidadePortaria,
} from '@/services/portariaOperacaoService';
import { ModalDetalhesAviso } from '@/components/modals/ModalDetalhesAviso';
import { ModalRegistrarEntrada } from '@/components/modals/ModalRegistrarEntrada';
import { ModalRegistrarEncomenda } from '@/components/modals/ModalRegistrarEncomenda';

export default function PortariaInicioScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === 'web' && width >= 768;
    const condominioId = usuario?.condominioId;

    const [acessos, setAcessos] = useState<AcessoItem[]>([]);
    const [encomendas, setEncomendas] = useState<EncomendaPendenteItem[]>([]);
    const [unidades, setUnidades] = useState<UnidadePortaria[]>([]);
    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const [avisoSelecionado, setAvisoSelecionado] = useState<Aviso | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalEntradaVisivel, setModalEntradaVisivel] = useState(false);
    const [modalEncomendaVisivel, setModalEncomendaVisivel] = useState(false);

    const corTeal = ehEscuro ? '#14B8A6' : '#0F766E';

    const carregarDados = useCallback(async () => {
        if (!condominioId) return;
        try {
            const [listaAcessos, listaEncomendas, listaUnidades, listaAvisos] = await Promise.all([
                portariaService.listarAcessosRecentes(condominioId),
                portariaService.listarEncomendasPendentes(condominioId),
                portariaService.listarUnidades(condominioId),
                listarAviso(condominioId).catch(() => [] as Aviso[]),
            ]);
            setAcessos(listaAcessos);
            setEncomendas(listaEncomendas);
            setUnidades(listaUnidades);
            setAvisos(listaAvisos || []);
        } catch (error) {
            console.error('Erro ao carregar painel da portaria:', error);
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

    const noCondominioAgora = acessos.filter((a) => !a.data_saida).length;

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
                            <Text style={styles.preTitulo}>PORTARIA AGORA</Text>
                            <Text style={styles.titulo}>Controle de Portaria</Text>
                        </View>
                        {!ehDesktop && <BotaoTema compacto />}
                    </View>
                    <Text style={styles.subtitulo}>
                        Olá, {usuario?.nome?.split(' ')[0] || 'Porteiro'} • Operação do turno
                    </Text>
                </View>

                {/* Cards de Resumo */}
                <View style={styles.kpiRow}>
                    <TouchableOpacity
                        style={[styles.kpiCard, styles.sombra]}
                        onPress={() => router.push('/portaria/acessos')}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.kpiIconBox, { backgroundColor: cores.primariaFundo }]}>
                            <Ionicons name="people" size={22} color={cores.primaria} />
                        </View>
                        <Text style={styles.kpiValor}>{noCondominioAgora}</Text>
                        <Text style={styles.kpiLabel}>No condomínio agora</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.kpiCard, styles.sombra]}
                        onPress={() => router.push('/portaria/encomendas')}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.kpiIconBox, { backgroundColor: cores.avisoFundo }]}>
                            <Ionicons name="cube" size={22} color={cores.aviso} />
                        </View>
                        <Text style={styles.kpiValor}>{encomendas.length}</Text>
                        <Text style={styles.kpiLabel}>Encomendas pendentes</Text>
                    </TouchableOpacity>
                </View>

                {/* Ações Rápidas */}
                <Text style={styles.secaoTitulo}>Ações Rápidas</Text>
                <View style={styles.acoesRow}>
                    <TouchableOpacity
                        style={[styles.acaoBtn, { backgroundColor: cores.primaria }]}
                        onPress={() => setModalEntradaVisivel(true)}
                        activeOpacity={0.85}
                    >
                        <Ionicons name="person-add-outline" size={20} color={cores.branco} />
                        <Text style={styles.acaoBtnTexto}>Registrar Entrada</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.acaoBtn, { backgroundColor: corTeal }]}
                        onPress={() => setModalEncomendaVisivel(true)}
                        activeOpacity={0.85}
                    >
                        <Ionicons name="add-circle-outline" size={20} color={cores.branco} />
                        <Text style={styles.acaoBtnTexto}>Nova Encomenda</Text>
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 32 }} />
                ) : (
                    <>
                        {/* Últimos Acessos */}
                        <View style={[styles.blocoCard, styles.sombra]}>
                            <View style={styles.blocoHeader}>
                                <Text style={styles.blocoTitulo}>Últimos Acessos</Text>
                                <TouchableOpacity onPress={() => router.push('/portaria/acessos')}>
                                    <Text style={styles.verTodos}>Ver todos</Text>
                                </TouchableOpacity>
                            </View>

                            {acessos.slice(0, 4).length === 0 ? (
                                <Text style={styles.vazioTexto}>Nenhum acesso registrado hoje.</Text>
                            ) : (
                                acessos.slice(0, 4).map((item) => (
                                    <View key={item.id} style={styles.itemRow}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.itemTitulo}>{item.nome_visitante}</Text>
                                            <Text style={styles.itemSub}>
                                                Unid. {item.unidade_numero}
                                                {item.bloco ? ` (${item.bloco})` : ''} • Entrada {item.data_entrada}
                                            </Text>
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
                                                {item.data_saida ? `Saiu ${item.data_saida}` : 'No local'}
                                            </Text>
                                        </View>
                                    </View>
                                ))
                            )}
                        </View>

                        {/* Encomendas Aguardando Retirada */}
                        <View style={[styles.blocoCard, styles.sombra]}>
                            <View style={styles.blocoHeader}>
                                <Text style={styles.blocoTitulo}>Encomendas na Portaria</Text>
                                <TouchableOpacity onPress={() => router.push('/portaria/encomendas')}>
                                    <Text style={styles.verTodos}>Gerenciar</Text>
                                </TouchableOpacity>
                            </View>

                            {encomendas.slice(0, 4).length === 0 ? (
                                <Text style={styles.vazioTexto}>Nenhuma encomenda pendente.</Text>
                            ) : (
                                encomendas.slice(0, 4).map((enc) => (
                                    <View key={enc.id} style={styles.itemRow}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.itemTitulo}>{enc.descricao}</Text>
                                            <Text style={styles.itemSub}>
                                                Unid. {enc.unidade_numero}
                                                {enc.bloco ? ` (${enc.bloco})` : ''} • Recebido {enc.data_recebimento}
                                            </Text>
                                        </View>
                                        <View style={[styles.badge, styles.badgeAviso]}>
                                            <Text style={[styles.badgeTexto, styles.badgeTextoAviso]}>
                                                Aguardando
                                            </Text>
                                        </View>
                                    </View>
                                ))
                            )}
                        </View>
                        {avisos.length > 0 && (
                            <AvisosCard
                                avisos={avisos.slice(0, 4)}
                                onSelecionarAviso={(aviso) => setAvisoSelecionado(aviso)}
                            />
                        )}
                    </>
                )}
            </ScrollView>

            <ModalDetalhesAviso
                visivel={!!avisoSelecionado}
                aviso={avisoSelecionado}
                onFechar={() => setAvisoSelecionado(null)}
            />

            <ModalRegistrarEntrada
                visivel={modalEntradaVisivel}
                condominioId={condominioId}
                unidades={unidades}
                onFechar={() => setModalEntradaVisivel(false)}
                onSucesso={() => {
                    setModalEntradaVisivel(false);
                    carregarDados();
                }}
            />

            <ModalRegistrarEncomenda
                visivel={modalEncomendaVisivel}
                condominioId={condominioId}
                unidades={unidades}
                onFechar={() => setModalEncomendaVisivel(false)}
                onSucesso={() => {
                    setModalEncomendaVisivel(false);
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
            marginBottom: 18,
        },
        headerLinhaSuperior: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            marginBottom: 4,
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
        kpiRow: {
            flexDirection: 'row',
            gap: 12,
            marginBottom: 20,
        },
        kpiCard: {
            flex: 1,
            backgroundColor: cores.superficie,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: cores.borda,
        },
        kpiIconBox: {
            width: 40,
            height: 40,
            borderRadius: 10,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 10,
        },
        kpiValor: {
            fontFamily: 'Inter_700Bold',
            fontSize: 26,
            color: cores.texto,
        },
        kpiLabel: {
            fontFamily: 'Inter_400Regular',
            fontSize: 13,
            color: cores.textoSuave,
            marginTop: 2,
        },
        secaoTitulo: {
            fontFamily: 'Inter_700Bold',
            fontSize: 16,
            color: cores.texto,
            marginBottom: 10,
        },
        acoesRow: {
            flexDirection: 'row',
            gap: 12,
            marginBottom: 20,
        },
        acaoBtn: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            paddingVertical: 14,
            borderRadius: 12,
        },
        acaoBtnTexto: {
            fontFamily: 'Inter_600SemiBold',
            color: cores.branco,
            fontSize: 14,
        },
        blocoCard: {
            backgroundColor: cores.superficie,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: cores.borda,
            marginBottom: 16,
        },
        blocoHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
        },
        blocoTitulo: {
            fontFamily: 'Inter_700Bold',
            fontSize: 16,
            color: cores.texto,
        },
        verTodos: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: 13,
            color: cores.primaria,
        },
        vazioTexto: {
            fontFamily: 'Inter_400Regular',
            fontSize: 14,
            color: cores.textoSuave,
            textAlign: 'center',
            paddingVertical: 12,
        },
        itemRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingVertical: 10,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },
        itemTitulo: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: 15,
            color: cores.texto,
        },
        itemSub: {
            fontFamily: 'Inter_400Regular',
            fontSize: 13,
            color: cores.textoSuave,
            marginTop: 2,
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
        badgeAviso: {
            backgroundColor: cores.avisoFundo,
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
        badgeTextoAviso: {
            color: cores.aviso,
        },
    });
}
