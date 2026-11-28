import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    Modal,
    Alert,
    Platform,
    useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { useAuth } from "../auth/AuthContext";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import {
    getResumoFinanceiro,
    listarDespesas,
    listarCobrancas,
    ResumoFinanceiro,
    DespesaItem,
    CobrancaItem
} from "@/services/financeiroService";
import {
    listarParticulares,
    Particular
} from "@/services/cobrancaParticularService";

const NOMES_MESES = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const FORMAS_PAGAMENTO: Record<string, string> = {
    pix: "Pix",
    transferencia: "Transferência",
    dinheiro: "Dinheiro",
    outro: "Outro",
};

type CategoriaCobranca = "condominio" | "proprietario";
type FiltroCategoria = "todas" | CategoriaCobranca;
type StatusNormalizado = "pendente" | "atrasado" | "pago" | "cancelado";

type CobrancaUnificada =
    | {
          origem: "condominio";
          id: string;
          titulo: string;
          subtitulo: string;
          valor: number;
          dataVencimento: string;
          statusNormalizado: StatusNormalizado;
          original: CobrancaItem;
      }
    | {
          origem: "proprietario";
          id: string;
          titulo: string;
          subtitulo: string;
          valor: number;
          dataVencimento: string;
          statusNormalizado: StatusNormalizado;
          original: Particular;
      };

function normalizarStatusParticular(status: Particular["status"]): StatusNormalizado {
    if (status === "paga") return "pago";
    if (status === "atrasada") return "atrasado";
    if (status === "cancelada") return "cancelado";
    return "pendente";
}

export function FinancasMorador() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
    const { usuario } = useAuth();

    const [periodoMes, setPeriodoMes] = useState<{ mes: number; ano: number } | null>(null);

    const [abaAtiva, setAbaAtiva] = useState<"minhas_taxas" | "prestacao_contas">("minhas_taxas");
    const [filtroCategoria, setFiltroCategoria] = useState<FiltroCategoria>("todas");
    const [filtroStatus, setFiltroStatus] = useState<"todos" | "pendentes" | "pagos">("todos");

    const [resumoCondominio, setResumoCondominio] = useState<ResumoFinanceiro | null>(null);
    const [minhasCobrancas, setMinhasCobrancas] = useState<CobrancaItem[]>([]);
    const [cobrancasParticulares, setCobrancasParticulares] = useState<Particular[]>([]);
    const [despesasCondominio, setDespesasCondominio] = useState<DespesaItem[]>([]);

    const [carregando, setCarregando] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);

    const [cobrancaSelecionada, setCobrancaSelecionada] = useState<CobrancaUnificada | null>(null);
    const [codigoCopiado, setCodigoCopiado] = useState<boolean>(false);

    const carregarDadosFinanceiros = useCallback(async (isRefresh = false) => {
        if (!usuario?.condominioId) return;

        if (isRefresh) {
            setRefreshing(true);
        } else {
            setCarregando(true);
        }

        try {
            const [resumoRes, cobrancasRes, despesasRes, particularesRes] = await Promise.all([
                getResumoFinanceiro(usuario.condominioId, periodoMes?.mes, periodoMes?.ano),
                listarCobrancas(
                    usuario.condominioId,
                    periodoMes ? { mes: periodoMes.mes, ano: periodoMes.ano } : undefined
                ),
                listarDespesas(
                    usuario.condominioId,
                    periodoMes ? { mes: periodoMes.mes, ano: periodoMes.ano } : undefined
                ),
                usuario.vinculoId
                    ? listarParticulares(usuario.vinculoId).catch(() => [])
                    : Promise.resolve([] as Particular[]),
            ]);

            setResumoCondominio(resumoRes);

            const listaCobrancas = cobrancasRes || [];
            const cobrancasDoMorador = listaCobrancas.filter((item: any) => {
                if (item.usuario_id && usuario.usuarioId) {
                    return String(item.usuario_id) === String(usuario.usuarioId);
                }
                if (item.morador && usuario.nome) {
                    return item.morador.toLowerCase().trim() === usuario.nome.toLowerCase().trim();
                }
                return true;
            });

            setMinhasCobrancas(cobrancasDoMorador);
            setCobrancasParticulares(particularesRes || []);
            setDespesasCondominio(despesasRes || []);
        } catch (error) {
            console.error("Erro ao buscar dados financeiros do morador:", error);
        } finally {
            setCarregando(false);
            setRefreshing(false);
        }
    }, [usuario?.condominioId, usuario?.usuarioId, usuario?.vinculoId, usuario?.nome, periodoMes]);

    useEffect(() => {
        carregarDadosFinanceiros();
    }, [carregarDadosFinanceiros]);

    function handleMesAnterior() {
        setPeriodoMes((atual) => {
            if (!atual) {
                const hoje = new Date();
                return { mes: hoje.getMonth() + 1, ano: hoje.getFullYear() };
            }
            if (atual.mes === 1) return { mes: 12, ano: atual.ano - 1 };
            return { mes: atual.mes - 1, ano: atual.ano };
        });
    }

    function handleProximoMes() {
        setPeriodoMes((atual) => {
            if (!atual) {
                const hoje = new Date();
                return { mes: hoje.getMonth() + 1, ano: hoje.getFullYear() };
            }
            if (atual.mes === 12) return { mes: 1, ano: atual.ano + 1 };
            return { mes: atual.mes + 1, ano: atual.ano };
        });
    }

    function alternarPeriodoMes() {
        setPeriodoMes((atual) => {
            if (atual) return null;
            const hoje = new Date();
            return { mes: hoje.getMonth() + 1, ano: hoje.getFullYear() };
        });
    }

    function formatarMoeda(valor?: number | null) {
        const num = valor ?? 0;
        return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function formatarDataIso(dataIso?: string | null) {
        if (!dataIso) return "";
        const partes = dataIso.split("-");
        if (partes.length === 3) {
            return `${partes[2]}/${partes[1]}/${partes[0]}`;
        }
        return dataIso;
    }

    function obterIconeCategoria(categoriaNome: string): keyof typeof Ionicons.glyphMap {
        const cat = (categoriaNome || "").toLowerCase();
        if (cat.includes("luz") || cat.includes("energia") || cat.includes("elétr")) return "flash-outline";
        if (cat.includes("água") || cat.includes("agua") || cat.includes("saneamento")) return "water-outline";
        if (cat.includes("manuten") || cat.includes("reparo") || cat.includes("elevador")) return "construct-outline";
        if (cat.includes("seguran") || cat.includes("portaria") || cat.includes("vigil")) return "shield-checkmark-outline";
        if (cat.includes("limp") || cat.includes("zelad")) return "sparkles-outline";
        if (cat.includes("inter") || cat.includes("ti") || cat.includes("soft")) return "wifi-outline";
        return "receipt-outline";
    }

    async function handleCopiarCodigoPagamento(item: CobrancaItem) {
        const codigo =
            (item as any).codigo_pix ||
            (item as any).linha_digitavel ||
            `CONDOSMART-${item.id.slice(0, 8).toUpperCase()}-VENC-${item.data_vencimento}`;

        try {
            await Clipboard.setStringAsync(codigo);
            setCodigoCopiado(true);
            setTimeout(() => setCodigoCopiado(false), 3000);
        } catch {
            Alert.alert("Código de Pagamento", codigo);
        }
    }

    const prefixoMes = periodoMes
        ? `${periodoMes.ano}-${String(periodoMes.mes).padStart(2, "0")}`
        : null;

    const cobrancasUnificadasPeriodo = useMemo<CobrancaUnificada[]>(() => {
        const doCondominio: CobrancaUnificada[] = minhasCobrancas.map((item) => ({
            origem: "condominio",
            id: item.id,
            titulo: item.categoria_nome,
            subtitulo: `Unid. ${item.unidade} (${item.bloco}) • Vence ${formatarDataIso(item.data_vencimento)}`,
            valor: Number(item.valor || 0),
            dataVencimento: item.data_vencimento,
            statusNormalizado: item.status,
            original: item,
        }));

        const doProprietario: CobrancaUnificada[] = (
            prefixoMes
                ? cobrancasParticulares.filter((item) => item.data_vencimento.startsWith(prefixoMes))
                : cobrancasParticulares
        ).map((item) => ({
            origem: "proprietario",
            id: item.id,
            titulo: item.descricao,
            subtitulo: `Por ${item.emissor}${item.referencia ? ` • ${item.referencia}` : ""} • Vence ${formatarDataIso(item.data_vencimento)}`,
            valor: Number(item.valor || 0),
            dataVencimento: item.data_vencimento,
            statusNormalizado: normalizarStatusParticular(item.status),
            original: item,
        }));

        return [...doCondominio, ...doProprietario].sort((a, b) =>
            a.dataVencimento.localeCompare(b.dataVencimento)
        );
    }, [minhasCobrancas, cobrancasParticulares, prefixoMes]);

    const qtdCondominio = minhasCobrancas.length;
    const qtdProprietario = cobrancasUnificadasPeriodo.length - qtdCondominio;

    const cobrancasPorCategoria = useMemo(() => {
        if (filtroCategoria === "todas") return cobrancasUnificadasPeriodo;
        return cobrancasUnificadasPeriodo.filter((item) => item.origem === filtroCategoria);
    }, [cobrancasUnificadasPeriodo, filtroCategoria]);

    // Cálculos da unidade do morador no período e categoria selecionados
    const totalEmAberto = cobrancasPorCategoria
        .filter((c) => c.statusNormalizado === "pendente" || c.statusNormalizado === "atrasado")
        .reduce((acc, c) => acc + c.valor, 0);

    const totalPago = cobrancasPorCategoria
        .filter((c) => c.statusNormalizado === "pago")
        .reduce((acc, c) => acc + c.valor, 0);

    const possuiAtraso = cobrancasPorCategoria.some((c) => c.statusNormalizado === "atrasado");

    const cobrancasFiltradas = cobrancasPorCategoria.filter((item) => {
        if (filtroStatus === "pendentes") {
            return item.statusNormalizado === "pendente" || item.statusNormalizado === "atrasado";
        }
        if (filtroStatus === "pagos") return item.statusNormalizado === "pago";
        return true;
    });

    if (carregando && !refreshing) {
        return (
            <View style={[styles.container, styles.loadingCenter]}>
                <ActivityIndicator size="large" color={cores.primaria} />
                <Text style={styles.loadingTexto}>Carregando suas finanças...</Text>
            </View>
        );
    }

    return (
        <>
            <ScrollView
                style={styles.container}
                contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + 12 }]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => {
                            void carregarDadosFinanceiros(true);
                        }}
                        colors={[cores.primaria]}
                        tintColor={cores.primaria}
                    />
                }
            >
               
                <View style={styles.header}>
                    <View style={styles.headerTexto}>
                        <Text style={styles.titulo}>Minhas Finanças</Text>
                        <Text style={styles.subtitulo}>Taxas da unidade, particulares e transparência</Text>
                    </View>
                    <View style={styles.headerAcoes}>
                        <View style={styles.seletorMes}>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel="Mês anterior"
                                onPress={handleMesAnterior}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="chevron-back" size={18} color={cores.texto} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel={
                                    periodoMes
                                        ? "Exibir todo o período"
                                        : "Filtrar pelo mês atual"
                                }
                                onPress={alternarPeriodoMes}
                            >
                                <Text style={styles.mesTexto}>
                                    {periodoMes
                                        ? `${NOMES_MESES[periodoMes.mes - 1]}, ${periodoMes.ano}`
                                        : "Todos"}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel="Próximo mês"
                                onPress={handleProximoMes}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="chevron-forward" size={18} color={cores.texto} />
                            </TouchableOpacity>
                        </View>
                        {!ehDesktop && <BotaoTema compacto />}
                    </View>
                </View>

                <View style={styles.containerAbas}>
                    <TouchableOpacity
                        style={[styles.abaItem, abaAtiva === "minhas_taxas" && styles.abaItemAtiva]}
                        onPress={() => setAbaAtiva("minhas_taxas")}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name="receipt-outline"
                            size={16}
                            color={abaAtiva === "minhas_taxas" ? cores.primaria : cores.textoSuave}
                        />
                        <Text style={[styles.abaTexto, abaAtiva === "minhas_taxas" && styles.abaTextoAtivo]}>
                            Minhas Cobranças ({cobrancasUnificadasPeriodo.length})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.abaItem, abaAtiva === "prestacao_contas" && styles.abaItemAtiva]}
                        onPress={() => setAbaAtiva("prestacao_contas")}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name="shield-checkmark-outline"
                            size={16}
                            color={abaAtiva === "prestacao_contas" ? cores.primaria : cores.textoSuave}
                        />
                        <Text style={[styles.abaTexto, abaAtiva === "prestacao_contas" && styles.abaTextoAtivo]}>
                            Prestação de Contas
                        </Text>
                    </TouchableOpacity>
                </View>

                {abaAtiva === "minhas_taxas" && (
                    <>
                        <View style={styles.cardPrincipal}>
                            <View style={styles.cardPrincipalTopo}>
                                <Text style={styles.cardPrincipalLabel}>
                                    {periodoMes ? "Total em Aberto no Mês" : "Total em Aberto"}
                                </Text>
                                <View
                                    style={[
                                        styles.badgeSituacao,
                                        {
                                            backgroundColor: possuiAtraso
                                                ? cores.erroFundo
                                                : totalEmAberto > 0
                                                ? cores.avisoFundo
                                                : cores.sucessoFundo
                                        }
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.badgeSituacaoTexto,
                                            {
                                                color: possuiAtraso
                                                    ? cores.erro
                                                    : totalEmAberto > 0
                                                    ? cores.aviso
                                                    : cores.sucesso
                                            }
                                        ]}
                                    >
                                        {possuiAtraso
                                            ? "Possui pendência vencida"
                                            : totalEmAberto > 0
                                            ? "Aguardando pagamento"
                                            : "Unidade em dia"}
                                    </Text>
                                </View>
                            </View>

                            <Text
                                style={[
                                    styles.cardPrincipalValor,
                                    { color: possuiAtraso ? cores.erro : cores.primaria }
                                ]}
                            >
                                {formatarMoeda(totalEmAberto)}
                            </Text>

                            <View style={styles.divisorHorizontal} />

                            <View style={styles.resumoLinha}>
                                <View style={styles.resumoColuna}>
                                    <View style={styles.iconeRotulo}>
                                        <View style={[styles.miniBadgeIcon, { backgroundColor: cores.sucessoFundo }]}>
                                            <Ionicons name="checkmark" size={12} color={cores.sucesso} />
                                        </View>
                                        <Text style={styles.resumoRotulo}>
                                            {periodoMes ? "Pago no Mês" : "Total Pago"}
                                        </Text>
                                    </View>
                                    <Text style={[styles.resumoValor, { color: cores.sucesso }]}>
                                        {formatarMoeda(totalPago)}
                                    </Text>
                                </View>

                                <View style={styles.divisorVertical} />

                                <View style={styles.resumoColuna}>
                                    <View style={styles.iconeRotulo}>
                                        <View style={[styles.miniBadgeIcon, { backgroundColor: cores.primariaFundo }]}>
                                            <Ionicons name="document-text-outline" size={12} color={cores.primaria} />
                                        </View>
                                        <Text style={styles.resumoRotulo}>Lançamentos</Text>
                                    </View>
                                    <Text style={[styles.resumoValor, { color: cores.texto }]}>
                                        {cobrancasPorCategoria.length} {cobrancasPorCategoria.length === 1 ? "cobrança" : "cobranças"}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtrosScroll}>
                            <View style={[styles.filtrosLinha, { marginBottom: 0 }]}>
                                {(
                                    [
                                        { id: "todas", rotulo: `Todas (${cobrancasUnificadasPeriodo.length})` },
                                        { id: "condominio", rotulo: `Condomínio (${qtdCondominio})` },
                                        { id: "proprietario", rotulo: `Proprietário (${qtdProprietario})` },
                                    ] as const
                                ).map((cat) => (
                                    <TouchableOpacity
                                        key={cat.id}
                                        style={[styles.chip, filtroCategoria === cat.id && styles.chipAtivo]}
                                        onPress={() => setFiltroCategoria(cat.id)}
                                    >
                                        <Text style={[styles.chipTexto, filtroCategoria === cat.id && styles.chipTextoAtivo]}>
                                            {cat.rotulo}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>

                        <View style={styles.filtrosLinha}>
                            <TouchableOpacity
                                style={[styles.chip, filtroStatus === "todos" && styles.chipAtivo]}
                                onPress={() => setFiltroStatus("todos")}
                            >
                                <Text style={[styles.chipTexto, filtroStatus === "todos" && styles.chipTextoAtivo]}>
                                    Todos
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.chip, filtroStatus === "pendentes" && styles.chipAtivo]}
                                onPress={() => setFiltroStatus("pendentes")}
                            >
                                <Text style={[styles.chipTexto, filtroStatus === "pendentes" && styles.chipTextoAtivo]}>
                                    Em Aberto
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.chip, filtroStatus === "pagos" && styles.chipAtivo]}
                                onPress={() => setFiltroStatus("pagos")}
                            >
                                <Text style={[styles.chipTexto, filtroStatus === "pagos" && styles.chipTextoAtivo]}>
                                    Pagos
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.cardLista}>
                            <Text style={styles.listaTitulo}>
                                {filtroCategoria === "condominio"
                                    ? "Taxas do Condomínio"
                                    : filtroCategoria === "proprietario"
                                    ? "Cobranças do Proprietário"
                                    : "Cobranças da Unidade"}
                            </Text>

                            {cobrancasFiltradas.length === 0 ? (
                                <View style={styles.estadoVazio}>
                                    <Ionicons name="checkmark-circle-outline" size={38} color={cores.borda} />
                                    <Text style={styles.estadoVazioTitulo}>Nenhuma cobrança encontrada</Text>
                                    <Text style={styles.estadoVazioSub}>
                                        Não há cobranças registradas para este filtro no período selecionado.
                                    </Text>
                                </View>
                            ) : (
                                cobrancasFiltradas.map((item, index) => {
                                    const isPago = item.statusNormalizado === "pago";
                                    const isAtrasado = item.statusNormalizado === "atrasado";
                                    const isCancelado = item.statusNormalizado === "cancelado";
                                    const isProprietario = item.origem === "proprietario";

                                    let badgeBg = cores.sucessoFundo;
                                    let badgeColor = cores.sucesso;
                                    let statusNome = "Pago";

                                    if (isCancelado) {
                                        badgeBg = cores.neutroBadgeFundo;
                                        badgeColor = cores.neutroBadge;
                                        statusNome = "Cancelada";
                                    } else if (isAtrasado) {
                                        badgeBg = cores.erroFundo;
                                        badgeColor = cores.erro;
                                        statusNome = "Atrasado";
                                    } else if (!isPago) {
                                        badgeBg = cores.avisoFundo;
                                        badgeColor = cores.aviso;
                                        statusNome = "Pendente";
                                    }

                                    return (
                                        <TouchableOpacity
                                            key={`${item.origem}-${item.id}`}
                                            style={[styles.itemLinha, index === 0 && { borderTopWidth: 0 }]}
                                            activeOpacity={0.7}
                                            onPress={() => {
                                                setCodigoCopiado(false);
                                                setCobrancaSelecionada(item);
                                            }}
                                        >
                                            <View
                                                style={[
                                                    styles.itemIconeContainer,
                                                    isProprietario && { backgroundColor: cores.avisoFundoClaro }
                                                ]}
                                            >
                                                <Ionicons
                                                    name={
                                                        isPago
                                                            ? "checkmark-done-outline"
                                                            : isProprietario
                                                            ? "key-outline"
                                                            : "barcode-outline"
                                                    }
                                                    size={20}
                                                    color={
                                                        isAtrasado
                                                            ? cores.erro
                                                            : isProprietario
                                                            ? cores.aviso
                                                            : cores.primaria
                                                    }
                                                />
                                            </View>

                                            <View style={styles.itemInfo}>
                                                <View style={styles.itemTituloLinha}>
                                                    <Text style={[styles.itemTitulo, styles.itemTituloFlex]} numberOfLines={1}>
                                                        {item.titulo}
                                                    </Text>
                                                    <View
                                                        style={[
                                                            styles.categoriaBadge,
                                                            isProprietario ? styles.categoriaBadgeProprietario : styles.categoriaBadgeCondominio
                                                        ]}
                                                    >
                                                        <Text
                                                            style={[
                                                                styles.categoriaBadgeTexto,
                                                                { color: isProprietario ? cores.aviso : cores.primaria }
                                                            ]}
                                                        >
                                                            {isProprietario ? "Proprietário" : "Condomínio"}
                                                        </Text>
                                                    </View>
                                                </View>
                                                <Text style={styles.itemSubtitulo} numberOfLines={1}>
                                                    {item.subtitulo}
                                                </Text>
                                            </View>

                                            <View style={styles.itemValorContainer}>
                                                <Text style={styles.itemValor}>{formatarMoeda(item.valor)}</Text>
                                                <View style={[styles.statusBadge, { backgroundColor: badgeBg }]}>
                                                    <Text style={[styles.statusBadgeTexto, { color: badgeColor }]}>
                                                        {statusNome}
                                                    </Text>
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    );
                                })
                            )}
                        </View>
                    </>
                )}

                {abaAtiva === "prestacao_contas" && (
                    <>
                        <View style={styles.bannerTransparencia}>
                            <Ionicons name="information-circle-outline" size={18} color={cores.primaria} />
                            <Text style={styles.bannerTransparenciaTexto}>
                                Acompanhe como os recursos do condomínio estão sendo aplicados neste mês.
                            </Text>
                        </View>

                        <View style={styles.kpiLinha}>
                            <View style={styles.kpiCard}>
                                <Text style={styles.kpiLabel}>Saldo em Caixa</Text>
                                <Text style={[styles.kpiValor, { color: cores.primaria }]}>
                                    {formatarMoeda(resumoCondominio?.saldo_mes)}
                                </Text>
                                <Text style={styles.kpiSub}>
                                    {periodoMes ? "Consolidado do mês" : "Resumo do mês atual"}
                                </Text>
                            </View>

                            <View style={styles.kpiCard}>
                                <Text style={styles.kpiLabel}>Despesas Pagas</Text>
                                <Text style={[styles.kpiValor, { color: cores.erro }]}>
                                    {formatarMoeda(resumoCondominio?.despesas_pagas)}
                                </Text>
                                <Text style={styles.kpiSub}>
                                    Entradas: {formatarMoeda(resumoCondominio?.receitas_pagas)}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.cardLista}>
                            <Text style={styles.listaTitulo}>Despesas do Condomínio no Período</Text>

                            {despesasCondominio.length === 0 ? (
                                <View style={styles.estadoVazio}>
                                    <Ionicons name="document-outline" size={36} color={cores.borda} />
                                    <Text style={styles.estadoVazioTitulo}>Nenhuma despesa registrada</Text>
                                    <Text style={styles.estadoVazioSub}>
                                        A administração ainda não lançou despesas para este mês.
                                    </Text>
                                </View>
                            ) : (
                                despesasCondominio.map((item, index) => {
                                    const isPago = item.status === "pago";
                                    const iconeNome = obterIconeCategoria(item.categoria_nome);

                                    return (
                                        <View
                                            key={item.id}
                                            style={[styles.itemLinha, index === 0 && { borderTopWidth: 0 }]}
                                        >
                                            <View style={styles.itemIconeContainer}>
                                                <Ionicons name={iconeNome} size={20} color={cores.primaria} />
                                            </View>

                                            <View style={styles.itemInfo}>
                                                <Text style={styles.itemTitulo} numberOfLines={1}>
                                                    {item.descricao}
                                                </Text>
                                                <Text style={styles.itemSubtitulo}>
                                                    {item.categoria_nome} • Venc. {formatarDataIso(item.data_vencimento)}
                                                </Text>
                                            </View>

                                            <View style={styles.itemValorContainer}>
                                                <Text style={styles.itemValor}>{formatarMoeda(item.valor)}</Text>
                                                <View
                                                    style={[
                                                        styles.statusBadge,
                                                        { backgroundColor: isPago ? cores.sucessoFundo : cores.avisoFundo }
                                                    ]}
                                                >
                                                    <Text
                                                        style={[
                                                            styles.statusBadgeTexto,
                                                            { color: isPago ? cores.sucesso : cores.aviso }
                                                        ]}
                                                    >
                                                        {isPago ? "Pago" : "Previsto"}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    );
                                })
                            )}
                        </View>
                    </>
                )}
            </ScrollView>

            <Modal
                visible={!!cobrancaSelecionada}
                transparent
                animationType="fade"
                onRequestClose={() => setCobrancaSelecionada(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitulo}>Detalhes da Cobrança</Text>
                            <TouchableOpacity onPress={() => setCobrancaSelecionada(null)}>
                                <Ionicons name="close" size={22} color={cores.textoSuave} />
                            </TouchableOpacity>
                        </View>

                        {cobrancaSelecionada && (
                            <>
                                <View style={styles.modalValorBox}>
                                    <Text style={styles.modalCategoria}>
                                        {cobrancaSelecionada.origem === "proprietario"
                                            ? "Cobrança do Proprietário"
                                            : cobrancaSelecionada.original.categoria_nome}
                                    </Text>
                                    <Text style={styles.modalValor}>
                                        {formatarMoeda(cobrancaSelecionada.valor)}
                                    </Text>
                                </View>

                                {cobrancaSelecionada.origem === "condominio" ? (
                                    <>
                                        <View style={styles.modalLinhaInfo}>
                                            <Text style={styles.modalRotulo}>Unidade</Text>
                                            <Text style={styles.modalDado}>
                                                {cobrancaSelecionada.original.unidade} - {cobrancaSelecionada.original.bloco}
                                            </Text>
                                        </View>

                                        <View style={styles.modalLinhaInfo}>
                                            <Text style={styles.modalRotulo}>Vencimento</Text>
                                            <Text style={styles.modalDado}>
                                                {formatarDataIso(cobrancaSelecionada.dataVencimento)}
                                            </Text>
                                        </View>

                                        <View style={styles.modalLinhaInfo}>
                                            <Text style={styles.modalRotulo}>Situação</Text>
                                            <Text
                                                style={[
                                                    styles.modalDado,
                                                    {
                                                        color:
                                                            cobrancaSelecionada.statusNormalizado === "pago"
                                                                ? cores.sucesso
                                                                : cobrancaSelecionada.statusNormalizado === "atrasado"
                                                                ? cores.erro
                                                                : cores.aviso
                                                    }
                                                ]}
                                            >
                                                {cobrancaSelecionada.statusNormalizado === "pago"
                                                    ? "Pagamento confirmado"
                                                    : cobrancaSelecionada.statusNormalizado === "atrasado"
                                                    ? "Em atraso"
                                                    : "Aguardando pagamento"}
                                            </Text>
                                        </View>

                                        {cobrancaSelecionada.statusNormalizado !== "pago" ? (
                                            <TouchableOpacity
                                                style={styles.botaoCopiarCodigo}
                                                activeOpacity={0.8}
                                                onPress={() => handleCopiarCodigoPagamento(cobrancaSelecionada.original)}
                                            >
                                                <Ionicons
                                                    name={codigoCopiado ? "checkmark-circle" : "copy-outline"}
                                                    size={18}
                                                    color={cores.branco}
                                                />
                                                <Text style={styles.botaoCopiarCodigoTexto}>
                                                    {codigoCopiado
                                                        ? "Código copiado para a área de transferência!"
                                                        : "Copiar Código PIX / Pagamento"}
                                                </Text>
                                            </TouchableOpacity>
                                        ) : (
                                            <View style={styles.avisoQuitado}>
                                                <Ionicons name="checkmark-circle" size={18} color={cores.sucesso} />
                                                <Text style={styles.avisoQuitadoTexto}>
                                                    Esta taxa já foi baixada pela administração.
                                                </Text>
                                            </View>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <View style={styles.modalLinhaInfo}>
                                            <Text style={styles.modalRotulo}>Descrição</Text>
                                            <Text style={styles.modalDado}>
                                                {cobrancaSelecionada.original.descricao}
                                            </Text>
                                        </View>

                                        <View style={styles.modalLinhaInfo}>
                                            <Text style={styles.modalRotulo}>Emitida por</Text>
                                            <Text style={styles.modalDado}>
                                                {cobrancaSelecionada.original.emissor}
                                            </Text>
                                        </View>

                                        <View style={styles.modalLinhaInfo}>
                                            <Text style={styles.modalRotulo}>Unidade</Text>
                                            <Text style={styles.modalDado}>
                                                {cobrancaSelecionada.original.unidade}
                                            </Text>
                                        </View>

                                        <View style={styles.modalLinhaInfo}>
                                            <Text style={styles.modalRotulo}>Vencimento</Text>
                                            <Text style={styles.modalDado}>
                                                {formatarDataIso(cobrancaSelecionada.dataVencimento)}
                                            </Text>
                                        </View>

                                        {cobrancaSelecionada.original.referencia ? (
                                            <View style={styles.modalLinhaInfo}>
                                                <Text style={styles.modalRotulo}>Referência</Text>
                                                <Text style={styles.modalDado}>
                                                    {cobrancaSelecionada.original.referencia}
                                                </Text>
                                            </View>
                                        ) : null}

                                        {cobrancaSelecionada.original.data_pagamento ? (
                                            <View style={styles.modalLinhaInfo}>
                                                <Text style={styles.modalRotulo}>Pagamento</Text>
                                                <Text style={[styles.modalDado, { color: cores.sucesso }]}>
                                                    {formatarDataIso(cobrancaSelecionada.original.data_pagamento)}
                                                    {cobrancaSelecionada.original.forma_pagamento
                                                        ? ` · ${FORMAS_PAGAMENTO[cobrancaSelecionada.original.forma_pagamento] ?? cobrancaSelecionada.original.forma_pagamento}`
                                                        : ""}
                                                </Text>
                                            </View>
                                        ) : null}

                                        <View style={styles.modalLinhaInfo}>
                                            <Text style={styles.modalRotulo}>Situação</Text>
                                            <Text
                                                style={[
                                                    styles.modalDado,
                                                    {
                                                        color:
                                                            cobrancaSelecionada.statusNormalizado === "pago"
                                                                ? cores.sucesso
                                                                : cobrancaSelecionada.statusNormalizado === "atrasado"
                                                                ? cores.erro
                                                                : cobrancaSelecionada.statusNormalizado === "cancelado"
                                                                ? cores.neutroBadge
                                                                : cores.aviso
                                                    }
                                                ]}
                                            >
                                                {cobrancaSelecionada.statusNormalizado === "pago"
                                                    ? "Pagamento confirmado"
                                                    : cobrancaSelecionada.statusNormalizado === "atrasado"
                                                    ? "Em atraso"
                                                    : cobrancaSelecionada.statusNormalizado === "cancelado"
                                                    ? "Cancelada"
                                                    : "Aguardando pagamento"}
                                            </Text>
                                        </View>

                                        {cobrancaSelecionada.original.motivo_cancelamento ? (
                                            <View style={styles.modalBlocoTexto}>
                                                <Text style={styles.modalRotulo}>Motivo do cancelamento</Text>
                                                <Text style={styles.modalTextoAdicional}>
                                                    {cobrancaSelecionada.original.motivo_cancelamento}
                                                </Text>
                                            </View>
                                        ) : null}

                                        {cobrancaSelecionada.original.observacao ? (
                                            <View style={styles.modalBlocoTexto}>
                                                <Text style={styles.modalRotulo}>Observação</Text>
                                                <Text style={styles.modalTextoAdicional}>
                                                    {cobrancaSelecionada.original.observacao}
                                                </Text>
                                            </View>
                                        ) : null}
                                    </>
                                )}
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </>
    );
}

const criarEstilos = (cores: PaletaTema) =>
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
            fontSize: 14,
            color: cores.textoSuave,
        },
        conteudo: {
            padding: 16,
            paddingBottom: 48,
        },
        header: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10,
            marginBottom: 16,
        },
        headerTexto: {
            flex: 1,
            minWidth: 160,
        },
        headerAcoes: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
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
        seletorMes: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 10,
            paddingVertical: 6,
            gap: 6,
        },
        mesTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.texto,
        },
        cardPrincipal: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 18,
            marginBottom: 14,
            elevation: 2,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
        },
        cardPrincipalTopo: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 6,
        },
        cardPrincipalLabel: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSuave,
        },
        badgeSituacao: {
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 8,
        },
        badgeSituacaoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 10.5,
        },
        cardPrincipalValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 30,
        },
        divisorHorizontal: {
            height: 1,
            backgroundColor: cores.bordaSutil,
            marginVertical: 14,
        },
        resumoLinha: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
        },
        resumoColuna: {
            flex: 1,
        },
        divisorVertical: {
            width: 1,
            height: 36,
            backgroundColor: cores.bordaSutil,
            marginHorizontal: 12,
        },
        iconeRotulo: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginBottom: 4,
        },
        miniBadgeIcon: {
            width: 18,
            height: 18,
            borderRadius: 9,
            justifyContent: "center",
            alignItems: "center",
        },
        resumoRotulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
        },
        resumoValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 14.5,
        },
        containerAbas: {
            flexDirection: "row",
            backgroundColor: cores.abasFundo,
            borderRadius: 12,
            padding: 4,
            marginBottom: 14,
            gap: 4,
        },
        abaItem: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 10,
            paddingHorizontal: 10,
            borderRadius: 8,
            gap: 6,
        },
        filtrosScroll: {
            marginBottom: 8,
        },
        abaItemAtiva: {
            backgroundColor: cores.superficie,
            elevation: 1,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.08,
            shadowRadius: 2,
        },
        abaTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSuave,
        },
        abaTextoAtivo: {
            fontFamily: "Inter_700Bold",
            color: cores.primaria,
        },
        filtrosLinha: {
            flexDirection: "row",
            gap: 8,
            marginBottom: 14,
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
        bannerTransparencia: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: cores.superficieDestaque,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 12,
            padding: 12,
            marginBottom: 12,
        },
        bannerTransparenciaTexto: {
            flex: 1,
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.texto,
        },
        kpiLinha: {
            flexDirection: "row",
            gap: 10,
            marginBottom: 14,
        },
        kpiCard: {
            flex: 1,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 16,
            padding: 12,
            elevation: 1,
        },
        kpiLabel: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.textoSuave,
            marginBottom: 2,
        },
        kpiValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 18,
        },
        kpiSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 10.5,
            color: cores.textoSuave,
            marginTop: 2,
        },
        cardLista: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 16,
            elevation: 2,
        },
        listaTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
            color: cores.texto,
            marginBottom: 12,
        },
        itemLinha: {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 12,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },
        itemIconeContainer: {
            width: 38,
            height: 38,
            borderRadius: 10,
            backgroundColor: cores.superficieSutil,
            justifyContent: "center",
            alignItems: "center",
            marginRight: 10,
        },
        itemInfo: {
            flex: 1,
            marginRight: 8,
        },
        itemTituloLinha: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginBottom: 2,
        },
        itemTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
        },
        itemTituloFlex: {
            flexShrink: 1,
        },
        categoriaBadge: {
            paddingHorizontal: 6,
            paddingVertical: 2,
            borderRadius: 6,
        },
        categoriaBadgeCondominio: {
            backgroundColor: cores.primariaFundo,
        },
        categoriaBadgeProprietario: {
            backgroundColor: cores.avisoFundoClaro,
        },
        categoriaBadgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 9.5,
        },
        itemSubtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
        },
        itemValorContainer: {
            alignItems: "flex-end",
        },
        itemValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
            color: cores.texto,
            marginBottom: 4,
        },
        statusBadge: {
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 6,
        },
        statusBadgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 10.5,
        },
        estadoVazio: {
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 32,
            gap: 8,
        },
        estadoVazioTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 14,
            color: cores.texto,
            marginTop: 4,
        },
        estadoVazioSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            textAlign: "center",
            paddingHorizontal: 20,
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: cores.overlay,
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
        },
        modalCard: {
            width: "100%",
            maxWidth: 420,
            backgroundColor: cores.superficie,
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: cores.borda,
        },
        modalHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
        },
        modalTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 16,
            color: cores.texto,
        },
        modalValorBox: {
            backgroundColor: cores.fundo,
            borderRadius: 14,
            padding: 14,
            alignItems: "center",
            marginBottom: 16,
            borderWidth: 1,
            borderColor: cores.bordaSutil,
        },
        modalCategoria: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSuave,
            marginBottom: 4,
        },
        modalValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 26,
            color: cores.primaria,
        },
        modalLinhaInfo: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: cores.bordaSutil,
        },
        modalRotulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.textoSuave,
            flexShrink: 0,
        },
        modalDado: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
            flex: 1,
            flexShrink: 1,
            textAlign: "right",
        },
        modalBlocoTexto: {
            paddingTop: 10,
            gap: 4,
        },
        modalTextoAdicional: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.texto,
            lineHeight: 18,
        },
        botaoCopiarCodigo: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.primaria,
            borderRadius: 12,
            paddingVertical: 13,
            gap: 8,
            marginTop: 18,
        },
        botaoCopiarCodigoTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.branco,
        },
        avisoQuitado: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.sucessoFundo,
            borderRadius: 12,
            padding: 12,
            gap: 8,
            marginTop: 18,
        },
        avisoQuitadoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.sucesso,
        },
    });