import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    Alert,
    Platform,
    useWindowDimensions
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../auth/AuthContext";
import {
    BlocoItem,
    UnidadeItem,
    MoradorVinculado,
    obterEstruturaCondominio,
    removerVinculoMorador
} from "@/services/unidadeService";
import { CategoriaItem, listarCategorias } from "@/services/financeiroService";
import { ModalNovoBloco } from "@/components/modals/ModalNovoBloco";
import { ModalNovaUnidade } from "@/components/modals/ModalNovaUnidade";
import { ModalVincularMorador } from "@/components/modals/ModalVincularMorador";
import { ModalNovaCobranca } from "@/components/modals/ModalNovaCobranca";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export function UnidadesScreen() {
    const insets = useSafeAreaInsets();
    const { usuario } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;
    const condominioId = usuario?.condominioId;

    const [estrutura, setEstrutura] = useState<BlocoItem[]>([]);
    const [categoriasReceita, setCategoriasReceita] = useState<CategoriaItem[]>([]);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);

    // Filtro por bloco
    const [blocoFiltroId, setBlocoFiltroId] = useState<string | null>(null);

    // Modais
    const [modalBlocoVisivel, setModalBlocoVisivel] = useState<boolean>(false);
    const [modalUnidadeVisivel, setModalUnidadeVisivel] = useState<boolean>(false);
    const [blocoPreSelecionadoId, setBlocoPreSelecionadoId] = useState<string | null>(null);

    // Modal Vincular Morador
    const [modalVinculoVisivel, setModalVinculoVisivel] = useState<boolean>(false);
    const [unidadeParaVinculo, setUnidadeParaVinculo] = useState<{ unidade: UnidadeItem; nomeBloco: string } | null>(null);

    // Modal Nova Cobrança da Unidade
    const [modalCobrancaVisivel, setModalCobrancaVisivel] = useState<boolean>(false);
    const [unidadeParaCobranca, setUnidadeParaCobranca] = useState<{
        unidade: UnidadeItem;
        blocoId: string;
        nomeBloco: string;
    } | null>(null);

    const carregarDados = useCallback(async (isRefresh = false) => {
        if (!condominioId) return;

        if (isRefresh) {
            setRefreshing(true);
        } else {
            setCarregando(true);
        }

        try {
            const [dados, cats] = await Promise.all([
                obterEstruturaCondominio(condominioId),
                listarCategorias("receita")
            ]);
            setEstrutura(dados);
            setCategoriasReceita(cats || []);
        } catch (error: any) {
            console.error("Erro ao carregar blocos e unidades:", error);
            const msg = error.message || "Não foi possível carregar a estrutura do condomínio.";
            if (Platform.OS === "web") {
                window.alert(msg);
            } else {
                Alert.alert("Erro", msg);
            }
        } finally {
            setCarregando(false);
            setRefreshing(false);
        }
    }, [condominioId]);

    useEffect(() => {
        carregarDados();
    }, [carregarDados]);

    // Métricas rápidas
    const metricas = useMemo(() => {
        const totalBlocos = estrutura.length;
        let totalUnidades = 0;
        let totalOcupadas = 0;

        estrutura.forEach((b) => {
            totalUnidades += b.unidades.length;
            totalOcupadas += b.unidades.filter((u) => u.ocupada).length;
        });

        const totalVagas = totalUnidades - totalOcupadas;
        const taxaOcupacao = totalUnidades > 0 ? Math.round((totalOcupadas / totalUnidades) * 100) : 0;

        return {
            totalBlocos,
            totalUnidades,
            totalOcupadas,
            totalVagas,
            taxaOcupacao
        };
    }, [estrutura]);

    // Blocos filtrados
    const blocosFiltrados = useMemo(() => {
        if (!blocoFiltroId) return estrutura;
        return estrutura.filter((b) => b.id === blocoFiltroId);
    }, [estrutura, blocoFiltroId]);

    function handleAbrirCriarUnidade(blocoId?: string) {
        if (blocoId) {
            setBlocoPreSelecionadoId(blocoId);
        } else if (blocoFiltroId) {
            setBlocoPreSelecionadoId(blocoFiltroId);
        } else {
            setBlocoPreSelecionadoId(null);
        }
        setModalUnidadeVisivel(true);
    }

    function handleAbrirVincular(unidade: UnidadeItem, nomeBloco: string) {
        setUnidadeParaVinculo({ unidade, nomeBloco });
        setModalVinculoVisivel(true);
    }

    function handleAbrirCobrancaUnidade(unidade: UnidadeItem, blocoId: string, nomeBloco: string) {
        setUnidadeParaCobranca({ unidade, blocoId, nomeBloco });
        setModalCobrancaVisivel(true);
    }

    async function executarRemoverVinculo(vinculoId: string) {
        if (!condominioId) return;
        try {
            await removerVinculoMorador(condominioId, vinculoId);
            carregarDados(true);
        } catch (error: any) {
            const msgErro = error.message || "Erro ao remover vínculo.";
            if (Platform.OS === "web") {
                window.alert(msgErro);
            } else {
                Alert.alert("Erro", msgErro);
            }
        }
    }

    function handleConfirmarRemoverVinculo(morador: MoradorVinculado, numeroUnidade: string) {
        const mensagem = `Deseja desvincular ${morador.nome} da unidade ${numeroUnidade}?`;

        if (Platform.OS === "web") {
            const conf = window.confirm(mensagem);
            if (conf) {
                executarRemoverVinculo(morador.vinculo_id);
            }
        } else {
            Alert.alert(
                "Desvincular Morador",
                mensagem,
                [
                    { text: "Cancelar", style: "cancel" },
                    {
                        text: "Desvincular",
                        style: "destructive",
                        onPress: () => executarRemoverVinculo(morador.vinculo_id)
                    }
                ]
            );
        }
    }

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={[
                    styles.conteudo,
                    { paddingTop: insets.top + 16, paddingBottom: 48 }
                ]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => carregarDados(true)}
                        colors={[cores.primaria]}
                        tintColor={cores.primaria}
                    />
                }
            >
                <View>
                {/* Header Superior */}
                <View style={styles.header}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={styles.titulo}>Unidades e Blocos</Text>
                        <Text style={styles.subtitulo}>
                            {usuario?.condominioNome || "Gestão de Imóveis e Moradores"}
                        </Text>
                    </View>

                    {/* Botões de Ação Rápida */}
                    <View style={styles.headerAcoes}>
                        <TouchableOpacity
                            style={styles.botaoNovoBloco}
                            onPress={() => setModalBlocoVisivel(true)}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="add" size={16} color={cores.primaria} />
                            <Text style={styles.botaoNovoBlocoTexto}>Bloco</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.botaoNovaUnidade}
                            onPress={() => handleAbrirCriarUnidade()}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="add" size={16} color={cores.branco} />
                            <Text style={styles.botaoNovaUnidadeTexto}>Unidade</Text>
                        </TouchableOpacity>

                        {!ehDesktop && <BotaoTema compacto />}
                    </View>
                </View>

                {/* KPIs e Indicadores */}
                <View style={styles.kpiContainer}>
                    <View style={styles.kpiCard}>
                        <View style={[styles.kpiIcone, { backgroundColor: cores.primariaFundo }]}>
                            <Ionicons name="business" size={18} color={cores.primaria} />
                        </View>
                        <Text style={styles.kpiValor}>{metricas.totalBlocos}</Text>
                        <Text style={styles.kpiLabel}>Blocos</Text>
                    </View>

                    <View style={styles.kpiCard}>
                        <View style={[styles.kpiIcone, { backgroundColor: cores.roxoFundo }]}>
                            <Ionicons name="home" size={18} color={cores.roxo} />
                        </View>
                        <Text style={styles.kpiValor}>{metricas.totalUnidades}</Text>
                        <Text style={styles.kpiLabel}>Unidades</Text>
                    </View>

                    <View style={styles.kpiCard}>
                        <View style={[styles.kpiIcone, { backgroundColor: cores.sucessoFundo }]}>
                            <Ionicons name="people" size={18} color={cores.sucesso} />
                        </View>
                        <Text style={styles.kpiValor}>{metricas.totalOcupadas}</Text>
                        <Text style={styles.kpiLabel}>Ocupadas</Text>
                    </View>

                    <View style={styles.kpiCard}>
                        <View style={[styles.kpiIcone, { backgroundColor: ehEscuro ? cores.avisoFundo : "#FEF3C7" }]}>
                            <Ionicons name="key" size={18} color={ehEscuro ? cores.aviso : "#D97706"} />
                        </View>
                        <Text style={styles.kpiValor}>{metricas.taxaOcupacao}%</Text>
                        <Text style={styles.kpiLabel}>Ocupação</Text>
                    </View>
                </View>

                {/* Seletor / Filtro de Blocos */}
                {estrutura.length > 0 && (
                    <View style={styles.filtroSecao}>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.filtroContainer}
                        >
                            <TouchableOpacity
                                style={[
                                    styles.filtroPill,
                                    blocoFiltroId === null && styles.filtroPillAtivo
                                ]}
                                onPress={() => setBlocoFiltroId(null)}
                                activeOpacity={0.7}
                            >
                                <Text style={[
                                    styles.filtroPillTexto,
                                    blocoFiltroId === null && styles.filtroPillTextoAtivo
                                ]}>
                                    Todos ({metricas.totalUnidades})
                                </Text>
                            </TouchableOpacity>

                            {estrutura.map((b) => {
                                const ativo = blocoFiltroId === b.id;
                                return (
                                    <TouchableOpacity
                                        key={b.id}
                                        style={[styles.filtroPill, ativo && styles.filtroPillAtivo]}
                                        onPress={() => setBlocoFiltroId(b.id)}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={[
                                            styles.filtroPillTexto,
                                            ativo && styles.filtroPillTextoAtivo
                                        ]}>
                                            {b.nome} ({b.unidades.length})
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </View>
                )}

                {/* Conteúdo Principal */}
                {carregando && !refreshing ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={cores.primaria} />
                        <Text style={styles.loadingTexto}>Carregando estrutura do condomínio...</Text>
                    </View>
                ) : estrutura.length === 0 ? (
                    <View style={styles.cardVazio}>
                        <View style={styles.cardVazioIcone}>
                            <Ionicons name="business-outline" size={44} color={cores.primaria} />
                        </View>
                        <Text style={styles.cardVazioTitulo}>Nenhum bloco cadastrado</Text>
                        <Text style={styles.cardVazioSub}>
                            Comece cadastrando o primeiro bloco ou torre do seu condomínio. Em seguida, você poderá adicionar as unidades e moradores.
                        </Text>
                        <TouchableOpacity
                            style={styles.botaoPrimeiroBloco}
                            onPress={() => setModalBlocoVisivel(true)}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="add-circle-outline" size={18} color={cores.branco} />
                            <Text style={styles.botaoPrimeiroBlocoTexto}>Cadastrar Primeiro Bloco</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    blocosFiltrados.map((bloco) => (
                        <View key={bloco.id} style={styles.secaoBloco}>
                            {/* Cabeçalho do Bloco */}
                            <View style={styles.blocoHeader}>
                                <View style={styles.blocoHeaderInfo}>
                                    <View style={styles.iconeBlocoBadge}>
                                        <Ionicons name="business" size={16} color={cores.primaria} />
                                    </View>
                                    <Text style={styles.blocoNome}>{bloco.nome}</Text>
                                    <View style={styles.badgeQtdUnidades}>
                                        <Text style={styles.badgeQtdUnidadesTexto}>
                                            {bloco.unidades.length} {bloco.unidades.length === 1 ? "unidade" : "unidades"}
                                        </Text>
                                    </View>
                                </View>

                                <TouchableOpacity
                                    style={styles.botaoAdicionarNaSecao}
                                    onPress={() => handleAbrirCriarUnidade(bloco.id)}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons name="add" size={15} color={cores.primaria} />
                                    <Text style={styles.botaoAdicionarNaSecaoTexto}>Unidade</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Lista de Unidades do Bloco */}
                            {bloco.unidades.length === 0 ? (
                                <View style={styles.blocoSemUnidades}>
                                    <Text style={styles.blocoSemUnidadesTexto}>
                                        Nenhuma unidade cadastrada neste bloco.
                                    </Text>
                                    <TouchableOpacity
                                        onPress={() => handleAbrirCriarUnidade(bloco.id)}
                                        style={styles.linkCriarUnidade}
                                    >
                                        <Text style={styles.linkCriarUnidadeTexto}>
                                            Cadastrar unidade agora
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <View style={styles.gridUnidades}>
                                    {bloco.unidades.map((unidade) => {
                                        const temMorador = unidade.moradores.length > 0;
                                        return (
                                            <View key={unidade.id} style={styles.cardUnidade}>
                                                {/* Topo do Card da Unidade */}
                                                <View style={styles.unidadeTopo}>
                                                    <View style={styles.unidadeNumeroContainer}>
                                                        <View style={[
                                                            styles.unidadeIcone,
                                                            temMorador ? styles.unidadeIconeOcupada : styles.unidadeIconeVaga
                                                        ]}>
                                                            <Ionicons 
                                                                name={temMorador ? "home" : "home-outline"} 
                                                                size={16} 
                                                                color={temMorador ? cores.sucesso : cores.textoSuave} 
                                                            />
                                                        </View>
                                                        <Text style={styles.unidadeNumero}>
                                                            {unidade.numero}
                                                        </Text>
                                                    </View>

                                                    <View style={[
                                                        styles.statusBadge,
                                                        temMorador ? styles.statusBadgeOcupada : styles.statusBadgeVaga
                                                    ]}>
                                                        <Text style={[
                                                            styles.statusBadgeTexto,
                                                            temMorador ? styles.statusBadgeTextoOcupada : styles.statusBadgeTextoVaga
                                                        ]}>
                                                            {temMorador ? "Ocupada" : "Vaga"}
                                                        </Text>
                                                    </View>
                                                </View>

                                                {/* Detalhes dos Moradores / Proprietários */}
                                                {temMorador ? (
                                                    <View style={styles.moradoresLista}>
                                                        {unidade.moradores.map((morador) => {
                                                            const ehProprietario = morador.tipo_vinculo === "proprietario";
                                                            return (
                                                                <View key={morador.vinculo_id} style={styles.moradorItem}>
                                                                    <View style={[
                                                                        styles.moradorAvatar,
                                                                        ehProprietario && styles.moradorAvatarProprietario
                                                                    ]}>
                                                                        <Text style={styles.moradorAvatarTexto}>
                                                                            {morador.nome.charAt(0).toUpperCase()}
                                                                        </Text>
                                                                    </View>
                                                                    <View style={{ flex: 1 }}>
                                                                        <Text style={styles.moradorNome} numberOfLines={1}>
                                                                            {morador.nome}
                                                                        </Text>
                                                                        <Text style={styles.moradorEmail} numberOfLines={1}>
                                                                            {morador.email}
                                                                        </Text>
                                                                        <View style={[
                                                                            styles.tipoVinculoBadge,
                                                                            ehProprietario && styles.tipoVinculoBadgeProprietario
                                                                        ]}>
                                                                            <Ionicons 
                                                                                name={ehProprietario ? "key" : "person"} 
                                                                                size={10} 
                                                                                color={ehProprietario ? cores.roxo : (ehEscuro ? cores.primaria : "#0284C7")} 
                                                                            />
                                                                            <Text style={[
                                                                                styles.tipoVinculoBadgeTexto,
                                                                                ehProprietario && styles.tipoVinculoBadgeTextoProprietario
                                                                            ]}>
                                                                                {ehProprietario ? "Proprietário" : "Morador"}
                                                                            </Text>
                                                                        </View>
                                                                    </View>

                                                                    {/* Botão de Remover Vínculo */}
                                                                    <TouchableOpacity
                                                                        style={styles.botaoDesvincular}
                                                                        onPress={() => handleConfirmarRemoverVinculo(morador, unidade.numero)}
                                                                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                                                    >
                                                                        <Ionicons name="trash-outline" size={16} color={cores.erro} />
                                                                    </TouchableOpacity>
                                                                </View>
                                                            );
                                                        })}

                                                        {/* Botões de ação da unidade */}
                                                        <View style={styles.acoesUnidadeLinha}>
                                                            <TouchableOpacity
                                                                style={[styles.botaoAdicionarMaisVinculo, { flex: 1 }]}
                                                                onPress={() => handleAbrirVincular(unidade, bloco.nome)}
                                                                activeOpacity={0.7}
                                                            >
                                                                <Ionicons name="person-add-outline" size={13} color={cores.primaria} />
                                                                <Text style={styles.botaoAdicionarMaisVinculoTexto}>
                                                                    Vincular Pessoa
                                                                </Text>
                                                            </TouchableOpacity>

                                                            <TouchableOpacity
                                                                style={[styles.botaoGerarTaxaUnidade, { flex: 1 }]}
                                                                onPress={() => handleAbrirCobrancaUnidade(unidade, bloco.id, bloco.nome)}
                                                                activeOpacity={0.7}
                                                            >
                                                                <Ionicons name="receipt-outline" size={13} color={cores.sucesso} />
                                                                <Text style={styles.botaoGerarTaxaUnidadeTexto}>
                                                                    Gerar Taxa
                                                                </Text>
                                                            </TouchableOpacity>
                                                        </View>
                                                    </View>
                                                ) : (
                                                    <View style={styles.unidadeVagaAcao}>
                                                        <Text style={styles.unidadeVagaTexto}>
                                                            Nenhum morador / proprietário
                                                        </Text>
                                                        <View style={{ flexDirection: "row", gap: 6 }}>
                                                            <TouchableOpacity
                                                                style={styles.botaoVincularMorador}
                                                                onPress={() => handleAbrirVincular(unidade, bloco.nome)}
                                                                activeOpacity={0.7}
                                                            >
                                                                <Ionicons name="person-add-outline" size={14} color={cores.primaria} />
                                                                <Text style={styles.botaoVincularMoradorTexto}>
                                                                    Vincular
                                                                </Text>
                                                            </TouchableOpacity>

                                                            <TouchableOpacity
                                                                style={styles.botaoGerarTaxaVaga}
                                                                onPress={() => handleAbrirCobrancaUnidade(unidade, bloco.id, bloco.nome)}
                                                                activeOpacity={0.7}
                                                            >
                                                                <Ionicons name="receipt-outline" size={14} color={cores.sucesso} />
                                                                <Text style={styles.botaoGerarTaxaUnidadeTexto}>
                                                                    Taxa
                                                                </Text>
                                                            </TouchableOpacity>
                                                        </View>
                                                    </View>
                                                )}
                                            </View>
                                        );
                                    })}
                                </View>
                            )}
                        </View>
                    ))
                )}
                </View>
            </ScrollView>

            {/* Modais */}
            {condominioId && (
                <>
                    <ModalNovoBloco
                        visivel={modalBlocoVisivel}
                        onFechar={() => setModalBlocoVisivel(false)}
                        onSucesso={() => carregarDados(true)}
                        condominioId={condominioId}
                    />

                    <ModalNovaUnidade
                        visivel={modalUnidadeVisivel}
                        onFechar={() => setModalUnidadeVisivel(false)}
                        onSucesso={() => carregarDados(true)}
                        condominioId={condominioId}
                        blocos={estrutura}
                        blocoPreSelecionadoId={blocoPreSelecionadoId}
                    />

                    <ModalVincularMorador
                        visivel={modalVinculoVisivel}
                        onFechar={() => {
                            setModalVinculoVisivel(false);
                            setUnidadeParaVinculo(null);
                        }}
                        onSucesso={() => carregarDados(true)}
                        condominioId={condominioId}
                        unidade={unidadeParaVinculo?.unidade || null}
                        nomeBloco={unidadeParaVinculo?.nomeBloco}
                    />

                    <ModalNovaCobranca
                        visivel={modalCobrancaVisivel}
                        onFechar={() => {
                            setModalCobrancaVisivel(false);
                            setUnidadeParaCobranca(null);
                        }}
                        onCadastrada={() => carregarDados(true)}
                        condominioId={condominioId}
                        categoriasReceita={categoriasReceita}
                        blocos={estrutura}
                        unidadePreSelecionada={unidadeParaCobranca}
                    />
                </>
            )}
        </View>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
        },
        conteudo: {
            paddingHorizontal: 16,
        },
        header: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
            gap: 12,
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 22,
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.textoSuave,
            marginTop: 2,
        },
        headerAcoes: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
        },
        botaoNovoBloco: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.primariaFundo,
            borderWidth: 1,
            borderColor: cores.primariaBorda,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            gap: 4,
        },
        botaoNovoBlocoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.primaria,
        },
        botaoNovaUnidade: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.primaria,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            gap: 4,
            elevation: 1,
        },
        botaoNovaUnidadeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.branco,
        },
        kpiContainer: {
            flexDirection: "row",
            gap: 8,
            marginBottom: 16,
        },
        kpiCard: {
            flex: 1,
            backgroundColor: cores.superficie,
            borderRadius: 14,
            padding: 12,
            borderWidth: 1,
            borderColor: cores.borda,
            alignItems: "center",
            elevation: 1,
        },
        kpiIcone: {
            width: 32,
            height: 32,
            borderRadius: 8,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 6,
        },
        kpiValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 16,
            color: cores.texto,
        },
        kpiLabel: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
            marginTop: 1,
        },
        filtroSecao: {
            marginBottom: 16,
        },
        filtroContainer: {
            flexDirection: "row",
            gap: 8,
        },
        filtroPill: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            paddingHorizontal: 14,
            paddingVertical: 7,
            borderRadius: 10,
        },
        filtroPillAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        filtroPillTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSecundario,
        },
        filtroPillTextoAtivo: {
            color: cores.branco,
        },
        loadingContainer: {
            paddingVertical: 50,
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
        },
        loadingTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.textoSuave,
        },
        cardVazio: {
            backgroundColor: cores.superficie,
            borderRadius: 18,
            padding: 30,
            alignItems: "center",
            borderWidth: 1,
            borderColor: cores.borda,
            marginTop: 10,
        },
        cardVazioIcone: {
            width: 70,
            height: 70,
            borderRadius: 35,
            backgroundColor: cores.primariaFundo,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 16,
        },
        cardVazioTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 17,
            fontWeight: "700",
            color: cores.texto,
            marginBottom: 6,
        },
        cardVazioSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.textoSuave,
            textAlign: "center",
            lineHeight: 19,
            marginBottom: 20,
        },
        botaoPrimeiroBloco: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.primaria,
            paddingHorizontal: 18,
            paddingVertical: 12,
            borderRadius: 12,
            gap: 8,
        },
        botaoPrimeiroBlocoTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
            color: cores.branco,
        },
        secaoBloco: {
            marginBottom: 20,
        },
        blocoHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
        },
        blocoHeaderInfo: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
        },
        iconeBlocoBadge: {
            width: 26,
            height: 26,
            borderRadius: 6,
            backgroundColor: cores.primariaFundo,
            justifyContent: "center",
            alignItems: "center",
        },
        blocoNome: {
            fontFamily: "Inter_700Bold",
            fontSize: 16,
            color: cores.texto,
        },
        badgeQtdUnidades: {
            backgroundColor: ehEscuro ? cores.chipFundo : "#F0EFEB",
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 6,
        },
        badgeQtdUnidadesTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
            color: cores.textoSecundario,
        },
        botaoAdicionarNaSecao: {
            flexDirection: "row",
            alignItems: "center",
            gap: 3,
            paddingVertical: 4,
            paddingHorizontal: 8,
        },
        botaoAdicionarNaSecaoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.primaria,
        },
        blocoSemUnidades: {
            backgroundColor: cores.superficie,
            borderRadius: 14,
            padding: 18,
            alignItems: "center",
            borderWidth: 1,
            borderColor: cores.borda,
            gap: 6,
        },
        blocoSemUnidadesTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.textoSuave,
        },
        linkCriarUnidade: {
            paddingVertical: 4,
        },
        linkCriarUnidadeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.primaria,
        },
        gridUnidades: {
            gap: 10,
        },
        cardUnidade: {
            backgroundColor: cores.superficie,
            borderRadius: 14,
            padding: 14,
            borderWidth: 1,
            borderColor: cores.borda,
            elevation: 1,
        },
        unidadeTopo: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
        },
        unidadeNumeroContainer: {
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
        },
        unidadeIcone: {
            width: 32,
            height: 32,
            borderRadius: 8,
            justifyContent: "center",
            alignItems: "center",
        },
        unidadeIconeOcupada: {
            backgroundColor: cores.sucessoFundo,
        },
        unidadeIconeVaga: {
            backgroundColor: ehEscuro ? cores.chipFundo : "#F2F2F2",
        },
        unidadeNumero: {
            fontFamily: "Inter_700Bold",
            fontSize: 15,
            color: cores.texto,
        },
        statusBadge: {
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 6,
        },
        statusBadgeOcupada: {
            backgroundColor: cores.sucessoFundo,
        },
        statusBadgeVaga: {
            backgroundColor: ehEscuro ? cores.chipFundo : "#F2F2F2",
        },
        statusBadgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
        },
        statusBadgeTextoOcupada: {
            color: cores.sucesso,
        },
        statusBadgeTextoVaga: {
            color: cores.textoSuave,
        },
        moradoresLista: {
            marginTop: 10,
            borderTopWidth: 1,
            borderTopColor: ehEscuro ? cores.bordaSutil : "#F2F2F2",
            paddingTop: 10,
            gap: 8,
        },
        moradorItem: {
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
        },
        moradorAvatar: {
            width: 30,
            height: 30,
            borderRadius: 15,
            backgroundColor: cores.primaria,
            justifyContent: "center",
            alignItems: "center",
        },
        moradorAvatarProprietario: {
            backgroundColor: ehEscuro ? "#9333EA" : "#7E22CE",
        },
        moradorAvatarTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.branco,
        },
        moradorNome: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
        },
        moradorEmail: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
            marginTop: 1,
        },
        tipoVinculoBadge: {
            flexDirection: "row",
            alignItems: "center",
            alignSelf: "flex-start",
            backgroundColor: cores.primariaFundo,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.primariaBorda : "#BAE6FD",
            paddingHorizontal: 6,
            paddingVertical: 2,
            borderRadius: 4,
            marginTop: 3,
            gap: 3,
        },
        tipoVinculoBadgeProprietario: {
            backgroundColor: cores.roxoFundo,
            borderColor: cores.roxoBorda,
        },
        tipoVinculoBadgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 10,
            color: ehEscuro ? cores.primaria : "#0284C7",
        },
        tipoVinculoBadgeTextoProprietario: {
            color: cores.roxo,
        },
        botaoDesvincular: {
            padding: 6,
        },
        botaoAdicionarMaisVinculo: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 8,
            paddingVertical: 7,
            gap: 4,
        },
        botaoAdicionarMaisVinculoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.primaria,
        },
        acoesUnidadeLinha: {
            flexDirection: "row",
            gap: 8,
            marginTop: 6,
        },
        botaoGerarTaxaUnidade: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.sucessoFundo,
            borderWidth: 1,
            borderColor: cores.sucessoBorda,
            borderRadius: 8,
            paddingVertical: 7,
            gap: 4,
        },
        botaoGerarTaxaVaga: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.sucessoFundo,
            borderWidth: 1,
            borderColor: cores.sucessoBorda,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 6,
            gap: 4,
        },
        botaoGerarTaxaUnidadeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.sucesso,
        },
        unidadeVagaAcao: {
            marginTop: 8,
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: ehEscuro ? cores.bordaSutil : "#F2F2F2",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
        },
        unidadeVagaTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            fontStyle: "italic",
        },
        botaoVincularMorador: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.primariaFundo,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 6,
            gap: 4,
        },
        botaoVincularMoradorTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.primaria,
        },
    });