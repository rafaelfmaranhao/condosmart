import React, { useState, useEffect, useCallback } from "react";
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
import { useRouter } from "expo-router";
import { useAuth } from "../auth/AuthContext";
import { 
    getResumoFinanceiro, 
    listarDespesas, 
    listarCobrancas, 
    listarCategorias, 
    registrarPagamentoDespesa,
    registrarPagamentoCobranca,
    ResumoFinanceiro,
    DespesaItem,
    CobrancaItem,
    CategoriaItem
} from "@/services/financeiroService";
import { BlocoItem, obterEstruturaCondominio } from "@/services/unidadeService";
import { ModalNovaDespesa } from "@/components/ModalNovaDespesa";
import { ModalDetalhesFinanceiro } from "@/components/ModalDetalhesFinanceiro";
import { ModalAdicionarSaldo } from "@/components/ModalAdicionarSaldo";
import { ModalNovaCobranca } from "@/components/ModalNovaCobranca";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

const NOMES_MESES = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export function FinancasSindico() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario } = useAuth();
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;

    const [periodoMes, setPeriodoMes] = useState<{ mes: number; ano: number } | null>(() => {
        const hoje = new Date();
        return { mes: hoje.getMonth() + 1, ano: hoje.getFullYear() };
    });

    const [abaAtiva, setAbaAtiva] = useState<"despesas" | "cobrancas">("despesas");
    const [filtroStatus, setFiltroStatus] = useState<"todos" | "pendentes" | "pagos">("todos");

    const [resumo, setResumo] = useState<ResumoFinanceiro | null>(null);
    const [despesas, setDespesas] = useState<DespesaItem[]>([]);
    const [cobrancas, setCobrancas] = useState<CobrancaItem[]>([]);
    const [categorias, setCategorias] = useState<CategoriaItem[]>([]);
    const [blocos, setBlocos] = useState<BlocoItem[]>([]);

    const [carregando, setCarregando] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);

    const [modalNovaDespesaVisivel, setModalNovaDespesaVisivel] = useState(false);
    const [modalNovaCobrancaVisivel, setModalNovaCobrancaVisivel] = useState(false);
    const [modalAdicionarSaldoVisivel, setModalAdicionarSaldoVisivel] = useState(false);

    const [itemFinanceiroSelecionado, setItemFinanceiroSelecionado] = useState<{
        tipo: "despesa" | "cobranca";
        item: DespesaItem | CobrancaItem;
    } | null>(null);

    const carregarDadosFinanceiros = useCallback(async (isRefresh = false) => {
        if (!usuario?.condominioId) return;

        if (isRefresh) {
            setRefreshing(true);
        } else {
            setCarregando(true);
        }

        try {
            const paramsPeriodo = periodoMes ? { mes: periodoMes.mes, ano: periodoMes.ano } : undefined;
            const [resumoRes, despesasRes, cobrancasRes, categoriasRes, estruturaRes] = await Promise.all([
                getResumoFinanceiro(usuario.condominioId, periodoMes?.mes, periodoMes?.ano),
                listarDespesas(usuario.condominioId, paramsPeriodo),
                listarCobrancas(usuario.condominioId, paramsPeriodo),
                listarCategorias(),
                obterEstruturaCondominio(usuario.condominioId)
            ]);

            setResumo(resumoRes);
            setDespesas(despesasRes || []);
            setCobrancas(cobrancasRes || []);
            setCategorias(categoriasRes || []);
            setBlocos(estruturaRes || []);
        } catch (error) {
            console.error("Erro ao buscar dados financeiros:", error);
        } finally {
            setCarregando(false);
            setRefreshing(false);
        }
    }, [usuario?.condominioId, periodoMes]);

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

    function confirmarPagamentoDespesa(item: DespesaItem) {
        setItemFinanceiroSelecionado({ tipo: "despesa", item });
    }

    function confirmarPagamentoCobranca(item: CobrancaItem) {
        setItemFinanceiroSelecionado({ tipo: "cobranca", item });
    }

    async function handleConfirmarPagamento(id: string) {
        if (!itemFinanceiroSelecionado) return;
        if (itemFinanceiroSelecionado.tipo === "despesa") {
            await registrarPagamentoDespesa(id);
        } else {
            await registrarPagamentoCobranca(id);
        }
        await carregarDadosFinanceiros(true);
    }

    function formatarMoeda(valor?: number | null) {
        const num = valor ?? 0;
        return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function formatarDataIso(dataIso: string) {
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

    const despesasFiltradas = despesas.filter(item => {
        if (filtroStatus === "pendentes") return item.status === "pendente";
        if (filtroStatus === "pagos") return item.status === "pago";
        return true;
    });

    const cobrancasFiltradas = cobrancas.filter(item => {
        if (filtroStatus === "pendentes") return item.status === "pendente" || item.status === "atrasado";
        if (filtroStatus === "pagos") return item.status === "pago";
        return true;
    });

    if (carregando && !refreshing) {
        return (
            <View style={[styles.container, styles.loadingCenter]}>
                <ActivityIndicator size="large" color={cores.primaria} />
                <Text style={styles.loadingTexto}>Carregando finanças...</Text>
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
                        onRefresh={() => carregarDadosFinanceiros(true)}
                        colors={[cores.primaria]}
                        tintColor={cores.primaria}
                    />
                }
            >
                {/* Header com Seletor de Mês Dinâmico */}
                <View style={styles.header}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={styles.titulo}>Finanças</Text>
                        <Text style={styles.subtitulo}>Gestão financeira e fluxo de caixa</Text>
                    </View>
                    <View style={styles.headerDireita}>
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

                {/* Card Saldo e Fluxo de Caixa do Mês */}
                <View style={styles.cardSaldo}>
                    <Text style={styles.cardSaldoLabel}>
                        {periodoMes ? "Saldo em Caixa do Condomínio" : "Saldo em Caixa (Mês Atual)"}
                    </Text>
                    <Text style={styles.cardSaldoValor}>
                        {formatarMoeda(resumo?.saldo_mes)}
                    </Text>

                    <View style={styles.saldoDivisor} />

                    <View style={styles.resumoLinha}>
                        {/* Receitas pagas */}
                        <View style={styles.resumoColuna}>
                            <View style={styles.iconeRotulo}>
                                <View style={[styles.miniBadgeIcon, { backgroundColor: cores.sucessoFundo }]}>
                                    <Ionicons name="arrow-up" size={12} color={cores.sucesso} />
                                </View>
                                <Text style={styles.resumoRotulo}>Entradas (Pagas)</Text>
                            </View>
                            <Text style={[styles.resumoValor, { color: cores.sucesso }]}>
                                + {formatarMoeda(resumo?.receitas_pagas)}
                            </Text>
                        </View>

                        <View style={styles.divisorVertical} />

                        {/* Despesas pagas */}
                        <View style={styles.resumoColuna}>
                            <View style={styles.iconeRotulo}>
                                <View style={[styles.miniBadgeIcon, { backgroundColor: cores.erroFundo }]}>
                                    <Ionicons name="arrow-down" size={12} color={cores.erro} />
                                </View>
                                <Text style={styles.resumoRotulo}>Saídas (Pagas)</Text>
                            </View>
                            <Text style={[styles.resumoValor, { color: cores.erro }]}>
                                - {formatarMoeda(resumo?.despesas_pagas)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Indicadores / KPIs */}
                <View style={styles.kpiLinha}>
                    <View style={styles.kpiCard}>
                        <Text style={styles.kpiLabel}>Inadimplência</Text>
                        <Text style={[styles.kpiValor, { color: cores.erro }]}>
                            {resumo?.inadimplencia.taxa_percentual.toFixed(1) ?? "0.0"}%
                        </Text>
                        <Text style={styles.kpiSub}>
                            {resumo?.inadimplencia.unidades_atrasadas ?? 0} {resumo?.inadimplencia.unidades_atrasadas === 1 ? "unidade em atraso" : "unidades em atraso"}
                        </Text>
                    </View>

                    <View style={styles.kpiCard}>
                        <Text style={styles.kpiLabel}>
                            {periodoMes ? "A Pagar no Mês" : "Total a Pagar"}
                        </Text>
                        <Text style={[styles.kpiValor, { color: cores.aviso }]}>
                            {formatarMoeda(
                                periodoMes
                                    ? resumo?.despesas_pendentes
                                    : despesas
                                          .filter(d => d.status === "pendente")
                                          .reduce((acc, d) => acc + Number(d.valor || 0), 0)
                            )}
                        </Text>
                        <Text style={styles.kpiSub}>
                            {despesas.filter(d => d.status === "pendente").length} contas pendentes
                        </Text>
                    </View>
                </View>

                {/* Banner de Acesso aos Relatórios Financeiros */}
                <TouchableOpacity 
                    style={styles.bannerRelatorios}
                    activeOpacity={0.8}
                    onPress={() => router.push("/sindico/relatorios")}
                >
                    <View style={styles.bannerRelatoriosEsquerda}>
                        <View style={styles.bannerRelatoriosIcone}>
                            <Ionicons name="stats-chart" size={18} color={cores.primaria} />
                        </View>
                        <View>
                            <Text style={styles.bannerRelatoriosTitulo}>Relatórios Financeiros & Balancete</Text>
                            <Text style={styles.bannerRelatoriosSub}>Demonstrativo, fluxo por data e inadimplência</Text>
                        </View>
                    </View>
                    <View style={styles.bannerRelatoriosDireita}>
                        <Text style={styles.bannerRelatoriosLink}>Abrir</Text>
                        <Ionicons name="chevron-forward" size={16} color={cores.primaria} />
                    </View>
                </TouchableOpacity>

                {/* Botões de Ação */}
                <View style={styles.botoesAcao}>
                    <TouchableOpacity 
                        style={styles.botaoPrincipal} 
                        activeOpacity={0.8}
                        onPress={() => setModalNovaDespesaVisivel(true)}
                    >
                        <Ionicons name="add" size={18} color={cores.branco} />
                        <Text style={styles.botaoPrincipalTexto}>Lançar Despesa</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={styles.botaoSecundario} 
                        activeOpacity={0.8}
                        onPress={() => setModalNovaCobrancaVisivel(true)}
                    >
                        <Ionicons name="receipt-outline" size={17} color={cores.primaria} />
                        <Text style={styles.botaoSecundarioTexto}>Gerar Taxas</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={styles.botaoAdicionarSaldo} 
                        activeOpacity={0.8}
                        onPress={() => setModalAdicionarSaldoVisivel(true)}
                    >
                        <Ionicons name="add-circle-outline" size={18} color={cores.sucesso} />
                        <Text style={styles.botaoAdicionarSaldoTexto}>Adicionar Saldo</Text>
                    </TouchableOpacity>
                </View>

                {/* Seletor de Abas */}
                <View style={styles.containerAbas}>
                    <TouchableOpacity 
                        style={[styles.abaItem, abaAtiva === "despesas" && styles.abaItemAtiva]}
                        onPress={() => setAbaAtiva("despesas")}
                        activeOpacity={0.7}
                    >
                        <Ionicons 
                            name="arrow-down-circle-outline" 
                            size={16} 
                            color={abaAtiva === "despesas" ? cores.primaria : cores.textoSuave} 
                        />
                        <Text style={[styles.abaTexto, abaAtiva === "despesas" && styles.abaTextoAtivo]}>
                            Contas a Pagar ({despesas.length})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.abaItem, abaAtiva === "cobrancas" && styles.abaItemAtiva]}
                        onPress={() => setAbaAtiva("cobrancas")}
                        activeOpacity={0.7}
                    >
                        <Ionicons 
                            name="people-outline" 
                            size={16} 
                            color={abaAtiva === "cobrancas" ? cores.primaria : cores.textoSuave} 
                        />
                        <Text style={[styles.abaTexto, abaAtiva === "cobrancas" && styles.abaTextoAtivo]}>
                            Contas a Receber ({cobrancas.length})
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Chips de Filtro */}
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
                            Pendentes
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

                {/* Conteúdo Aba Despesas */}
                {abaAtiva === "despesas" && (
                    <View style={styles.cardLista}>
                        <Text style={styles.listaTitulo}>Contas a Pagar do Condomínio</Text>
                        
                        {despesasFiltradas.length === 0 ? (
                            <View style={styles.estadoVazio}>
                                <Ionicons name="receipt-outline" size={36} color={cores.borda} />
                                <Text style={styles.estadoVazioTitulo}>Nenhuma despesa para este período</Text>
                                <Text style={styles.estadoVazioSub}>
                                    Toque em "Nova Despesa" acima para lançar uma nova conta do condomínio.
                                </Text>
                            </View>
                        ) : (
                            despesasFiltradas.map((item, index) => {
                                const isPago = item.status === "pago";
                                const iconeNome = obterIconeCategoria(item.categoria_nome);

                                return (
                                    <TouchableOpacity 
                                        key={item.id} 
                                        style={[
                                            styles.itemLinha, 
                                            index === 0 && { borderTopWidth: 0 }
                                        ]}
                                        activeOpacity={0.7}
                                        onPress={() => confirmarPagamentoDespesa(item)}
                                    >
                                        <View style={styles.itemIconeContainer}>
                                            <Ionicons name={iconeNome} size={20} color={cores.primaria} />
                                        </View>

                                        <View style={styles.itemInfo}>
                                            <Text style={styles.itemTitulo} numberOfLines={1}>{item.descricao}</Text>
                                            <Text style={styles.itemSubtitulo}>
                                                {item.categoria_nome} • Vence {formatarDataIso(item.data_vencimento)}
                                            </Text>
                                        </View>

                                        <View style={styles.itemValorContainer}>
                                            <Text style={styles.itemValor}>{formatarMoeda(item.valor)}</Text>
                                            <View style={[
                                                styles.statusBadge, 
                                                { backgroundColor: isPago ? cores.sucessoFundo : cores.avisoFundo }
                                            ]}>
                                                <Text style={[
                                                    styles.statusBadgeTexto, 
                                                    { color: isPago ? cores.sucesso : cores.aviso }
                                                ]}>
                                                    {isPago ? "Pago" : "A Pagar"}
                                                </Text>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })
                        )}
                    </View>
                )}

                {/* Conteúdo Aba Cobranças */}
                {abaAtiva === "cobrancas" && (
                    <View style={styles.cardLista}>
                        <Text style={styles.listaTitulo}>Taxas das Unidades / Moradores</Text>
                        
                        {cobrancasFiltradas.length === 0 ? (
                            <View style={styles.estadoVazio}>
                                <Ionicons name="people-outline" size={36} color={cores.borda} />
                                <Text style={styles.estadoVazioTitulo}>Nenhuma cobrança encontrada</Text>
                                <Text style={styles.estadoVazioSub}>
                                    Toque em "Gerar Taxas" acima para lançar as taxas condominiais das unidades.
                                </Text>
                            </View>
                        ) : (
                            cobrancasFiltradas.map((item, index) => {
                                const isPago = item.status === "pago";
                                const isAtrasado = item.status === "atrasado";

                                let badgeBg = cores.sucessoFundo;
                                let badgeColor = cores.sucesso;
                                let statusNome = "Pago";

                                if (isAtrasado) {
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
                                        key={item.id} 
                                        style={[
                                            styles.itemLinha, 
                                            index === 0 && { borderTopWidth: 0 }
                                        ]}
                                        activeOpacity={0.7}
                                        onPress={() => confirmarPagamentoCobranca(item)}
                                    >
                                        <View style={[styles.itemIconeContainer, { backgroundColor: cores.primariaFundo }]}>
                                            <Ionicons name="home-outline" size={18} color={cores.primaria} />
                                        </View>

                                        <View style={styles.itemInfo}>
                                            <Text style={styles.itemTitulo}>
                                                Unid. {item.unidade} - {item.bloco}
                                            </Text>
                                            <Text style={styles.itemSubtitulo}>
                                                {item.categoria_nome} • {item.morador} • Vence {formatarDataIso(item.data_vencimento)}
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
                )}
            </ScrollView>

            {/* Modal de Nova Despesa */}
            {usuario?.condominioId && (
                <ModalNovaDespesa
                    visivel={modalNovaDespesaVisivel}
                    onFechar={() => setModalNovaDespesaVisivel(false)}
                    onCadastrada={() => carregarDadosFinanceiros(true)}
                    condominioId={usuario.condominioId}
                    categorias={categorias.filter(c => c.tipo === "despesa")}
                />
            )}

            {/* Modal de Gerar Taxas / Cobranças das Unidades */}
            {usuario?.condominioId && (
                <ModalNovaCobranca
                    visivel={modalNovaCobrancaVisivel}
                    onFechar={() => setModalNovaCobrancaVisivel(false)}
                    onCadastrada={() => carregarDadosFinanceiros(true)}
                    condominioId={usuario.condominioId}
                    categoriasReceita={categorias.filter(c => c.tipo === "receita")}
                    blocos={blocos}
                />
            )}

            {/* Modal de Adicionar Saldo ao Caixa */}
            {usuario?.condominioId && (
                <ModalAdicionarSaldo
                    visivel={modalAdicionarSaldoVisivel}
                    onFechar={() => setModalAdicionarSaldoVisivel(false)}
                    onSaldoAdicionado={() => carregarDadosFinanceiros(true)}
                    condominioId={usuario.condominioId}
                    categoriasReceita={categorias.filter(c => c.tipo === "receita")}
                />
            )}

            {/* Modal de Detalhes da Despesa / Cobrança */}
            <ModalDetalhesFinanceiro
                visivel={!!itemFinanceiroSelecionado}
                tipo={itemFinanceiroSelecionado?.tipo || "despesa"}
                item={itemFinanceiroSelecionado?.item || null}
                onFechar={() => setItemFinanceiroSelecionado(null)}
                onConfirmarPagamento={handleConfirmarPagamento}
            />
        </>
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
            marginBottom: 16,
            gap: 8,
        },
        headerDireita: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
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
        cardSaldo: {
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
        cardSaldoLabel: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSuave,
            marginBottom: 4,
        },
        cardSaldoValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 30,
            color: cores.primaria,
        },
        saldoDivisor: {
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
            fontSize: 20,
        },
        kpiSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 10.5,
            color: cores.textoSuave,
            marginTop: 2,
        },
        bannerRelatorios: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: cores.primariaFundo,
            borderWidth: 1,
            borderColor: cores.primariaBorda,
            borderRadius: 14,
            padding: 12,
            marginBottom: 14,
            ...(Platform.OS === "web" ? { cursor: "pointer" as any } : {}),
        },
        bannerRelatoriosEsquerda: {
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            flex: 1,
        },
        bannerRelatoriosIcone: {
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: cores.superficie,
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 1,
            borderColor: cores.borda,
        },
        bannerRelatoriosTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.primaria,
        },
        bannerRelatoriosSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: ehEscuro ? cores.primariaTextoSuave : "#5B7A98",
            marginTop: 1,
        },
        bannerRelatoriosDireita: {
            flexDirection: "row",
            alignItems: "center",
            gap: 2,
        },
        bannerRelatoriosLink: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.primaria,
        },
        botoesAcao: {
            flexDirection: "row",
            gap: 8,
            marginBottom: 16,
        },
        botaoPrincipal: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.primaria,
            borderRadius: 10,
            paddingVertical: 11,
            paddingHorizontal: 6,
            gap: 4,
            elevation: 2,
        },
        botaoPrincipalTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 12,
            color: cores.branco,
        },
        botaoSecundario: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.primaria,
            borderRadius: 10,
            paddingVertical: 11,
            paddingHorizontal: 6,
            gap: 4,
        },
        botaoSecundarioTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 12,
            color: cores.primaria,
        },
        botaoAdicionarSaldo: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.sucessoFundo,
            borderWidth: 1,
            borderColor: cores.sucessoBorda,
            borderRadius: 10,
            paddingVertical: 11,
            paddingHorizontal: 6,
            gap: 4,
            elevation: 1,
        },
        botaoAdicionarSaldoTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 12,
            color: cores.sucesso,
        },
        containerAbas: {
            flexDirection: "row",
            backgroundColor: cores.abasFundo,
            borderRadius: 12,
            padding: 4,
            marginBottom: 12,
        },
        abaItem: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 10,
            borderRadius: 8,
            gap: 6,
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
        itemTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
            marginBottom: 2,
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
    });
