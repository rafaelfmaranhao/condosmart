import { useCallback, useMemo, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "@/screens/auth/AuthContext";
import { useConsultaProprietario } from "@/hooks/use-consulta-proprietario";
import {
    getPainelProprietario,
    type UnidadeProprietario,
} from "@/services/proprietarioService";
import {
    ChipFiltro,
    PaginaProprietario,
    Vazio,
    moeda,
    p,
} from "@/components/proprietario/ElementosProprietario";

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

export default function UnidadesProprietario() {
    const { usuario, selecionarPerfil } = useAuth();
    const router = useRouter();

    const condominio = usuario!.condominioId;

    const consulta = useConsultaProprietario(
        condominio,
        useCallback(() => getPainelProprietario(condominio), [condominio]),
    );

    const [busca, setBusca] = useState("");
    const [blocoFiltro, setBlocoFiltro] = useState<string | null>(null);
    const [selecionando, setSelecionando] = useState<string | null>(null);
    const [erro, setErro] = useState("");

    const todasUnidades = consulta.dados?.unidades ?? [];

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
                unidades: b.unidades.filter((u) =>
                    !termo || normalizar(`${u.bloco} ${u.numero}`).includes(termo),
                ),
            }))
            .filter((b) => b.unidades.length > 0);
    }, [blocosDisponiveis, blocoFiltro, busca]);

    const totalFiltradas = useMemo(
        () => blocosFiltrados.reduce((acc, b) => acc + b.unidades.length, 0),
        [blocosFiltrados],
    );

    async function selecionar(id: string) {
        const vinculo = usuario!.vinculos.find(
            (v) =>
                v.condominio_id === condominio &&
                v.papel === "proprietario" &&
                v.unidade_id === id,
        );

        if (!vinculo) {
            setErro("Atualize seus acessos no Menu para selecionar esta unidade.");
            return;
        }

        setSelecionando(id);
        setErro("");

        try {
            await selecionarPerfil(vinculo.vinculo_id);
            router.replace("/proprietario/inicio");
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível selecionar a unidade.");
        } finally {
            setSelecionando(null);
        }
    }

    return (
        <PaginaProprietario
            titulo="Minhas Unidades"
            descricao={usuario?.condominioNome || "Imóveis vinculados neste condomínio"}
            exibirContexto={false}
            carregando={consulta.carregando}
            erro={consulta.erro}
            atualizar={consulta.atualizar}
            atualizando={consulta.atualizando}
        >
            {consulta.dados && (
                <>
                    {/* KPIs no padrão de Unidades do Síndico */}
                    <View style={s.kpiContainer}>
                        <View style={s.kpiCard}>
                            <View style={[s.kpiIcone, { backgroundColor: "#EBF3FA" }]}>
                                <Ionicons name="business" size={18} color="#227dc3" />
                            </View>
                            <Text style={s.kpiValor}>{metricas.totalBlocos}</Text>
                            <Text style={s.kpiLabel}>
                                {metricas.totalBlocos === 1 ? "Bloco" : "Blocos"}
                            </Text>
                        </View>

                        <View style={s.kpiCard}>
                            <View style={[s.kpiIcone, { backgroundColor: "#F3E8FF" }]}>
                                <Ionicons name="home" size={18} color="#7E22CE" />
                            </View>
                            <Text style={s.kpiValor}>{metricas.totalUnidades}</Text>
                            <Text style={s.kpiLabel}>
                                {metricas.totalUnidades === 1 ? "Unidade" : "Unidades"}
                            </Text>
                        </View>

                        <View style={s.kpiCard}>
                            <View
                                style={[
                                    s.kpiIcone,
                                    {
                                        backgroundColor:
                                            metricas.totalEmAberto > 0 ? "#FEF3C7" : "#E8F5E9",
                                    },
                                ]}
                            >
                                <Ionicons
                                    name="receipt"
                                    size={18}
                                    color={metricas.totalEmAberto > 0 ? "#D97706" : "#2E7D32"}
                                />
                            </View>
                            <Text style={s.kpiValor} numberOfLines={1} adjustsFontSizeToFit>
                                {moeda(metricas.totalEmAberto)}
                            </Text>
                            <Text style={s.kpiLabel}>Em aberto</Text>
                        </View>
                    </View>

                    {/* Campo de Busca */}
                    <View style={s.buscaContainer}>
                        <Ionicons name="search-outline" size={17} color="#8D8B84" />
                        <TextInput
                            accessibilityLabel="Buscar unidade ou bloco"
                            placeholder="Buscar por bloco ou número da unidade..."
                            placeholderTextColor="#8D8B84"
                            style={s.buscaInput}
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
                                <Ionicons name="close-circle" size={17} color="#8D8B84" />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Filtro por Blocos */}
                    {blocosDisponiveis.length > 1 && (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View style={p.linha}>
                                <ChipFiltro
                                    ativo={blocoFiltro === null}
                                    texto={`Todos (${metricas.totalUnidades})`}
                                    onPress={() => setBlocoFiltro(null)}
                                />
                                {blocosDisponiveis.map((b) => (
                                    <ChipFiltro
                                        key={b.nome}
                                        ativo={blocoFiltro === b.nome}
                                        texto={`${rotuloBloco(b.nome)} (${b.unidades.length})`}
                                        onPress={() => setBlocoFiltro(b.nome)}
                                    />
                                ))}
                            </View>
                        </ScrollView>
                    )}
                </>
            )}

            {erro ? (
                <View accessibilityRole="alert" style={p.erro}>
                    <View style={p.erroTopo}>
                        <Ionicons name="alert-circle-outline" size={18} color="#B44D4D" />
                        <Text style={[p.erroTexto, p.flex]}>{erro}</Text>
                    </View>
                </View>
            ) : null}

            {consulta.dados && totalFiltradas === 0 && (
                <Vazio
                    titulo="Nenhuma unidade encontrada"
                    descricao="Tente buscar por outro bloco ou número de unidade."
                    icone="home-outline"
                />
            )}

            {blocosFiltrados.map((bloco) => (
                <View key={bloco.nome} style={s.secaoBloco}>
                    {/* Cabeçalho do Bloco (padrão síndico) */}
                    <View style={s.blocoHeader}>
                        <View style={s.blocoHeaderInfo}>
                            <View style={s.iconeBlocoBadge}>
                                <Ionicons name="business" size={16} color="#227dc3" />
                            </View>
                            <Text style={s.blocoNome}>{rotuloBloco(bloco.nome)}</Text>
                            <View style={s.badgeQtdUnidades}>
                                <Text style={s.badgeQtdUnidadesTexto}>
                                    {bloco.unidades.length}{" "}
                                    {bloco.unidades.length === 1 ? "unidade" : "unidades"}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Cards das Unidades do Bloco */}
                    <View style={s.gridUnidades}>
                        {bloco.unidades.map((u) => {
                            const ativa = u.id === usuario?.unidadeId;
                            const temPendencia = u.quantidade_abertas > 0;

                            return (
                                <View
                                    key={u.id}
                                    style={[s.cardUnidade, ativa && s.cardUnidadeAtiva]}
                                >
                                    {/* Topo do Card */}
                                    <View style={s.unidadeTopo}>
                                        <View style={s.unidadeNumeroContainer}>
                                            <View
                                                style={[
                                                    s.unidadeIcone,
                                                    ativa
                                                        ? s.unidadeIconeAtiva
                                                        : temPendencia
                                                          ? s.unidadeIconePendente
                                                          : s.unidadeIconeEmDia,
                                                ]}
                                            >
                                                <Ionicons
                                                    name={ativa ? "home" : "home-outline"}
                                                    size={16}
                                                    color={
                                                        ativa
                                                            ? "#227dc3"
                                                            : temPendencia
                                                              ? "#D97706"
                                                              : "#2E7D32"
                                                    }
                                                />
                                            </View>
                                            <Text style={s.unidadeNumero}>
                                                Unidade {u.numero}
                                            </Text>
                                        </View>

                                        {ativa ? (
                                            <View style={[s.statusBadge, s.statusBadgeAtiva]}>
                                                <Ionicons
                                                    name="checkmark-circle"
                                                    size={12}
                                                    color="#227dc3"
                                                />
                                                <Text
                                                    style={[
                                                        s.statusBadgeTexto,
                                                        s.statusBadgeTextoAtiva,
                                                    ]}
                                                >
                                                    Ativa
                                                </Text>
                                            </View>
                                        ) : (
                                            <View
                                                style={[
                                                    s.statusBadge,
                                                    temPendencia
                                                        ? s.statusBadgePendente
                                                        : s.statusBadgeEmDia,
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        s.statusBadgeTexto,
                                                        temPendencia
                                                            ? s.statusBadgeTextoPendente
                                                            : s.statusBadgeTextoEmDia,
                                                    ]}
                                                >
                                                    {temPendencia
                                                        ? `${u.quantidade_abertas} em aberto`
                                                        : "Em dia"}
                                                </Text>
                                            </View>
                                        )}
                                    </View>

                                    {/* Resumo Financeiro da Unidade */}
                                    <View style={s.unidadeDetalhes}>
                                        <View style={s.unidadeValoresLinha}>
                                            <View>
                                                <Text style={s.unidadeValorRotulo}>
                                                    Cobranças em aberto
                                                </Text>
                                                <Text
                                                    style={[
                                                        s.unidadeValor,
                                                        {
                                                            color:
                                                                u.em_aberto > 0
                                                                    ? "#B44D4D"
                                                                    : "#2E7D32",
                                                        },
                                                    ]}
                                                >
                                                    {moeda(u.em_aberto)}
                                                </Text>
                                            </View>

                                            <Text style={s.unidadeQtdTexto}>
                                                {u.quantidade_abertas}{" "}
                                                {u.quantidade_abertas === 1
                                                    ? "cobrança"
                                                    : "cobranças"}
                                            </Text>
                                        </View>

                                        {/* Ações Compactas estilo Síndico */}
                                        <View style={s.acoesUnidadeLinha}>
                                            {ativa ? (
                                                <>
                                                    <TouchableOpacity
                                                        accessibilityRole="button"
                                                        style={[s.botaoAcaoSecundario, { flex: 1 }]}
                                                        activeOpacity={0.7}
                                                        onPress={() =>
                                                            router.push("/proprietario/inicio")
                                                        }
                                                    >
                                                        <Ionicons
                                                            name="home-outline"
                                                            size={14}
                                                            color="#227dc3"
                                                        />
                                                        <Text style={s.botaoAcaoSecundarioTexto}>
                                                            Ir para Início
                                                        </Text>
                                                    </TouchableOpacity>

                                                    <TouchableOpacity
                                                        accessibilityRole="button"
                                                        style={[s.botaoAcaoVerde, { flex: 1 }]}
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
                                                            color="#2E7D32"
                                                        />
                                                        <Text style={s.botaoAcaoVerdeTexto}>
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
                                                        s.botaoAcaoSecundario,
                                                        { flex: 1 },
                                                        selecionando !== null && { opacity: 0.6 },
                                                    ]}
                                                    onPress={() => void selecionar(u.id)}
                                                >
                                                    {selecionando === u.id ? (
                                                        <ActivityIndicator
                                                            size="small"
                                                            color="#227dc3"
                                                        />
                                                    ) : (
                                                        <>
                                                            <Ionicons
                                                                name="swap-horizontal"
                                                                size={15}
                                                                color="#227dc3"
                                                            />
                                                            <Text style={s.botaoAcaoSecundarioTexto}>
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
        </PaginaProprietario>
    );
}

const s = StyleSheet.create({
    kpiContainer: {
        flexDirection: "row",
        gap: 8,
    },

    kpiCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 12,
        borderWidth: 1,
        borderColor: "#CADCEC",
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
        color: "#2B2B29",
    },

    kpiLabel: {
        fontFamily: "Inter_400Regular",
        fontSize: 11,
        color: "#8D8B84",
        marginTop: 1,
    },

    buscaContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 10,
        paddingHorizontal: 12,
        minHeight: 44,
        gap: 8,
    },

    buscaInput: {
        flex: 1,
        fontFamily: "Inter_400Regular",
        fontSize: 13,
        color: "#2B2B29",
        paddingVertical: 8,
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
        backgroundColor: "#EBF3FA",
        justifyContent: "center",
        alignItems: "center",
    },

    blocoNome: {
        fontFamily: "Inter_700Bold",
        fontSize: 16,
        color: "#2B2B29",
    },

    badgeQtdUnidades: {
        backgroundColor: "#F0EFEB",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },

    badgeQtdUnidadesTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 11,
        color: "#5C5A55",
    },

    gridUnidades: {
        gap: 10,
    },

    cardUnidade: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: "#CADCEC",
        elevation: 1,
    },

    cardUnidadeAtiva: {
        borderColor: "#227dc3",
        backgroundColor: "#F8FBFE",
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

    unidadeIconeAtiva: { backgroundColor: "#EBF3FA" },
    unidadeIconePendente: { backgroundColor: "#FEF3C7" },
    unidadeIconeEmDia: { backgroundColor: "#E8F5E9" },

    unidadeNumero: {
        fontFamily: "Inter_700Bold",
        fontSize: 15,
        color: "#2B2B29",
    },

    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },

    statusBadgeAtiva: { backgroundColor: "#EBF3FA" },
    statusBadgePendente: { backgroundColor: "#FFF6DF" },
    statusBadgeEmDia: { backgroundColor: "#E8F5E9" },

    statusBadgeTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 11,
    },

    statusBadgeTextoAtiva: { color: "#227dc3" },
    statusBadgeTextoPendente: { color: "#A97A2A" },
    statusBadgeTextoEmDia: { color: "#2E7D32" },

    unidadeDetalhes: {
        marginTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#F2F2F2",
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
        color: "#8D8B84",
    },

    unidadeValor: {
        fontFamily: "Inter_700Bold",
        fontSize: 16,
        marginTop: 2,
    },

    unidadeQtdTexto: {
        fontFamily: "Inter_400Regular",
        fontSize: 11.5,
        color: "#8D8B84",
    },

    acoesUnidadeLinha: {
        flexDirection: "row",
        gap: 8,
    },

    botaoAcaoSecundario: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 10,
        gap: 5,
    },

    botaoAcaoSecundarioTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: "#227dc3",
    },

    botaoAcaoVerde: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#E8F5E9",
        borderWidth: 1,
        borderColor: "#C8E6C9",
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 10,
        gap: 5,
    },

    botaoAcaoVerdeTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: "#2E7D32",
    },
});
