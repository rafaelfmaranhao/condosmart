import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    Modal,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { criarBloco } from "@/services/unidadeService";

interface ModalNovoBlocoProps {
    visivel: boolean;
    onFechar: () => void;
    onSucesso: () => void;
    condominioId: string;
}

export function ModalNovoBloco({
    visivel,
    onFechar,
    onSucesso,
    condominioId
}: ModalNovoBlocoProps) {
    const insets = useSafeAreaInsets();
    const [nome, setNome] = useState("");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (visivel) {
            setNome("");
            setErro("");
        }
    }, [visivel]);

    function handleFechar() {
        setNome("");
        setErro("");
        onFechar();
    }

    async function handleSalvar() {
        if (!nome.trim()) {
            setErro("Por favor, informe o nome ou identificação do bloco.");
            return;
        }

        try {
            setSalvando(true);
            setErro("");
            await criarBloco(condominioId, nome.trim());
            handleFechar();
            onSucesso();
        } catch (error: any) {
            setErro(error.message || "Não foi possível cadastrar o bloco.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visivel}
            onRequestClose={handleFechar}
        >
            <View style={styles.overlay}>
                <View style={[styles.card, { marginTop: insets.top + 20 }]}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerIcone}>
                            <Ionicons name="business-outline" size={20} color="#227dc3" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.titulo}>Novo Bloco / Torre</Text>
                            <Text style={styles.subtitulo}>Organize os grupos de unidades do condomínio</Text>
                        </View>
                        <TouchableOpacity onPress={handleFechar} style={styles.botaoFechar}>
                            <Ionicons name="close" size={20} color="#8D8B84" />
                        </TouchableOpacity>
                    </View>

                    {/* Formulário */}
                    <Text style={styles.label}>Nome do Bloco *</Text>
                    <TextInput
                        style={[styles.input, erro ? styles.inputErro : null]}
                        placeholder="Ex.: Bloco A, Torre Sul, Edifício Solar"
                        placeholderTextColor="#9C9A94"
                        value={nome}
                        onChangeText={(txt) => {
                            setNome(txt);
                            if (erro) setErro("");
                        }}
                        autoFocus={true}
                    />

                    {/* Mensagem de Erro Inline */}
                    {erro ? (
                        <View style={styles.erroContainer}>
                            <Ionicons name="alert-circle" size={16} color="#B44D4D" />
                            <Text style={styles.erroTexto}>{erro}</Text>
                        </View>
                    ) : null}

                    {/* Ações */}
                    <View style={styles.botoesLinha}>
                        <TouchableOpacity 
                            style={styles.botaoCancelar} 
                            onPress={handleFechar}
                            disabled={salvando}
                        >
                            <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.botaoSalvar, salvando && { opacity: 0.7 }]}
                            onPress={handleSalvar}
                            disabled={salvando}
                            activeOpacity={0.8}
                        >
                            {salvando ? (
                                <ActivityIndicator color="#FFFFFF" size="small" />
                            ) : (
                                <Text style={styles.botaoSalvarTexto}>Cadastrar Bloco</Text>
                            )}
                        </TouchableOpacity>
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
        paddingHorizontal: 16,
    },
    card: {
        width: "100%",
        maxWidth: 420,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 22,
        borderWidth: 1,
        borderColor: "#CADCEC",
        elevation: 8,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 18,
    },
    headerIcone: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#EBF3FA",
        justifyContent: "center",
        alignItems: "center",
    },
    titulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 16.5,
        fontWeight: "700",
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
        paddingVertical: 12,
        fontFamily: "Inter_400Regular",
        fontSize: 14,
        color: "#2B2B29",
        marginBottom: 16,
    },
    inputErro: {
        borderColor: "#B44D4D",
        backgroundColor: "#FDF2F2",
    },
    erroContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FDF2F2",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        gap: 8,
        marginBottom: 16,
    },
    erroTexto: {
        fontFamily: "Inter_400Regular",
        fontSize: 12.5,
        color: "#B44D4D",
        flex: 1,
    },
    botoesLinha: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 10,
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
        backgroundColor: "#227dc3",
        justifyContent: "center",
        alignItems: "center",
        minWidth: 130,
    },
    botaoSalvarTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 13,
        color: "#FFFFFF",
        fontWeight: "700",
    },
});
