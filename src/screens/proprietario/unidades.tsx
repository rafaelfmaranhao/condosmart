import { useCallback, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { useAuth } from "@/screens/auth/AuthContext";
import {
    getPainelProprietario,
    type PainelProprietario,
    type UnidadeProprietario,
} from "@/services/proprietarioService";

function normalizar(texto: string) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR");
}

function rotuloBloco(nome: string) {
    const limpo = nome.trim();
    return limpo.toLowerCase().startsWith("bloco") ? limpo : `Bloco ${limpo}`;
}

function formatarMoeda(valor?: number | null) {
    return (valor ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function UnidadesProprietario() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario, selecionarPerfil } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;

    const [dados, setDados] = useState<PainelProprietario | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [erroConsulta, setErroConsulta] = useState<string | null>(null);

    const [busca, setBusca] = useState("");
    const [blocoFiltro, setBlocoFiltro] = useState<string | null>(null);
    const [selecionando, setSelecionando] = useState<string | null>(null);
    const [erroAcao, setErroAcao] = useState("");

    const dadosRef = useRef<PainelProprietario | null>(null);
    dadosRef.current = dados;

    const condominio = usuario?.condominioId ?? "";

    const carregarDados = useCallback(
        async (isRefresh = false) => {
            if (!condominio) {
                setLoading(false);
                return;
            }

            if (isRefresh) {
                setRefreshing(true);
            } else if (!dadosRef.current) {
                setLoading(true);
            }

            setErroConsulta(null);

            try {
                const res = await getPainelProprietario(condominio);
                setDados(res);
            } catch (e) {
                console.error("Erro ao carregar unidades do proprietário:", e);
                setErroConsulta("Não foi possível carregar suas unidades. Tente novamente.");
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [condominio],
    );

    useFocusEffect(
        useCallback(() => {
            void carregarDados(false);
        }, [carregarDados]),
    );

    const todasUnidades = dados?.unidades ?? [];

    const blocosDisponiveis = useMemo(() => {
        const mapa = new Map<string, UnidadeProprietario[]>();
        for (const u of todasUnidades) {
            const lista = mapa.get(u.bloco) ?? [];
            lista.push(u);
            mapa.set(u.bloco, lista);
        }
        return Array.from(mapa.entries()).map(([nome, unidades]) => ({
            nome,
            unidades,
        }));
    }, [todasUnidades]);

    const metricas = useMemo(() => {
        let totalEmAberto = 0;
        let totalCobrancasAbertas = 0;
        for (const u of todasUnidades) {
            totalEmAberto += u.em_aberto;
            totalCobrancasAbertas += u.quantidade_abertas;
        }
        return {
            totalBlocos: blocosDisponiveis.length,
            totalUnidades: todasUnidades.length,
            totalEmAberto,
            totalCobrancasAbertas,
        };
    }, [todasUnidades, blocosDisponiveis.length]);

    const blocosFiltrados = useMemo(() => {
        const termo = normalizar(busca.trim());
        return blocosDisponiveis
            .filter((b) => blocoFiltro === null || b.nome === blocoFiltro)
            .map((b) => ({
                nome: b.nome,
                unidades: b.unidades.filter(
                    (u) => !termo || normalizar(`${u.bloco} ${u.numero}`).includes(termo),
                ),
            }))
            .filter((b) => b.unidades.length > 0);
    }, [blocosDisponiveis, blocoFiltro, busca]);

    const totalFiltradas = useMemo(
        () => blocosFiltrados.reduce((acc, b) => acc + b.unidades.length, 0),
        [blocosFiltrados],
    );

    async function selecionar(id: string) {
        const vinculo = usuario?.vinculos.find(
            (v) =>
                v.condominio_id === condominio &&
                v.papel === "proprietario" &&
                v.unidade_id === id,
        );

        if (!vinculo) {
            setErroAcao("Atualize seus acessos no Menu para selecionar esta unidade.");
            return;
        }

        setSelecionando(id);
        setErroAcao("");

        try {
            await selecionarPerfil(vinculo.vinculo_id);
            router.replace("/proprietario/inicio");
        } catch (e) {
            setErroAcao(
                e instanceof Error ? e.message : "Não foi possível selecionar a unidade.",
            );
        } finally {
            setSelecionando(null);
        }
    }

    if (loading && !dados) {
        return (
            <View style={[styles.container, styles.loadingCenter]}>
                <ActivityIndicator size="large" color={cores.primaria} />
                <Text style={styles.loadingTexto}>Carregando suas unidades...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={[
                styles.conteudo,
                { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 48 },
            ]}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => void carregarDados(true)}
                    colors={[cores.primaria]}
                    tintColor={cores.primaria}
                />
            }
        >
            {/* Header */}
            <View style={styles.header}>
                <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.titulo}>Minhas Unidades</Text>
                    <Text style={styles.subtitulo} numberOfLines={1}>
                        {usuario?.condominioNome || "Imóveis vinculados neste condomínio"}
                    </Text>
                </View>
                {!ehDesktop && <BotaoTema compacto />}
            </View>

            {erroConsulta ? (
                <View accessibilityRole="alert" style={styles.erroBanner}>
                    <Ionicons name="alert-circle-outline" size={18} color={cores.erro} />
                    <Text style={styles.erroTexto}>{erroConsulta}</Text>
                </View>
            ) : null}

            {dados && (
                <>
                    {/* KPIs no padrão de Unidades do Síndico */}
                    <View style={styles.kpiContainer}>
                        <View style={styles.kpiCard}>
                            <View
                                style={[
                                    styles.kpiIcone,
                                    { backgroundColor: cores.primariaFundo },
                                ]}
                            >
                                <Ionicons name="business" size={18} color={cores.primaria} />
                            </View>
                            <Text style={styles.kpiValor}>{metricas.totalBlocos}</Text>
                            <Text style={styles.kpiLabel}>
                                {metricas.totalBlocos === 1 ? "Bloco" : "Blocos"}
                            </Text>
                        </View>

                        <View style={styles.kpiCard}>
                            <View style={[styles.kpiIcone, { backgroundColor: cores.roxoFundo }]}>
                                <Ionicons name="home" size={18} color={cores.roxo} />
                            </View>
                            <Text style={styles.kpiValor}>{metricas.totalUnidades}</Text>
                            <Text style={styles.kpiLabel}>
                                {metricas.totalUnidades === 1 ? "Unidade" : "Unidades"}
                            </Text>
                        </View>

                        <View style={styles.kpiCard}>
                            <View
                                style={[
                                    styles.kpiIcone,
                                    {
                                        backgroundColor:
                                            metricas.totalEmAberto > 0
                                                ? ehEscuro
                                                    ? cores.avisoFundo
                                                    : "#FEF3C7"
                                                : cores.sucessoFundo,
                                    },
                                ]}
                            >
                                <Ionicons
                                    name="receipt"
                                    size={18}
                                    color={
                                        metricas.totalEmAberto > 0
                                            ? ehEscuro
                                                ? cores.aviso
                                                : "#D97706"
                                            : cores.sucesso
                                    }
                                />
                            </View>
                            <Text style={styles.kpiValor} numberOfLines={1} adjustsFontSizeToFit>
                                {formatarMoeda(metricas.totalEmAberto)}
                            </Text>
                            <Text style={styles.kpiLabel}>Em aberto</Text>
                        </View>
                    </View>

                    {/* Campo de Busca */}
                    <View style={styles.buscaContainer}>
                        <Ionicons name="search-outline" size={17} color={cores.textoSuave} />
                        <TextInput
                            accessibilityLabel="Buscar unidade ou bloco"
                            placeholder="Buscar por bloco ou número da unidade..."
                            placeholderTextColor={cores.textoSuave}
                            style={styles.buscaInput}
                            value={busca}
                            onChangeText={setBusca}
                        />
                        {busca.length > 0 && (
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel="Limpar busca"
                                onPress={() => setBusca("")}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                                <Ionicons
                                    name="close-circle"
                                    size={17}
                                    color={cores.textoSuave}
                                />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Filtro por Blocos */}
                    {blocosDisponiveis.length > 1 && (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.filtrosScroll}
                        >
                            <View style={styles.filtrosLinha}>
                                <TouchableOpacity
                                    style={[
                                        styles.chip,
                                        blocoFiltro === null && styles.chipAtivo,
                                    ]}
                                    onPress={() => setBlocoFiltro(null)}
                                >
                                    <Text
                                        style={[
                                            styles.chipTexto,
                                            blocoFiltro === null && styles.chipTextoAtivo,
                                        ]}
                                    >
                                        Todos ({metricas.totalUnidades})
                                    </Text>
                                </TouchableOpacity>
                                {blocosDisponiveis.map((b) => (
                                    <TouchableOpacity
                                        key={b.nome}
                                        style={[
                                            styles.chip,
                                            blocoFiltro === b.nome && styles.chipAtivo,
                                        ]}
                                        onPress={() => setBlocoFiltro(b.nome)}
                                    >
                                        <Text
                                            style={[
                                                styles.chipTexto,
                                                blocoFiltro === b.nome && styles.chipTextoAtivo,
                                            ]}
                                        >
                                            {rotuloBloco(b.nome)} ({b.unidades.length})
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>
                    )}
                </>
            )}

            {erroAcao ? (
                <View accessibilityRole="alert" style={styles.erroBanner}>
                    <Ionicons name="alert-circle-outline" size={18} color={cores.erro} />
                    <Text style={styles.erroTexto}>{erroAcao}</Text>
                </View>
            ) : null}

            {dados && totalFiltradas === 0 && (
                <View style={styles.estadoVazioCard}>
                    <Ionicons name="home-outline" size={38} color={cores.borda} />
                    <Text style={styles.estadoVazioTitulo}>Nenhuma unidade encontrada</Text>
                    <Text style={styles.estadoVazioSub}>
                        Tente buscar por outro bloco ou número de unidade.
                    </Text>
                </View>
            )}

            {blocosFiltrados.map((bloco) => (
                <View key={bloco.nome} style={styles.secaoBloco}>
                    {/* Cabeçalho do Bloco (padrão síndico) */}
                    <View style={styles.blocoHeader}>
                        <View style={styles.blocoHeaderInfo}>
                            <View style={styles.iconeBlocoBadge}>
                                <Ionicons name="business" size={16} color={cores.primaria} />
                            </View>
                            <Text style={styles.blocoNome}>{rotuloBloco(bloco.nome)}</Text>
                            <View style={styles.badgeQtdUnidades}>
                                <Text style={styles.badgeQtdUnidadesTexto}>
                                    {bloco.unidades.length}{" "}
                                    {bloco.unidades.length === 1 ? "unidade" : "unidades"}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Cards das Unidades do Bloco */}
                    <View style={styles.gridUnidades}>
                        {bloco.unidades.map((u) => {
                            const ativa = u.id === usuario?.unidadeId;
                            const temPendencia = u.quantidade_abertas > 0;

                            return (
                                <View
                                    key={u.id}
                                    style={[
                                        styles.cardUnidade,
                                        ativa && styles.cardUnidadeAtiva,
                                    ]}
                                >
                                    <View style={styles.unidadeTopo}>
                                        <View style={styles.unidadeNumeroContainer}>
                                            <View
                                                style={[
                                                    styles.unidadeIcone,
                                                    ativa
                                                        ? styles.unidadeIconeAtiva
                                                        : temPendencia
                                                          ? styles.unidadeIconePendente
                                                          : styles.unidadeIconeEmDia,
                                                ]}
                                            >
                                                <Ionicons
                                                    name={ativa ? "home" : "home-outline"}
                                                    size={16}
                                                    color={
                                                        ativa
                                                            ? cores.primaria
                                                            : temPendencia
                                                              ? ehEscuro
                                                                  ? cores.aviso
                                                                  : "#D97706"
                                                              : cores.sucesso
                                                    }
                                                />
                                            </View>
                                            <Text style={styles.unidadeNumero}>
                                                Unidade {u.numero}
                                            </Text>
                                        </View>

                                        {ativa ? (
                                            <View
                                                style={[
                                                    styles.statusBadge,
                                                    styles.statusBadgeAtiva,
                                                ]}
                                            >
                                                <Ionicons
                                                    name="checkmark-circle"
                                                    size={12}
                                                    color={cores.primaria}
                                                />
                                                <Text
                                                    style={[
                                                        styles.statusBadgeTexto,
                                                        styles.statusBadgeTextoAtiva,
                                                    ]}
                                                >
                                                    Ativa
                                                </Text>
                                            </View>
                                        ) : (
                                            <View
                                                style={[
                                                    styles.statusBadge,
                                                    temPendencia
                                                        ? styles.statusBadgePendente
                                                        : styles.statusBadgeEmDia,
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        styles.statusBadgeTexto,
                                                        temPendencia
                                                            ? styles.statusBadgeTextoPendente
                                                            : styles.statusBadgeTextoEmDia,
                                                    ]}
                                                >
                                                    {temPendencia
                                                        ? `${u.quantidade_abertas} em aberto`
                                                        : "Em dia"}
                                                </Text>
                                            </View>
                                        )}
                                    </View>

                                    <View style={styles.unidadeDetalhes}>
                                        <View style={styles.unidadeValoresLinha}>
                                            <View>
                                                <Text style={styles.unidadeValorRotulo}>
                                                    Cobranças em aberto
                                                </Text>
                                                <Text
                                                    style={[
                                                        styles.unidadeValor,
                                                        {
                                                            color:
                                                                u.em_aberto > 0
                                                                    ? cores.erro
                                                                    : cores.sucesso,
                                                        },
                                                    ]}
                                                >
                                                    {formatarMoeda(u.em_aberto)}
                                                </Text>
                                            </View>

                                            <Text style={styles.unidadeQtdTexto}>
                                                {u.quantidade_abertas}{" "}
                                                {u.quantidade_abertas === 1
                                                    ? "cobrança"
                                                    : "cobranças"}
                                            </Text>
                                        </View>

                                        <View style={styles.acoesUnidadeLinha}>
                                            {ativa ? (
                                                <>
                                                    <TouchableOpacity
                                                        accessibilityRole="button"
                                                        style={[
                                                            styles.botaoAcaoSecundario,
                                                            { flex: 1 },
                                                        ]}
                                                        activeOpacity={0.7}
                                                        onPress={() =>
                                                            router.push("/proprietario/inicio")
                                                        }
                                                    >
                                                        <Ionicons
                                                            name="home-outline"
                                                            size={14}
                                                            color={cores.primaria}
                                                        />
                                                        <Text
                                                            style={styles.botaoAcaoSecundarioTexto}
                                                        >
                                                            Ir para Início
                                                        </Text>
                                                    </TouchableOpacity>

                                                    <TouchableOpacity
                                                        accessibilityRole="button"
                                                        style={[
                                                            styles.botaoAcaoVerde,
                                                            { flex: 1 },
                                                        ]}
                                                        activeOpacity={0.7}
                                                        onPress={() =>
                                                            router.push(
                                                                "/proprietario/financeiro?aba=condominio",
                                                            )
                                                        }
                                                    >
                                                        <Ionicons
                                                            name="receipt-outline"
                                                            size={14}
                                                            color={cores.sucesso}
                                                        />
                                                        <Text style={styles.botaoAcaoVerdeTexto}>
                                                            Ver Finanças
                                                        </Text>
                                                    </TouchableOpacity>
                                                </>
                                            ) : (
                                                <TouchableOpacity
                                                    accessibilityRole="button"
                                                    disabled={selecionando !== null}
                                                    activeOpacity={0.7}
                                                    style={[
                                                        styles.botaoAcaoSecundario,
                                                        { flex: 1 },
                                                        selecionando !== null && { opacity: 0.6 },
                                                    ]}
                                                    onPress={() => void selecionar(u.id)}
                                                >
                                                    {selecionando === u.id ? (
                                                        <ActivityIndicator
                                                            size="small"
                                                            color={cores.primaria}
                                                        />
                                                    ) : (
                                                        <>
                                                            <Ionicons
                                                                name="swap-horizontal"
                                                                size={15}
                                                                color={cores.primaria}
                                                            />
                                                            <Text
                                                                style={
                                                                    styles.botaoAcaoSecundarioTexto
                                                                }
                                                            >
                                                                Acompanhar esta unidade
                                                            </Text>
                                                        </>
                                                    )}
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </View>
            ))}
        </ScrollView>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
        },
        loadingCenter: {
            justifyContent: "center",
            alignItems: "center",
            gap: 12,
        },
        loadingTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13.5,
            color: cores.textoSuave,
        },
        conteudo: {
            paddingHorizontal: 16,
            gap: 14,
        },
        header: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 24,
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.textoSuave,
            marginTop: 2,
        },
        erroBanner: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: cores.erroFundoSuave,
            borderWidth: 1,
            borderColor: cores.erroBorda,
            borderRadius: 12,
            padding: 12,
        },
        erroTexto: {
            flex: 1,
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.erro,
        },
        kpiContainer: {
            flexDirection: "row",
            gap: 8,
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
        buscaContainer: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 12,
            minHeight: 44,
            gap: 8,
        },
        buscaInput: {
            flex: 1,
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.texto,
            paddingVertical: 8,
        },
        filtrosScroll: {
            marginBottom: 2,
        },
        filtrosLinha: {
            flexDirection: "row",
            gap: 8,
        },
        chip: {
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: cores.superficie,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: cores.borda,
        },
        chipAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        chipTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.textoSuave,
        },
        chipTextoAtivo: {
            color: cores.branco,
        },
        estadoVazioCard: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 16,
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 32,
            paddingHorizontal: 20,
            gap: 8,
        },
        estadoVazioTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 14,
            color: cores.texto,
        },
        estadoVazioSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            textAlign: "center",
        },
        secaoBloco: {
            marginTop: 4,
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
            backgroundColor: ehEscuro ? cores.superficieSutil : "#F0EFEB",
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 6,
        },
        badgeQtdUnidadesTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
            color: cores.textoSecundario,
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
        cardUnidadeAtiva: {
            borderColor: cores.primaria,
            backgroundColor: ehEscuro ? cores.superficieDestaque : "#F8FBFE",
        },
        unidadeTopo: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
        },
        unidadeNumeroContainer: {
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            flex: 1,
            minWidth: 0,
        },
        unidadeIcone: {
            width: 32,
            height: 32,
            borderRadius: 8,
            justifyContent: "center",
            alignItems: "center",
        },
        unidadeIconeAtiva: { backgroundColor: cores.primariaFundo },
        unidadeIconePendente: { backgroundColor: ehEscuro ? cores.avisoFundo : "#FEF3C7" },
        unidadeIconeEmDia: { backgroundColor: cores.sucessoFundo },
        unidadeNumero: {
            fontFamily: "Inter_700Bold",
            fontSize: 15,
            color: cores.texto,
        },
        statusBadge: {
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 6,
        },
        statusBadgeAtiva: { backgroundColor: cores.primariaFundo },
        statusBadgePendente: { backgroundColor: ehEscuro ? cores.avisoFundo : "#FFF6DF" },
        statusBadgeEmDia: { backgroundColor: cores.sucessoFundo },
        statusBadgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
        },
        statusBadgeTextoAtiva: { color: cores.primaria },
        statusBadgeTextoPendente: { color: cores.aviso },
        statusBadgeTextoEmDia: { color: cores.sucesso },
        unidadeDetalhes: {
            marginTop: 10,
            borderTopWidth: 1,
            borderTopColor: ehEscuro ? cores.bordaSutil : "#F2F2F2",
            paddingTop: 10,
            gap: 10,
        },
        unidadeValoresLinha: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-end",
        },
        unidadeValorRotulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
        },
        unidadeValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 16,
            marginTop: 2,
        },
        unidadeQtdTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
        },
        acoesUnidadeLinha: {
            flexDirection: "row",
            gap: 8,
        },
        botaoAcaoSecundario: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 8,
            paddingVertical: 8,
            paddingHorizontal: 10,
            gap: 5,
        },
        botaoAcaoSecundarioTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.primaria,
        },
        botaoAcaoVerde: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.sucessoFundo,
            borderWidth: 1,
            borderColor: cores.sucessoBorda,
            borderRadius: 8,
            paddingVertical: 8,
            paddingHorizontal: 10,
            gap: 5,
        },
        botaoAcaoVerdeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.sucesso,
        },
    });
