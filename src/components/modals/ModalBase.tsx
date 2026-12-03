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
import { PaletaTema, TEMA_CLARO, adaptarCorTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";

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
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const desabilitado = salvando || desabilitarSalvar;
    const corDestaqueAdaptada = adaptarCorTema(corDestaque, ehEscuro);
    const corIconeFundoAdaptada = adaptarCorTema(corIconeFundo, ehEscuro);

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
                            <View style={[styles.headerIcone, { backgroundColor: corIconeFundoAdaptada }]}>
                                <Ionicons name={icone} size={20} color={corDestaqueAdaptada} />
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
                            <Ionicons name="close" size={20} color={cores.textoSuave} />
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
                                <Ionicons name="alert-circle" size={16} color={cores.erro} />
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
                                        { backgroundColor: corDestaqueAdaptada },
                                        desabilitado && { opacity: 0.7 },
                                    ]}
                                    onPress={onSalvar}
                                    disabled={desabilitado}
                                    activeOpacity={0.8}
                                >
                                    {salvando ? (
                                        <ActivityIndicator color={cores.branco} size="small" />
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
function criarModalFormStyles(cores: PaletaTema, ehEscuro = false) {
    return StyleSheet.create({
        label: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.texto,
            marginBottom: 6,
        },
        input: {
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 14,
            paddingVertical: 11,
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            color: cores.texto,
            marginBottom: 14,
        },
        inputErro: {
            borderColor: cores.erro,
            backgroundColor: cores.erroFundoSuave,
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
            borderTopColor: cores.bordaSutil,
        },
        switchSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
            marginTop: 2,
        },
        chipsScroll: {
            marginBottom: 14,
            maxHeight: 40,
        },
        chipsWrap: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 14,
        },
        chipsCaixa: {
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            padding: 8,
            marginBottom: 14,
        },
        chipsCaixaScroll: {
            maxHeight: 140,
        },
        chipsCaixaGrid: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
        },
        chipItem: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 7,
            borderRadius: 8,
            backgroundColor: cores.chipFundo,
            borderWidth: 1,
            borderColor: cores.bordaForte,
        },
        chipItemAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        chipTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: ehEscuro ? cores.textoSecundario : "#334155",
        },
        chipTextoAtivo: {
            color: cores.branco,
        },
    });
}

export const modalFormStyles = criarModalFormStyles(TEMA_CLARO);

export function useModalFormStyles() {
    return useEstilos(criarModalFormStyles);
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    return StyleSheet.create({
        overlay: {
            flex: 1,
            backgroundColor: cores.overlay,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 16,
        },
        card: {
            width: "100%",
            maxHeight: "90%",
            backgroundColor: cores.superficie,
            borderRadius: 20,
            padding: 22,
            borderWidth: 1,
            borderColor: cores.borda,
            elevation: 8,
            shadowColor: cores.sombra,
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
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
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
            backgroundColor: cores.erroFundoSuave,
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
            color: cores.erro,
            flex: 1,
        },
        rodapeWrapper: {
            marginTop: 10,
            borderTopWidth: 1,
            borderTopColor: ehEscuro ? cores.bordaSutil : "#F1F5F9",
            paddingTop: 12,
        },
        botoesLinha: {
            flexDirection: "row",
            justifyContent: "flex-end",
            gap: 10,
            marginTop: 10,
            borderTopWidth: 1,
            borderTopColor: ehEscuro ? cores.bordaSutil : "#F1F5F9",
            paddingTop: 12,
        },
        botaoCancelar: {
            paddingHorizontal: 16,
            paddingVertical: 11,
            borderRadius: 10,
            backgroundColor: ehEscuro ? cores.superficieSutil : "#F0EFEB",
            justifyContent: "center",
            alignItems: "center",
        },
        botaoCancelarTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.textoSecundario,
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
            color: cores.branco,
        },
    });
}

