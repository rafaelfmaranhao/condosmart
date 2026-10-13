import React, { useState } from "react";
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Aviso } from "@/services/avisoService";

interface ModalDetalhesAvisoProps {
    visivel: boolean;
    aviso: Aviso | null;
    onFechar: () => void;
    onExcluir?: (id: string) => Promise<void> | void;
}

function formatarDataHora(dataString?: string) {
    if (!dataString) return "";
    try {
        const data = new Date(dataString);
        return data.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    } catch {
        return dataString;
    }
}

export function ModalDetalhesAviso({
    visivel,
    aviso,
    onFechar,
    onExcluir
}: ModalDetalhesAvisoProps) {
    const [excluindo, setExcluindo] = useState(false);
    const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

    if (!aviso) return null;

    async function handleExcluir() {
        if (!aviso || !onExcluir) return;
        try {
            setExcluindo(true);
            await onExcluir(aviso.id);
            setConfirmandoExclusao(false);
            onFechar();
        } catch (error) {
            console.error("Erro ao excluir aviso:", error);
        } finally {
            setExcluindo(false);
        }
    }

    function handleFechar() {
        setConfirmandoExclusao(false);
        onFechar();
    }

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visivel}
            onRequestClose={handleFechar}
        >
            <View style={styles.overlay}>
                <View style={styles.cardModal}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.iconeWrapper}>
                            <Ionicons name="megaphone-outline" size={20} color="#1769A9" />
                        </View>
                        <TouchableOpacity
                            onPress={handleFechar}
                            style={styles.botaoFecharIcone}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Ionicons name="close" size={22} color="#8D8B84" />
                        </TouchableOpacity>
                    </View>

                    {/* Título e Data */}
                    <Text style={styles.titulo}>{aviso.titulo}</Text>
                    <Text style={styles.dataPublicacao}>
                        Publicado em {formatarDataHora(aviso.criado_em) || "Data indisponível"}
                    </Text>

                    {/* Conteúdo com rolagem se necessário */}
                    <ScrollView style={styles.conteudoContainer} showsVerticalScrollIndicator={false}>
                        <Text style={styles.conteudoTexto}>{aviso.conteudo}</Text>
                    </ScrollView>

                    {/* Área de Exclusão / Ações */}
                    {confirmandoExclusao ? (
                        <View style={styles.confirmacaoContainer}>
                            <Text style={styles.confirmacaoTexto}>
                                Tem certeza de que deseja apagar este aviso?
                            </Text>
                            <View style={styles.botoesLinha}>
                                <TouchableOpacity
                                    style={styles.botaoCancelar}
                                    onPress={() => setConfirmandoExclusao(false)}
                                    disabled={excluindo}
                                >
                                    <Text style={styles.botaoCancelarTexto}>Voltar</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.botaoExcluirConfirmado}
                                    onPress={handleExcluir}
                                    disabled={excluindo}
                                >
                                    {excluindo ? (
                                        <ActivityIndicator size="small" color="#FFFFFF" />
                                    ) : (
                                        <>
                                            <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
                                            <Text style={styles.botaoExcluirConfirmadoTexto}>Sim, apagar</Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <View style={styles.botoesLinha}>
                            {onExcluir && (
                                <TouchableOpacity
                                    style={styles.botaoExcluir}
                                    onPress={() => setConfirmandoExclusao(true)}
                                >
                                    <Ionicons name="trash-outline" size={16} color="#B44D4D" />
                                    <Text style={styles.botaoExcluirTexto}>Excluir</Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                style={styles.botaoPrincipal}
                                onPress={handleFechar}
                            >
                                <Text style={styles.botaoPrincipalTexto}>Fechar</Text>
                            </TouchableOpacity>
                        </View>
                    )}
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
        padding: 20,
        width: "100%",
        maxWidth: 480,
        maxHeight: "85%",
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
        marginBottom: 12,
    },
    iconeWrapper: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#D1E6F7",
        alignItems: "center",
        justifyContent: "center",
    },
    botaoFecharIcone: {
        padding: 4,
    },
    titulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 18,
        fontWeight: "700",
        color: "#2B2B29",
        marginBottom: 4,
    },
    dataPublicacao: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#8D8B84",
        marginBottom: 14,
    },
    conteudoContainer: {
        maxHeight: 250,
        backgroundColor: "#F7F9FC",
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
    },
    conteudoTexto: {
        fontFamily: "Inter_400Regular",
        fontSize: 14,
        color: "#3A3A38",
        lineHeight: 22,
    },
    botoesLinha: {
        flexDirection: "row",
        gap: 10,
        justifyContent: "flex-end",
    },
    botaoPrincipal: {
        flex: 1,
        backgroundColor: "#227DC3",
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    botaoPrincipalTexto: {
        color: "#FFFFFF",
        fontFamily: "Inter_700Bold",
        fontWeight: "600",
        fontSize: 14,
    },
    botaoExcluir: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: "#FCE8E8",
        borderWidth: 1,
        borderColor: "#F5C6C6",
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    botaoExcluirTexto: {
        color: "#B44D4D",
        fontFamily: "Inter_700Bold",
        fontWeight: "600",
        fontSize: 14,
    },
    confirmacaoContainer: {
        backgroundColor: "#FFF5F5",
        borderWidth: 1,
        borderColor: "#FAD2D2",
        borderRadius: 10,
        padding: 12,
        gap: 10,
    },
    confirmacaoTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
        color: "#B44D4D",
        textAlign: "center",
    },
    botaoCancelar: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#D3DCE1",
        borderRadius: 8,
        paddingVertical: 10,
        alignItems: "center",
        backgroundColor: "#FFFFFF",
    },
    botaoCancelarTexto: {
        color: "#5C5A56",
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
    },
    botaoExcluirConfirmado: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: "#B44D4D",
        borderRadius: 8,
        paddingVertical: 10,
    },
    botaoExcluirConfirmadoTexto: {
        color: "#FFFFFF",
        fontFamily: "Inter_700Bold",
        fontSize: 13,
    },
});
