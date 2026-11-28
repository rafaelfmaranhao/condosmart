import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    Modal,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    Alert,
    Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Condominio, cadastrarCondominio } from "@/services/condominioService";
import { formatarCNPJ, validarTamanhoCNPJ } from "@/utils/cnpjValidator";
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";

interface ModalCondominioProps {
    visivel: boolean;
    onFechar: () => void;
    onSalvo: (condominio: Condominio) => void;
    usuarioId: string;
}

export function ModalCondominio({
    visivel,
    onFechar,
    onSalvo,
    usuarioId,
}: ModalCondominioProps) {
    const insets = useSafeAreaInsets();
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);

    const [nome, setNome] = useState("");
    const [endereco, setEndereco] = useState("");
    const [cnpj, setCnpj] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (visivel) {
            setNome("");
            setEndereco("");
            setCnpj("");
        }
    }, [visivel]);

    async function handleSalvar() {
        if (!nome.trim() || !endereco.trim()) {
            if (Platform.OS === "web") {
                window.alert("Nome e endereço são obrigatórios.");
            } else {
                Alert.alert("Campos Obrigatórios", "Nome e endereço são obrigatórios.");
            }
            return;
        }

        if (cnpj.trim() && !validarTamanhoCNPJ(cnpj.trim())) {
            const msgErro = "O CNPJ deve ter 14 dígitos (tamanho de CNPJ real).";
            if (Platform.OS === "web") {
                window.alert(msgErro);
            } else {
                Alert.alert("CNPJ Incompleto", msgErro);
            }
            return;
        }

        try {
            setSalvando(true);
            const resultado = await cadastrarCondominio(
                usuarioId,
                nome.trim(),
                endereco.trim(),
                cnpj.trim() || undefined
            );
            if (Platform.OS === "web") {
                window.alert("Novo condomínio cadastrado com sucesso!");
            } else {
                Alert.alert("Sucesso", "Novo condomínio cadastrado com sucesso!");
            }
            onSalvo(resultado);
            onFechar();
        } catch (error: any) {
            const mensagem = error.message || "Erro ao salvar condomínio.";
            if (Platform.OS === "web") {
                window.alert(mensagem);
            } else {
                Alert.alert("Erro", mensagem);
            }
        } finally {
            setSalvando(false);
        }
    }

    return (
        <Modal
            animationType="slide"
            transparent={false}
            visible={visivel}
            onRequestClose={onFechar}
        >
            <ScrollView
                style={styles.container}
                contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 36 }}
                keyboardShouldPersistTaps="handled"
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onFechar} style={styles.botaoVoltar}>
                        <Ionicons name="arrow-back" size={20} color={cores.texto} />
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.titulo}>Novo Condomínio</Text>
                        <Text style={styles.subtitulo}>
                            Cadastre um novo condomínio para sua gestão
                        </Text>
                    </View>
                </View>

                {/* Formulário */}
                <View style={styles.card}>
                    <Text style={styles.label}>Nome do Condomínio *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex.: Residencial Flores do Campo"
                        placeholderTextColor={cores.textoTerciario}
                        value={nome}
                        onChangeText={setNome}
                    />

                    <Text style={styles.label}>Endereço Completo *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex.: Rua das Palmeiras, 150 - Bairro Centro"
                        placeholderTextColor={cores.textoTerciario}
                        value={endereco}
                        onChangeText={setEndereco}
                    />

                    <Text style={styles.label}>CNPJ (Opcional)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex.: 00.000.000/0001-00"
                        placeholderTextColor={cores.textoTerciario}
                        keyboardType="numeric"
                        maxLength={18}
                        value={cnpj}
                        onChangeText={(txt) => setCnpj(formatarCNPJ(txt))}
                    />
                </View>

                {/* Botão de Enviar */}
                <View style={styles.rodape}>
                    <TouchableOpacity
                        style={[styles.botaoSalvar, salvando && { opacity: 0.7 }]}
                        onPress={handleSalvar}
                        disabled={salvando}
                        activeOpacity={0.8}
                    >
                        {salvando ? (
                            <ActivityIndicator color={cores.branco} size="small" />
                        ) : (
                            <>
                                <Ionicons
                                    name="add-circle-outline"
                                    size={18}
                                    color={cores.branco}
                                />
                                <Text style={styles.botaoSalvarTexto}>
                                    Cadastrar Condomínio
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </Modal>
    );
}

function criarEstilos(cores: PaletaTema) {
    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
            paddingHorizontal: 16,
        },
        header: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginBottom: 20,
        },
        botaoVoltar: {
            width: 38,
            height: 38,
            borderRadius: 10,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            justifyContent: "center",
            alignItems: "center",
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 20,
            fontWeight: "800",
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },
        card: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 18,
            marginBottom: 20,
        },
        label: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.texto,
            marginBottom: 6,
            marginTop: 12,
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
        },
        rodape: {
            marginTop: 8,
        },
        botaoSalvar: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.primaria,
            borderRadius: 12,
            paddingVertical: 14,
            gap: 8,
            elevation: 2,
        },
        botaoSalvarTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 14,
            fontWeight: "700",
            color: cores.branco,
        },
    });
}
