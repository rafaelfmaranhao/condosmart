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
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";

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
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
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
                            <Ionicons name="business-outline" size={20} color={cores.primaria} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.titulo}>Novo Bloco / Torre</Text>
                            <Text style={styles.subtitulo}>Organize os grupos de unidades do condomínio</Text>
                        </View>
                        <TouchableOpacity onPress={handleFechar} style={styles.botaoFechar}>
                            <Ionicons name="close" size={20} color={cores.textoSuave} />
                        </TouchableOpacity>
                    </View>

                    {/* Formulário */}
                    <Text style={styles.label}>Nome do Bloco *</Text>
                    <TextInput
                        style={[styles.input, erro ? styles.inputErro : null]}
                        placeholder="Ex.: Bloco A, Torre Sul, Edifício Solar"
                        placeholderTextColor={cores.textoTerciario}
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
                            <Ionicons name="alert-circle" size={16} color={cores.erro} />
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
                                <ActivityIndicator color={cores.branco} size="small" />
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
            maxWidth: 420,
            backgroundColor: cores.superficie,
            borderRadius: 20,
            padding: 22,
            borderWidth: 1,
            borderColor: cores.borda,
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
            backgroundColor: cores.primariaFundo,
            justifyContent: "center",
            alignItems: "center",
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 16.5,
            fontWeight: "700",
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
            paddingVertical: 12,
            fontFamily: "Inter_400Regular",
            fontSize: 14,
            color: cores.texto,
            marginBottom: 16,
        },
        inputErro: {
            borderColor: cores.erro,
            backgroundColor: cores.erroFundoSuave,
        },
        erroContainer: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.erroFundoSuave,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 8,
            gap: 8,
            marginBottom: 16,
        },
        erroTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.erro,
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
            backgroundColor: cores.primaria,
            justifyContent: "center",
            alignItems: "center",
            minWidth: 130,
        },
        botaoSalvarTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.branco,
            fontWeight: "700",
        },
    });
}
