import React, { useState, useEffect, useCallback } from "react";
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
    Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { useAuth } from "../auth/AuthContext";
import {
    getResumoFinanceiro,
    listarDespesas,
    listarCobrancas,
    ResumoFinanceiro,
    DespesaItem,
    CobrancaItem
} from "@/services/financeiroService";

const NOMES_MESES = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export function FinancasMorador() {
    const insets = useSafeAreaInsets();
    const { usuario } = useAuth();

    const dataAtual = new Date();
    const [mes, setMes] = useState<number>(dataAtual.getMonth() + 1);
    const [ano, setAno] = useState<number>(dataAtual.getFullYear());

    const [abaAtiva, setAbaAtiva] = useState<"minhas_taxas" | "prestacao_contas">("minhas_taxas");
    const [filtroStatus, setFiltroStatus] = useState<"todos" | "pendentes" | "pagos">("todos");

    const [resumoCondominio, setResumoCondominio] = useState<ResumoFinanceiro | null>(null);
    const [minhasCobrancas, setMinhasCobrancas] = useState<CobrancaItem[]>([]);
    const [despesasCondominio, setDespesasCondominio] = useState<DespesaItem[]>([]);

    const [carregando, setCarregando] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);

    const [cobrancaSelecionada, setCobrancaSelecionada] = useState<CobrancaItem | null>(null);
    const [codigoCopiado, setCodigoCopiado] = useState<boolean>(false);

    const carregarDadosFinanceiros = useCallback(async (isRefresh = false) => {
        if (!usuario?.condominioId) return;

        if (isRefresh) {
            setRefreshing(true);
        } else {
            setCarregando(true);
        }

        try {
            const [resumoRes, cobrancasRes, despesasRes] = await Promise.all([
                getResumoFinanceiro(usuario.condominioId, mes, ano),
                listarCobrancas(usuario.condominioId, { mes, ano }),
                listarDespesas(usuario.condominioId, { mes, ano })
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
            setDespesasCondominio(despesasRes || []);
        } catch (error) {
            console.error("Erro ao buscar dados financeiros do morador:", error);
        } finally {
            setCarregando(false);
            setRefreshing(false);
        }
    }, [usuario?.condominioId, usuario?.usuarioId, usuario?.nome, mes, ano]);

    useEffect(() => {
        carregarDadosFinanceiros();
    }, [carregarDadosFinanceiros]);

    function handleMesAnterior() {
        if (mes === 1) {
            setMes(12);
            setAno(a => a - 1);
        } else {
            setMes(m => m - 1);
        }
    }

    function handleProximoMes() {
        if (mes === 12) {
            setMes(1);
            setAno(a => a + 1);
        } else {
            setMes(m => m + 1);
        }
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

    // Cálculos da unidade do morador no mês selecionado
    const totalEmAberto = minhasCobrancas
        .filter(c => c.status === "pendente" || c.status === "atrasado")
        .reduce((acc, c) => acc + (c.valor || 0), 0);

    const totalPago = minhasCobrancas
        .filter(c => c.status === "pago")
        .reduce((acc, c) => acc + (c.valor || 0), 0);

    const possuiAtraso = minhasCobrancas.some(c => c.status === "atrasado");

    const cobrancasFiltradas = minhasCobrancas.filter(item => {
        if (filtroStatus === "pendentes") return item.status === "pendente" || item.status === "atrasado";
        if (filtroStatus === "pagos") return item.status === "pago";
        return true;
    });

    if (carregando && !refreshing) {
        return (
            <View style={[styles.container, styles.loadingCenter]}>
                <ActivityIndicator size="large" color="#227dc3" />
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
                        onRefresh={() => carregarDadosFinanceiros(true)}
                        colors={["#227dc3"]}
                        tintColor="#227dc3"
                    />
                }
            >
               
                <View style={styles.header}>
                    <View>
                        <Text style={styles.titulo}>Minhas Finanças</Text>
                        <Text style={styles.subtitulo}>Taxas da unidade e transparência</Text>
                    </View>
                    <View style={styles.seletorMes}>
                        <TouchableOpacity onPress={handleMesAnterior} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Ionicons name="chevron-back" size={18} color="#2B2B29" />
                        </TouchableOpacity>
                        <Text style={styles.mesTexto}>
                            {NOMES_MESES[mes - 1]}, {ano}
                        </Text>
                        <TouchableOpacity onPress={handleProximoMes} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Ionicons name="chevron-forward" size={18} color="#2B2B29" />
                        </TouchableOpacity>
                    </View>
                </View>

                
                <View style={styles.cardPrincipal}>
                    <View style={styles.cardPrincipalTopo}>
                        <Text style={styles.cardPrincipalLabel}>Total em Aberto no Mês</Text>
                        <View
                            style={[
                                styles.badgeSituacao,
                                {
                                    backgroundColor: possuiAtraso
                                        ? "#FCE8E8"
                                        : totalEmAberto > 0
                                        ? "#F5EEDE"
                                        : "#E8F5E9"
                                }
                            ]}
                        >
                            <Text
                                style={[
                                    styles.badgeSituacaoTexto,
                                    {
                                        color: possuiAtraso
                                            ? "#B44D4D"
                                            : totalEmAberto > 0
                                            ? "#A97A2A"
                                            : "#2E7D32"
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
                            { color: possuiAtraso ? "#B44D4D" : "#227dc3" }
                        ]}
                    >
                        {formatarMoeda(totalEmAberto)}
                    </Text>

                    <View style={styles.divisorHorizontal} />

                    <View style={styles.resumoLinha}>
                        <View style={styles.resumoColuna}>
                            <View style={styles.iconeRotulo}>
                                <View style={[styles.miniBadgeIcon, { backgroundColor: "#E8F5E9" }]}>
                                    <Ionicons name="checkmark" size={12} color="#2E7D32" />
                                </View>
                                <Text style={styles.resumoRotulo}>Pago no Mês</Text>
                            </View>
                            <Text style={[styles.resumoValor, { color: "#2E7D32" }]}>
                                {formatarMoeda(totalPago)}
                            </Text>
                        </View>

                        <View style={styles.divisorVertical} />

                        <View style={styles.resumoColuna}>
                            <View style={styles.iconeRotulo}>
                                <View style={[styles.miniBadgeIcon, { backgroundColor: "#EBF3FA" }]}>
                                    <Ionicons name="document-text-outline" size={12} color="#227dc3" />
                                </View>
                                <Text style={styles.resumoRotulo}>Lançamentos</Text>
                            </View>
                            <Text style={[styles.resumoValor, { color: "#2B2B29" }]}>
                                {minhasCobrancas.length} {minhasCobrancas.length === 1 ? "taxa" : "taxas"}
                            </Text>
                        </View>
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
                            color={abaAtiva === "minhas_taxas" ? "#227dc3" : "#8D8B84"}
                        />
                        <Text style={[styles.abaTexto, abaAtiva === "minhas_taxas" && styles.abaTextoAtivo]}>
                            Minhas Taxas ({minhasCobrancas.length})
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
                            color={abaAtiva === "prestacao_contas" ? "#227dc3" : "#8D8B84"}
                        />
                        <Text style={[styles.abaTexto, abaAtiva === "prestacao_contas" && styles.abaTextoAtivo]}>
                            Prestação de Contas
                        </Text>
                    </TouchableOpacity>
                </View>

                {abaAtiva === "minhas_taxas" && (
                    <>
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
                            <Text style={styles.listaTitulo}>Taxas Condominiais da Unidade</Text>

                            {cobrancasFiltradas.length === 0 ? (
                                <View style={styles.estadoVazio}>
                                    <Ionicons name="checkmark-circle-outline" size={38} color="#CADCEC" />
                                    <Text style={styles.estadoVazioTitulo}>Nenhuma cobrança encontrada</Text>
                                    <Text style={styles.estadoVazioSub}>
                                        Não há taxas registradas para este filtro no período selecionado.
                                    </Text>
                                </View>
                            ) : (
                                cobrancasFiltradas.map((item, index) => {
                                    const isPago = item.status === "pago";
                                    const isAtrasado = item.status === "atrasado";

                                    let badgeBg = "#E8F5E9";
                                    let badgeColor = "#2E7D32";
                                    let statusNome = "Pago";

                                    if (isAtrasado) {
                                        badgeBg = "#FCE8E8";
                                        badgeColor = "#B44D4D";
                                        statusNome = "Atrasado";
                                    } else if (!isPago) {
                                        badgeBg = "#F5EEDE";
                                        badgeColor = "#A97A2A";
                                        statusNome = "Pendente";
                                    }

                                    return (
                                        <TouchableOpacity
                                            key={item.id}
                                            style={[styles.itemLinha, index === 0 && { borderTopWidth: 0 }]}
                                            activeOpacity={0.7}
                                            onPress={() => {
                                                setCodigoCopiado(false);
                                                setCobrancaSelecionada(item);
                                            }}
                                        >
                                            <View style={styles.itemIconeContainer}>
                                                <Ionicons
                                                    name={isPago ? "checkmark-done-outline" : "barcode-outline"}
                                                    size={20}
                                                    color={isAtrasado ? "#B44D4D" : "#227dc3"}
                                                />
                                            </View>

                                            <View style={styles.itemInfo}>
                                                <Text style={styles.itemTitulo} numberOfLines={1}>
                                                    {item.categoria_nome}
                                                </Text>
                                                <Text style={styles.itemSubtitulo}>
                                                    Unid. {item.unidade} ({item.bloco}) • Vence {formatarDataIso(item.data_vencimento)}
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
                            <Ionicons name="information-circle-outline" size={18} color="#227dc3" />
                            <Text style={styles.bannerTransparenciaTexto}>
                                Acompanhe como os recursos do condomínio estão sendo aplicados neste mês.
                            </Text>
                        </View>

                        <View style={styles.kpiLinha}>
                            <View style={styles.kpiCard}>
                                <Text style={styles.kpiLabel}>Saldo em Caixa</Text>
                                <Text style={[styles.kpiValor, { color: "#227dc3" }]}>
                                    {formatarMoeda(resumoCondominio?.saldo_mes)}
                                </Text>
                                <Text style={styles.kpiSub}>Consolidado do mês</Text>
                            </View>

                            <View style={styles.kpiCard}>
                                <Text style={styles.kpiLabel}>Despesas Pagas</Text>
                                <Text style={[styles.kpiValor, { color: "#B44D4D" }]}>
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
                                    <Ionicons name="document-outline" size={36} color="#CADCEC" />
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
                                                <Ionicons name={iconeNome} size={20} color="#227dc3" />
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
                                                        { backgroundColor: isPago ? "#E8F5E9" : "#F5EEDE" }
                                                    ]}
                                                >
                                                    <Text
                                                        style={[
                                                            styles.statusBadgeTexto,
                                                            { color: isPago ? "#2E7D32" : "#A97A2A" }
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
                                <Ionicons name="close" size={22} color="#8D8B84" />
                            </TouchableOpacity>
                        </View>

                        {cobrancaSelecionada && (
                            <>
                                <View style={styles.modalValorBox}>
                                    <Text style={styles.modalCategoria}>
                                        {cobrancaSelecionada.categoria_nome}
                                    </Text>
                                    <Text style={styles.modalValor}>
                                        {formatarMoeda(cobrancaSelecionada.valor)}
                                    </Text>
                                </View>

                                <View style={styles.modalLinhaInfo}>
                                    <Text style={styles.modalRotulo}>Unidade</Text>
                                    <Text style={styles.modalDado}>
                                        {cobrancaSelecionada.unidade} - {cobrancaSelecionada.bloco}
                                    </Text>
                                </View>

                                <View style={styles.modalLinhaInfo}>
                                    <Text style={styles.modalRotulo}>Vencimento</Text>
                                    <Text style={styles.modalDado}>
                                        {formatarDataIso(cobrancaSelecionada.data_vencimento)}
                                    </Text>
                                </View>

                                <View style={styles.modalLinhaInfo}>
                                    <Text style={styles.modalRotulo}>Situação</Text>
                                    <Text
                                        style={[
                                            styles.modalDado,
                                            {
                                                color:
                                                    cobrancaSelecionada.status === "pago"
                                                        ? "#2E7D32"
                                                        : cobrancaSelecionada.status === "atrasado"
                                                        ? "#B44D4D"
                                                        : "#A97A2A"
                                            }
                                        ]}
                                    >
                                        {cobrancaSelecionada.status === "pago"
                                            ? "Pagamento confirmado"
                                            : cobrancaSelecionada.status === "atrasado"
                                            ? "Em atraso"
                                            : "Aguardando pagamento"}
                                    </Text>
                                </View>

                                {cobrancaSelecionada.status !== "pago" ? (
                                    <TouchableOpacity
                                        style={styles.botaoCopiarCodigo}
                                        activeOpacity={0.8}
                                        onPress={() => handleCopiarCodigoPagamento(cobrancaSelecionada)}
                                    >
                                        <Ionicons
                                            name={codigoCopiado ? "checkmark-circle" : "copy-outline"}
                                            size={18}
                                            color="#FFFFFF"
                                        />
                                        <Text style={styles.botaoCopiarCodigoTexto}>
                                            {codigoCopiado
                                                ? "Código copiado para a área de transferência!"
                                                : "Copiar Código PIX / Pagamento"}
                                        </Text>
                                    </TouchableOpacity>
                                ) : (
                                    <View style={styles.avisoQuitado}>
                                        <Ionicons name="checkmark-circle" size={18} color="#2E7D32" />
                                        <Text style={styles.avisoQuitadoTexto}>
                                            Esta taxa já foi baixada pela administração.
                                        </Text>
                                    </View>
                                )}
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F9FC",
    },
    loadingCenter: {
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
    },
    loadingTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 14,
        color: "#8D8B84",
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
    },
    titulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 24,
        color: "#2B2B29",
    },
    subtitulo: {
        fontFamily: "Inter_400Regular",
        fontSize: 12.5,
        color: "#8D8B84",
        marginTop: 2,
    },
    seletorMes: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6,
        gap: 6,
    },
    mesTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 11.5,
        color: "#2B2B29",
    },
    cardPrincipal: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 18,
        padding: 18,
        marginBottom: 14,
        elevation: 2,
        shadowColor: "#000",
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
        color: "#8D8B84",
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
        backgroundColor: "#EFEEEA",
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
        backgroundColor: "#EFEEEA",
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
        color: "#8D8B84",
    },
    resumoValor: {
        fontFamily: "Inter_700Bold",
        fontSize: 14.5,
    },
    containerAbas: {
        flexDirection: "row",
        backgroundColor: "#EBF1F7",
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
        backgroundColor: "#FFFFFF",
        elevation: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
    },
    abaTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#8D8B84",
    },
    abaTextoAtivo: {
        fontFamily: "Inter_700Bold",
        color: "#227dc3",
    },
    filtrosLinha: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 14,
    },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#CADCEC",
    },
    chipAtivo: {
        backgroundColor: "#227dc3",
        borderColor: "#227dc3",
    },
    chipTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 11.5,
        color: "#8D8B84",
    },
    chipTextoAtivo: {
        color: "#FFFFFF",
    },
    bannerTransparencia: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#EBF3FA",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    bannerTransparenciaTexto: {
        flex: 1,
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#2B2B29",
    },
    kpiLinha: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 14,
    },
    kpiCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 16,
        padding: 12,
        elevation: 1,
    },
    kpiLabel: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: "#8D8B84",
        marginBottom: 2,
    },
    kpiValor: {
        fontFamily: "Inter_700Bold",
        fontSize: 18,
    },
    kpiSub: {
        fontFamily: "Inter_400Regular",
        fontSize: 10.5,
        color: "#8D8B84",
        marginTop: 2,
    },
    cardLista: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 18,
        padding: 16,
        elevation: 2,
    },
    listaTitulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 13.5,
        color: "#2B2B29",
        marginBottom: 12,
    },
    itemLinha: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: "#EFEEEA",
    },
    itemIconeContainer: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#F0F5FA",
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
        color: "#2B2B29",
        marginBottom: 2,
    },
    itemSubtitulo: {
        fontFamily: "Inter_400Regular",
        fontSize: 11,
        color: "#8D8B84",
    },
    itemValorContainer: {
        alignItems: "flex-end",
    },
    itemValor: {
        fontFamily: "Inter_700Bold",
        fontSize: 13.5,
        color: "#2B2B29",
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
        color: "#2B2B29",
        marginTop: 4,
    },
    estadoVazioSub: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#8D8B84",
        textAlign: "center",
        paddingHorizontal: 20,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalCard: {
        width: "100%",
        maxWidth: 420,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: "#CADCEC",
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
        color: "#2B2B29",
    },
    modalValorBox: {
        backgroundColor: "#F7F9FC",
        borderRadius: 14,
        padding: 14,
        alignItems: "center",
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#EFEEEA",
    },
    modalCategoria: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#8D8B84",
        marginBottom: 4,
    },
    modalValor: {
        fontFamily: "Inter_700Bold",
        fontSize: 26,
        color: "#227dc3",
    },
    modalLinhaInfo: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#EFEEEA",
    },
    modalRotulo: {
        fontFamily: "Inter_400Regular",
        fontSize: 13,
        color: "#8D8B84",
    },
    modalDado: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
        color: "#2B2B29",
    },
    botaoCopiarCodigo: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#227dc3",
        borderRadius: 12,
        paddingVertical: 13,
        gap: 8,
        marginTop: 18,
    },
    botaoCopiarCodigoTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 13,
        color: "#FFFFFF",
    },
    avisoQuitado: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#E8F5E9",
        borderRadius: 12,
        padding: 12,
        gap: 8,
        marginTop: 18,
    },
    avisoQuitadoTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#2E7D32",
    },
});