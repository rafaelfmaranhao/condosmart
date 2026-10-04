import React, { useState } from "react";
import { 
    View, 
    Text, 
    ScrollView, 
    TouchableOpacity, 
    StyleSheet 
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Dados simulados para estruturar e validar o layout
const despesasExemplo = [
    { 
        id: "1", 
        descricao: "Energia Elétrica - Áreas Comuns", 
        categoria: "Luz", 
        icone: "flash-outline", 
        valor: 1840.50, 
        vencimento: "15/10/2026", 
        status: "pago" 
    },
    { 
        id: "2", 
        descricao: "Manutenção Preventiva dos Elevadores", 
        categoria: "Manutenção", 
        icone: "construct-outline", 
        valor: 1250.00, 
        vencimento: "20/10/2026", 
        status: "pendente" 
    },
    { 
        id: "3", 
        descricao: "Produtos de Limpeza e Portaria", 
        categoria: "Suprimentos", 
        icone: "cube-outline", 
        valor: 620.00, 
        vencimento: "25/10/2026", 
        status: "pendente" 
    },
    { 
        id: "4", 
        descricao: "Serviço de Segurança e Monitoramento", 
        categoria: "Segurança", 
        icone: "shield-checkmark-outline", 
        valor: 2340.00, 
        vencimento: "05/10/2026", 
        status: "pago" 
    }
];

const cobrancasExemplo = [
    { id: "1", unidade: "Apto 101", bloco: "Bloco A", morador: "Carlos Silva", valor: 450.00, vencimento: "10/10/2026", status: "pago" },
    { id: "2", unidade: "Apto 102", bloco: "Bloco A", morador: "Mariana Souza", valor: 450.00, vencimento: "10/10/2026", status: "pago" },
    { id: "3", unidade: "Apto 201", bloco: "Bloco A", morador: "Lucas Ramos", valor: 450.00, vencimento: "10/10/2026", status: "atrasado" },
    { id: "4", unidade: "Apto 202", bloco: "Bloco B", morador: "Juliana Mendes", valor: 450.00, vencimento: "10/10/2026", status: "pendente" },
    { id: "5", unidade: "Apto 301", bloco: "Bloco B", morador: "Roberto Alves", valor: 450.00, vencimento: "10/10/2026", status: "pago" }
];

export function FinancasSindico() {
    const insets = useSafeAreaInsets();

    const [abaAtiva, setAbaAtiva] = useState<"despesas" | "cobrancas">("despesas");
    const [filtroStatus, setFiltroStatus] = useState<"todos" | "pendentes" | "pagos">("todos");

    // Filtragem de despesas
    const despesasFiltradas = despesasExemplo.filter(item => {
        if (filtroStatus === "pendentes") return item.status === "pendente";
        if (filtroStatus === "pagos") return item.status === "pago";
        return true;
    });

    // Filtragem de cobranças
    const cobrancasFiltradas = cobrancasExemplo.filter(item => {
        if (filtroStatus === "pendentes") return item.status === "pendente" || item.status === "atrasado";
        if (filtroStatus === "pagos") return item.status === "pago";
        return true;
    });

    function formatarMoeda(valor: number) {
        return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    return (
        <ScrollView 
            style={styles.container} 
            contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + 12 }]}
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.header}>
                <View>
                    <Text style={styles.titulo}>Finanças</Text>
                    <Text style={styles.subtitulo}>Gestão financeira e fluxo de caixa</Text>
                </View>
                <View style={styles.seletorMes}>
                    <Ionicons name="chevron-back" size={16} color="#2B2B29" />
                    <Text style={styles.mesTexto}>Outubro, 2026</Text>
                    <Ionicons name="chevron-forward" size={16} color="#2B2B29" />
                </View>
            </View>

            <View style={styles.cardSaldo}>
                <Text style={styles.cardSaldoLabel}>Saldo em Caixa do Condomínio</Text>
                <Text style={styles.cardSaldoValor}>R$ 18.450,00</Text>

                <View style={styles.saldoDivisor} />

                <View style={styles.resumoLinha}>
                    {/* Receitas */}
                    <View style={styles.resumoColuna}>
                        <View style={styles.iconeRotulo}>
                            <View style={[styles.miniBadgeIcon, { backgroundColor: "#E8F5E9" }]}>
                                <Ionicons name="arrow-up" size={12} color="#2E7D32" />
                            </View>
                            <Text style={styles.resumoRotulo}>Entradas (Pagas)</Text>
                        </View>
                        <Text style={[styles.resumoValor, { color: "#2E7D32" }]}>+ R$ 24.500,00</Text>
                    </View>

                    <View style={styles.divisorVertical} />

                    {/* Despesas */}
                    <View style={styles.resumoColuna}>
                        <View style={styles.iconeRotulo}>
                            <View style={[styles.miniBadgeIcon, { backgroundColor: "#FCE8E8" }]}>
                                <Ionicons name="arrow-down" size={12} color="#B44D4D" />
                            </View>
                            <Text style={styles.resumoRotulo}>Saídas (Pagas)</Text>
                        </View>
                        <Text style={[styles.resumoValor, { color: "#B44D4D" }]}>- R$ 6.050,00</Text>
                    </View>
                </View>
            </View>

            <View style={styles.kpiLinha}>
                <View style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>Inadimplência</Text>
                    <Text style={[styles.kpiValor, { color: "#B44D4D" }]}>8.5%</Text>
                    <Text style={styles.kpiSub}>1 unidade com atraso</Text>
                </View>

                <View style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>A Pagar no Mês</Text>
                    <Text style={[styles.kpiValor, { color: "#A97A2A" }]}>R$ 1.870,00</Text>
                    <Text style={styles.kpiSub}>2 contas pendentes</Text>
                </View>
            </View>

            <View style={styles.botoesAcao}>
                <TouchableOpacity style={styles.botaoPrincipal} activeOpacity={0.8}>
                    <Ionicons name="add" size={18} color="#FFFFFF" />
                    <Text style={styles.botaoPrincipalTexto}>Nova Despesa</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.botaoSecundario} activeOpacity={0.8}>
                    <Ionicons name="receipt-outline" size={16} color="#227dc3" />
                    <Text style={styles.botaoSecundarioTexto}>Gerar Cobrança</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.containerAbas}>
                <TouchableOpacity 
                    style={[styles.abaItem, abaAtiva === "despesas" && styles.abaItemAtiva]}
                    onPress={() => setAbaAtiva("despesas")}
                    activeOpacity={0.7}
                >
                    <Ionicons 
                        name="arrow-down-circle-outline" 
                        size={16} 
                        color={abaAtiva === "despesas" ? "#227dc3" : "#8D8B84"} 
                    />
                    <Text style={[styles.abaTexto, abaAtiva === "despesas" && styles.abaTextoAtivo]}>
                        Despesas ({despesasExemplo.length})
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
                        color={abaAtiva === "cobrancas" ? "#227dc3" : "#8D8B84"} 
                    />
                    <Text style={[styles.abaTexto, abaAtiva === "cobrancas" && styles.abaTextoAtivo]}>
                        Cobranças ({cobrancasExemplo.length})
                    </Text>
                </TouchableOpacity>
            </View>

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

            {abaAtiva === "despesas" && (
                <View style={styles.cardLista}>
                    <Text style={styles.listaTitulo}>Contas a Pagar do Condomínio</Text>
                    {despesasFiltradas.map((item, index) => {
                        const isPago = item.status === "pago";
                        return (
                            <View 
                                key={item.id} 
                                style={[
                                    styles.itemLinha, 
                                    index === 0 && { borderTopWidth: 0 }
                                ]}
                            >
                                <View style={styles.itemIconeContainer}>
                                    <Ionicons name={item.icone as any} size={20} color="#227dc3" />
                                </View>

                                <View style={styles.itemInfo}>
                                    <Text style={styles.itemTitulo} numberOfLines={1}>{item.descricao}</Text>
                                    <Text style={styles.itemSubtitulo}>
                                        {item.categoria} • Vence {item.vencimento}
                                    </Text>
                                </View>

                                <View style={styles.itemValorContainer}>
                                    <Text style={styles.itemValor}>{formatarMoeda(item.valor)}</Text>
                                    <View style={[
                                        styles.statusBadge, 
                                        { backgroundColor: isPago ? "#E8F5E9" : "#F5EEDE" }
                                    ]}>
                                        <Text style={[
                                            styles.statusBadgeTexto, 
                                            { color: isPago ? "#2E7D32" : "#A97A2A" }
                                        ]}>
                                            {isPago ? "Pago" : "A Pagar"}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </View>
            )}

            {abaAtiva === "cobrancas" && (
                <View style={styles.cardLista}>
                    <Text style={styles.listaTitulo}>Taxas das Unidades / Moradores</Text>
                    {cobrancasFiltradas.map((item, index) => {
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
                            <View 
                                key={item.id} 
                                style={[
                                    styles.itemLinha, 
                                    index === 0 && { borderTopWidth: 0 }
                                ]}
                            >
                                <View style={[styles.itemIconeContainer, { backgroundColor: "#EBF3FA" }]}>
                                    <Ionicons name="home-outline" size={18} color="#227dc3" />
                                </View>

                                <View style={styles.itemInfo}>
                                    <Text style={styles.itemTitulo}>{item.unidade} - {item.bloco}</Text>
                                    <Text style={styles.itemSubtitulo}>{item.morador}</Text>
                                </View>

                                <View style={styles.itemValorContainer}>
                                    <Text style={styles.itemValor}>{formatarMoeda(item.valor)}</Text>
                                    <View style={[styles.statusBadge, { backgroundColor: badgeBg }]}>
                                        <Text style={[styles.statusBadgeTexto, { color: badgeColor }]}>
                                            {statusNome}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F9FC",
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
        fontWeight: "800",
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
        gap: 4,
    },
    mesTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 11.5,
        color: "#2B2B29",
    },
    cardSaldo: {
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
    cardSaldoLabel: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#8D8B84",
        marginBottom: 4,
    },
    cardSaldoValor: {
        fontFamily: "Inter_700Bold",
        fontSize: 30,
        color: "#227dc3",
        fontWeight: "800",
    },
    saldoDivisor: {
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
        fontWeight: "700",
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
        fontSize: 20,
        fontWeight: "700",
    },
    kpiSub: {
        fontFamily: "Inter_400Regular",
        fontSize: 10.5,
        color: "#8D8B84",
        marginTop: 2,
    },
    botoesAcao: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 16,
    },
    botaoPrincipal: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#227dc3",
        borderRadius: 10,
        paddingVertical: 12,
        gap: 6,
        elevation: 2,
    },
    botaoPrincipalTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 13,
        color: "#FFFFFF",
        fontWeight: "700",
    },
    botaoSecundario: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#227dc3",
        borderRadius: 10,
        paddingVertical: 12,
        gap: 6,
    },
    botaoSecundarioTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 13,
        color: "#227dc3",
        fontWeight: "700",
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
        fontWeight: "700",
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
        fontWeight: "700",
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
        fontWeight: "700",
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
        fontWeight: "600",
    },
});
