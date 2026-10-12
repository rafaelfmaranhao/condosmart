import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    Modal,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    ScrollView
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlocoItem, criarUnidade } from "@/services/unidadeService";

interface ModalNovaUnidadeProps {
    visivel: boolean;
    onFechar: () => void;
    onSucesso: () => void;
    condominioId: string;
    blocos: BlocoItem[];
    blocoPreSelecionadoId?: string | null;
}

export function ModalNovaUnidade({
    visivel,
    onFechar,
    onSucesso,
    condominioId,
    blocos,
    blocoPreSelecionadoId
}: ModalNovaUnidadeProps) {
    const insets = useSafeAreaInsets();
    const [blocoId, setBlocoId] = useState<string>("");
    const [numero, setNumero] = useState<string>("");
    const [erro, setErro] = useState<string>("");
    const [salvando, setSalvando] = useState<boolean>(false);

    useEffect(() => {
        if (visivel) {
            setNumero("");
            setErro("");
            if (blocoPreSelecionadoId) {
                setBlocoId(blocoPreSelecionadoId);
            } else if (blocos.length > 0) {
                setBlocoId(blocos[0].id);
            } else {
                setBlocoId("");
            }
        }
    }, [visivel, blocoPreSelecionadoId, blocos]);

    function handleFechar() {
        setNumero("");
        setErro("");
        onFechar();
    }

    async function handleSalvar() {
        if (!blocoId) {
            setErro("Selecione o bloco ao qual esta unidade pertence.");
            return;
        }

        if (!numero.trim()) {
            setErro("Por favor, informe a identificação ou número da unidade.");
            return;
        }

        try {
            setSalvando(true);
            setErro("");
            await criarUnidade(condominioId, blocoId, numero.trim());
            handleFechar();
            onSucesso();
        } catch (error: any) {
            setErro(error.message || "Não foi possível cadastrar a unidade.");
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
                            <Ionicons name="home-outline" size={20} color="#227dc3" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.titulo}>Nova Unidade / Apartamento</Text>
                            <Text style={styles.subtitulo}>Cadastre um novo imóvel vinculado a um bloco</Text>
                        </View>
                        <TouchableOpacity onPress={handleFechar} style={styles.botaoFechar}>
                            <Ionicons name="close" size={20} color="#8D8B84" />
                        </TouchableOpacity>
                    </View>

                    {/* Seleção do Bloco */}
                    <Text style={styles.label}>Selecione o Bloco *</Text>
                    {blocos.length === 0 ? (
                        <View style={styles.avisoSemBloco}>
                            <Ionicons name="alert-circle-outline" size={18} color="#D97706" />
                            <Text style={styles.avisoSemBlocoTexto}>
                                Nenhum bloco cadastrado ainda. É necessário criar um bloco primeiro.
                            </Text>
                        </View>
                    ) : (
                        <ScrollView 
                            horizontal 
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.blocosSelector}
                        >
                            {blocos.map((b) => {
                                const selecionado = b.id === blocoId;
                                return (
                                    <TouchableOpacity
                                        key={b.id}
                                        style={[
                                            styles.blocoPill,
                                            selecionado && styles.blocoPillAtivo
                                        ]}
                                        onPress={() => {
                                            setBlocoId(b.id);
                                            if (erro) setErro("");
                                        }}
                                        activeOpacity={0.7}
                                    >
                                        <Ionicons 
                                            name="business" 
                                            size={14} 
                                            color={selecionado ? "#FFFFFF" : "#5C5A55"} 
                                        />
                                        <Text style={[
                                            styles.blocoPillTexto,
                                            selecionado && styles.blocoPillTextoAtivo
                                        ]}>
                                            {b.nome}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    )}

                    {/* Número / Identificação */}
                    <Text style={styles.label}>Número ou Identificação da Unidade *</Text>
                    <TextInput
                        style={[styles.input, erro ? styles.inputErro : null]}
                        placeholder="Ex.: 101, 204B, Casa 12, Cobertura 01"
                        placeholderTextColor="#9C9A94"
                        value={numero}
                        onChangeText={(txt) => {
                            setNumero(txt);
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
                            style={[
                                styles.botaoSalvar, 
                                (salvando || blocos.length === 0) && { opacity: 0.7 }
                            ]}
                            onPress={handleSalvar}
                            disabled={salvando || blocos.length === 0}
                            activeOpacity={0.8}
                        >
                            {salvando ? (
                                <ActivityIndicator color="#FFFFFF" size="small" />
                            ) : (
                                <Text style={styles.botaoSalvarTexto}>Cadastrar Unidade</Text>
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
        maxWidth: 440,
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
        marginBottom: 8,
    },
    blocosSelector: {
        flexDirection: "row",
        gap: 8,
        paddingBottom: 14,
    },
    blocoPill: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F2F2F2",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 8,
        gap: 6,
        borderWidth: 1,
        borderColor: "transparent",
    },
    blocoPillAtivo: {
        backgroundColor: "#227dc3",
        borderColor: "#227dc3",
    },
    blocoPillTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#5C5A55",
    },
    blocoPillTextoAtivo: {
        color: "#FFFFFF",
    },
    avisoSemBloco: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEF3C7",
        padding: 12,
        borderRadius: 10,
        gap: 8,
        marginBottom: 16,
    },
    avisoSemBlocoTexto: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#92400E",
        flex: 1,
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
        minWidth: 140,
    },
    botaoSalvarTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 13,
        color: "#FFFFFF",
        fontWeight: "700",
    },
});
