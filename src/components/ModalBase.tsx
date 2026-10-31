import React from "react";
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface ModalBaseProps {
    visivel: boolean;
    onFechar: () => void;
    titulo: string;
    subtitulo?: string;
    icone?: keyof typeof Ionicons.glyphMap;
    corDestaque?: string;
    corIconeFundo?: string;
    erro?: string | null;
    salvando?: boolean;
    desabilitarSalvar?: boolean;
    textoSalvar?: string;
    textoCancelar?: string;
    onSalvar?: () => void;
    rodapeCustomizado?: React.ReactNode;
    maxWidth?: number;
    children: React.ReactNode;
}

export function ModalBase({
    visivel,
    onFechar,
    titulo,
    subtitulo,
    icone,
    corDestaque = "#227dc3",
    corIconeFundo = "#EBF3FA",
    erro,
    salvando = false,
    desabilitarSalvar = false,
    textoSalvar = "Salvar",
    textoCancelar = "Cancelar",
    onSalvar,
    rodapeCustomizado,
    maxWidth = 460,
    children,
}: ModalBaseProps) {
    const insets = useSafeAreaInsets();
    const desabilitado = salvando || desabilitarSalvar;

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visivel}
            onRequestClose={onFechar}
        >
            <View style={styles.overlay}>
                <View
                    style={[
                        styles.card,
                        {
                            maxWidth,
                            marginTop: insets.top + 16,
                            marginBottom: insets.bottom + 16,
                        },
                    ]}
                >
                    {/* Cabeçalho Padronizado */}
                    <View style={styles.header}>
                        {icone && (
                            <View style={[styles.headerIcone, { backgroundColor: corIconeFundo }]}>
                                <Ionicons name={icone} size={20} color={corDestaque} />
                            </View>
                        )}
                        <View style={styles.headerTextos}>
                            <Text style={styles.titulo}>{titulo}</Text>
                            {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
                        </View>
                        <TouchableOpacity
                            onPress={onFechar}
                            disabled={salvando}
                            style={styles.botaoFechar}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Ionicons name="close" size={20} color="#8D8B84" />
                        </TouchableOpacity>
                    </View>

                    {/* Corpo Rolável */}
                    <ScrollView
                        style={styles.corpoScrollWrapper}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={styles.corpoScroll}
                    >
                        {children}

                        {/* Banner de Erro Inline Padronizado */}
                        {erro ? (
                            <View style={styles.erroContainer}>
                                <Ionicons name="alert-circle" size={16} color="#B44D4D" />
                                <Text style={styles.erroTexto}>{erro}</Text>
                            </View>
                        ) : null}
                    </ScrollView>

                    {/* Rodapé Padronizado ou Customizado */}
                    {rodapeCustomizado ? (
                        <View style={styles.rodapeWrapper}>{rodapeCustomizado}</View>
                    ) : (
                        <View style={styles.botoesLinha}>
                            <TouchableOpacity
                                style={styles.botaoCancelar}
                                onPress={onFechar}
                                disabled={salvando}
                            >
                                <Text style={styles.botaoCancelarTexto}>{textoCancelar}</Text>
                            </TouchableOpacity>

                            {onSalvar && (
                                <TouchableOpacity
                                    style={[
                                        styles.botaoSalvar,
                                        { backgroundColor: corDestaque },
                                        desabilitado && { opacity: 0.7 },
                                    ]}
                                    onPress={onSalvar}
                                    disabled={desabilitado}
                                    activeOpacity={0.8}
                                >
                                    {salvando ? (
                                        <ActivityIndicator color="#FFFFFF" size="small" />
                                    ) : (
                                        <Text style={styles.botaoSalvarTexto}>{textoSalvar}</Text>
                                    )}
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );
}

/**
 * Estilos reutilizáveis para inputs, labels, chips e linhas dentro de qualquer Modal.
 */
export const modalFormStyles = StyleSheet.create({
    label: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#2B2B29",
        marginBottom: 6,
    },
    input: {
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 11,
        fontFamily: "Inter_400Regular",
        fontSize: 13.5,
        color: "#2B2B29",
        marginBottom: 14,
    },
    inputErro: {
        borderColor: "#B44D4D",
        backgroundColor: "#FDF2F2",
    },
    linhaInputs: {
        flexDirection: "row",
        gap: 10,
    },
    switchLinha: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 10,
        marginTop: 2,
        marginBottom: 8,
        borderTopWidth: 1,
        borderTopColor: "#EFEEEA",
    },
    switchSub: {
        fontFamily: "Inter_400Regular",
        fontSize: 11,
        color: "#8D8B84",
        marginTop: 2,
    },
    chipsScroll: {
        marginBottom: 14,
        maxHeight: 40,
    },
    chipItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 8,
        backgroundColor: "#F1F5F9",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        marginRight: 8,
    },
    chipItemAtivo: {
        backgroundColor: "#227dc3",
        borderColor: "#227dc3",
    },
    chipTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#334155"
    },
    chipTextoAtivo: {
        color: "#FFFFFF",
    },
});

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.45)",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 16,
    },
    card: {
        width: "100%",
        maxHeight: "90%",
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 22,
        borderWidth: 1,
        borderColor: "#CADCEC",
        elevation: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 16,
    },
    headerIcone: {
        width: 38,
        height: 38,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
    },
    headerTextos: {
        flex: 1,
    },
    titulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 16.5,
        color: "#2B2B29",
    },
    subtitulo: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#8D8B84",
        marginTop: 2,
    },
    botaoFechar: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
    },
    corpoScrollWrapper: {
        marginHorizontal: -4,
    },
    corpoScroll: {
        paddingHorizontal: 4,
        paddingTop: 4,
        paddingBottom: 4,
    },
    erroContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FDF2F2",
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 8,
        gap: 8,
        marginTop: 4,
        marginBottom: 8,
    },
    erroTexto: {
        fontFamily: "Inter_400Regular",
        fontSize: 12.5,
        color: "#B44D4D",
        flex: 1,
    },
    rodapeWrapper: {
        marginTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
        paddingTop: 12,
    },
    botoesLinha: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 10,
        marginTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
        paddingTop: 12,
    },
    botaoCancelar: {
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 10,
        backgroundColor: "#F0EFEB",
        justifyContent: "center",
        alignItems: "center",
    },
    botaoCancelarTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
        color: "#5C5A55",
    },
    botaoSalvar: {
        paddingHorizontal: 20,
        paddingVertical: 11,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        minWidth: 135,
    },
    botaoSalvarTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 13,
        color: "#FFFFFF"
    },
});

