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
import { useFocusEffect, useRouter } from 'expo-router';
import { useAuth } from '@/screens/auth/AuthContext';
import {
    portariaService,
    AcessoItem,
    EncomendaPendenteItem,
    UnidadePortaria,
} from '@/services/portariaOperacaoService';
import { ModalRegistrarEntrada } from '@/components/modals/ModalRegistrarEntrada';
import { ModalRegistrarEncomenda } from '@/components/modals/ModalRegistrarEncomenda';

export default function PortariaInicioScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario } = useAuth();
    const condominioId = usuario?.condominioId;

    const [acessos, setAcessos] = useState<AcessoItem[]>([]);
    const [encomendas, setEncomendas] = useState<EncomendaPendenteItem[]>([]);
    const [unidades, setUnidades] = useState<UnidadePortaria[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalEntradaVisivel, setModalEntradaVisivel] = useState(false);
    const [modalEncomendaVisivel, setModalEncomendaVisivel] = useState(false);

    const carregarDados = useCallback(async () => {
        if (!condominioId) return;
        try {
            const [listaAcessos, listaEncomendas, listaUnidades] = await Promise.all([
                portariaService.listarAcessosRecentes(condominioId),
                portariaService.listarEncomendasPendentes(condominioId),
                portariaService.listarUnidades(condominioId),
            ]);
            setAcessos(listaAcessos);
            setEncomendas(listaEncomendas);
            setUnidades(listaUnidades);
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
                <View style={styles.header}>
                    <Text style={styles.titulo}>Controle de Portaria</Text>
                    <Text style={styles.subtitulo}>
                        Olá, {usuario?.nome?.split(' ')[0] || 'Porteiro'} • Operação do turno
                    </Text>
                </View>

                {/* Cards de Resumo */}
                <View style={styles.kpiRow}>
                    <TouchableOpacity
                        style={styles.kpiCard}
                        onPress={() => router.push('/portaria/acessos')}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.kpiIconBox, { backgroundColor: '#EBF4FC' }]}>
                            <Ionicons name="people" size={22} color="#227dc3" />
                        </View>
                        <Text style={styles.kpiValor}>{noCondominioAgora}</Text>
                        <Text style={styles.kpiLabel}>No condomínio agora</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.kpiCard}
                        onPress={() => router.push('/portaria/encomendas')}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.kpiIconBox, { backgroundColor: '#FEF3C7' }]}>
                            <Ionicons name="cube" size={22} color="#D97706" />
                        </View>
                        <Text style={styles.kpiValor}>{encomendas.length}</Text>
                        <Text style={styles.kpiLabel}>Encomendas pendentes</Text>
                    </TouchableOpacity>
                </View>

                {/* Ações Rápidas */}
                <Text style={styles.secaoTitulo}>Ações Rápidas</Text>
                <View style={styles.acoesRow}>
                    <TouchableOpacity
                        style={[styles.acaoBtn, { backgroundColor: '#227dc3' }]}
                        onPress={() => setModalEntradaVisivel(true)}
                    >
                        <Ionicons name="person-add-outline" size={20} color="#FFF" />
                        <Text style={styles.acaoBtnTexto}>Registrar Entrada</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.acaoBtn, { backgroundColor: '#0F766E' }]}
                        onPress={() => setModalEncomendaVisivel(true)}
                    >
                        <Ionicons name="add-circle-outline" size={20} color="#FFF" />
                        <Text style={styles.acaoBtnTexto}>Nova Encomenda</Text>
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color="#227dc3" style={{ marginTop: 32 }} />
                ) : (
                    <>
                        {/* Últimos Acessos */}
                        <View style={styles.blocoCard}>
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
                        <View style={styles.blocoCard}>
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
                                        <View style={[styles.badge, { backgroundColor: '#FEF3C7' }]}>
                                            <Text style={[styles.badgeTexto, { color: '#B45309' }]}>
                                                Aguardando
                                            </Text>
                                        </View>
                                    </View>
                                ))
                            )}
                        </View>
                    </>
                )}
            </ScrollView>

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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F9FC',
    },
    header: {
        marginBottom: 18,
    },
    titulo: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1E242B',
    },
    subtitulo: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 2,
    },
    kpiRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    kpiCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E5E9F0',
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
        fontSize: 26,
        fontWeight: '700',
        color: '#1E242B',
    },
    kpiLabel: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 2,
    },
    secaoTitulo: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E242B',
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
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 14,
    },
    blocoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E5E9F0',
        marginBottom: 16,
    },
    blocoHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    blocoTitulo: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E242B',
    },
    verTodos: {
        fontSize: 13,
        fontWeight: '600',
        color: '#227dc3',
    },
    vazioTexto: {
        fontSize: 14,
        color: '#94A3B8',
        textAlign: 'center',
        paddingVertical: 12,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    itemTitulo: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1E242B',
    },
    itemSub: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 2,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    badgeAtivo: {
        backgroundColor: '#DCFCE7',
    },
    badgeSaiu: {
        backgroundColor: '#F1F5F9',
    },
    badgeTexto: {
        fontSize: 12,
        fontWeight: '600',
    },
    badgeTextoAtivo: {
        color: '#15803D',
    },
    badgeTextoSaiu: {
        color: '#64748B',
    },
});