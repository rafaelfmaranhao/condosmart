import React, { useState } from "react";
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DespesaItem, CobrancaItem } from "@/services/financeiroService";

interface ModalDetalhesFinanceiroProps {
    visivel: boolean;
    tipo: "despesa" | "cobranca";
    item: DespesaItem | CobrancaItem | null;
    onFechar: () => void;
    onConfirmarPagamento?: (id: string) => Promise<void> | void;
}

function formatarMoeda(valor?: number | null) {
    const num = valor ?? 0;
    return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarDataIso(dataIso?: string | null) {
    if (!dataIso) return "Não informada";
    const partes = dataIso.split("-");
    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return dataIso;
}

export function ModalDetalhesFinanceiro({
    visivel,
    tipo,
    item,
    onFechar,
    onConfirmarPagamento
}: ModalDetalhesFinanceiroProps) {
    const [processando, setProcessando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    if (!item) return null;

    const isDespesa = tipo === "despesa";
    const despesa = isDespesa ? (item as DespesaItem) : null;
    const cobranca = !isDespesa ? (item as CobrancaItem) : null;

    const isPago = item.status === "pago";
    const statusCor = isPago
        ? { fundo: "#E8F5E9", texto: "#2E7D32", label: "Pago" }
        : item.status === "atrasado"
        ? { fundo: "#FCE8E8", texto: "#B44D4D", label: "Atrasado" }
        : { fundo: "#F5EEDE", texto: "#A97A2A", label: "Pendente" };

    const tituloPrincipal = isDespesa
        ? despesa?.descricao
        : `Unidade ${cobranca?.unidade} - ${cobranca?.bloco}`;

    const subtitulo = isDespesa
        ? despesa?.categoria_nome
        : `Morador: ${cobranca?.morador || "Não vinculado"}`;

    async function handlePagar() {
        if (!item || !onConfirmarPagamento) return;
        try {
            setProcessando(true);
            setErro(null);
            await onConfirmarPagamento(item.id);
            onFechar();
        } catch (e: any) {
            setErro(e.message || "Erro ao registrar pagamento");
        } finally {
            setProcessando(false);
        }
    }

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visivel}
            onRequestClose={onFechar}
        >
            <View style={styles.overlay}>
                <View style={styles.cardModal}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerTituloArea}>
                            <View style={[styles.iconeWrapper, { backgroundColor: isDespesa ? "#FCE8E8" : "#E8F5E9" }]}>
                                <Ionicons
                                    name={isDespesa ? "arrow-down" : "arrow-up"}
                                    size={18}
                                    color={isDespesa ? "#B44D4D" : "#2E7D32"}
                                />
                            </View>
                            <Text style={styles.tipoModal}>
                                {isDespesa ? "Conta a Pagar (Despesa)" : "Conta a Receber (Cobrança)"}
                            </Text>
                        </View>
                        <TouchableOpacity
                            onPress={onFechar}
                            style={styles.botaoFecharIcone}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Ionicons name="close" size={22} color="#8D8B84" />
                        </TouchableOpacity>
                    </View>

                    {/* Informações Principais */}
                    <Text style={styles.titulo}>{tituloPrincipal}</Text>
                    <Text style={styles.subtitulo}>{subtitulo}</Text>

                    {/* Destaque do Valor e Status */}
                    <View style={styles.valorCard}>
                        <View>
                            <Text style={styles.valorLabel}>Valor total</Text>
                            <Text style={styles.valorTexto}>{formatarMoeda(item.valor)}</Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: statusCor.fundo }]}>
                            <Text style={[styles.statusBadgeTexto, { color: statusCor.texto }]}>
                                {statusCor.label}
                            </Text>
                        </View>
                    </View>

                    {/* Detalhes adicionais */}
                    <View style={styles.infoTabela}>
                        <View style={styles.infoLinha}>
                            <Text style={styles.infoChave}>Vencimento:</Text>
                            <Text style={styles.infoValor}>{formatarDataIso(item.data_vencimento)}</Text>
                        </View>

                        {isPago && (
                            <View style={styles.infoLinha}>
                                <Text style={styles.infoChave}>Data do Pagamento:</Text>
                                <Text style={[styles.infoValor, { color: "#2E7D32" }]}>
                                    {formatarDataIso(item.data_pagamento) || "Registrado"}
                                </Text>
                            </View>
                        )}

                        <View style={styles.infoLinha}>
                            <Text style={styles.infoChave}>Categoria:</Text>
                            <Text style={styles.infoValor}>{item.categoria_nome || "Geral"}</Text>
                        </View>
                    </View>

                    {erro && (
                        <View style={styles.erroBox}>
                            <Ionicons name="alert-circle-outline" size={16} color="#B44D4D" />
                            <Text style={styles.erroTexto}>{erro}</Text>
                        </View>
                    )}

                    {/* Ações */}
                    <View style={styles.botoesLinha}>
                        <TouchableOpacity
                            style={styles.botaoSecundario}
                            onPress={onFechar}
                            disabled={processando}
                        >
                            <Text style={styles.botaoSecundarioTexto}>Fechar</Text>
                        </TouchableOpacity>

                        {!isPago && onConfirmarPagamento && (
                            <TouchableOpacity
                                style={styles.botaoPrincipal}
                                onPress={handlePagar}
                                disabled={processando}
                            >
                                {processando ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <>
                                        <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
                                        <Text style={styles.botaoPrincipalTexto}>Confirmar Pagamento</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.45)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    cardModal: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 22,
        width: "100%",
        maxWidth: 460,
        elevation: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14,
    },
    headerTituloArea: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    iconeWrapper: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
    },
    tipoModal: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
        color: "#8D8B84",
    },
    botaoFecharIcone: {
        padding: 4,
    },
    titulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 20,
        fontWeight: "700",
        color: "#2B2B29",
        marginBottom: 2,
    },
    subtitulo: {
        fontFamily: "Inter_400Regular",
        fontSize: 13,
        color: "#8D8B84",
        marginBottom: 16,
    },
    valorCard: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#F7F9FC",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 12,
        padding: 14,
        marginBottom: 16,
    },
    valorLabel: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#8D8B84",
        marginBottom: 2,
    },
    valorTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 22,
        fontWeight: "800",
        color: "#2B2B29",
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    statusBadgeTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 12,
        fontWeight: "700",
    },
    infoTabela: {
        gap: 10,
        marginBottom: 20,
        paddingHorizontal: 4,
    },
    infoLinha: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    infoChave: {
        fontFamily: "Inter_400Regular",
        fontSize: 13.5,
        color: "#8D8B84",
    },
    infoValor: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13.5,
        color: "#2B2B29",
    },
    erroBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#FFF5F5",
        padding: 10,
        borderRadius: 8,
        marginBottom: 14,
    },
    erroTexto: {
        color: "#B44D4D",
        fontSize: 12.5,
        fontFamily: "Inter_400Regular",
        flex: 1,
    },
    botoesLinha: {
        flexDirection: "row",
        gap: 10,
    },
    botaoSecundario: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FFFFFF",
    },
    botaoSecundarioTexto: {
        color: "#5C5A56",
        fontFamily: "Inter_600SemiBold",
        fontSize: 14,
    },
    botaoPrincipal: {
        flex: 1.5,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: "#227DC3",
        borderRadius: 10,
        paddingVertical: 12,
    },
    botaoPrincipalTexto: {
        color: "#FFFFFF",
        fontFamily: "Inter_700Bold",
        fontSize: 14,
        fontWeight: "600",
    },
});
