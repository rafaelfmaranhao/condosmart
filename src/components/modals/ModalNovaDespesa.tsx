import React, { useState } from "react";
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
    Switch
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CategoriaItem, cadastrarDespesa } from "@/services/financeiroService";
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";

interface ModalNovaDespesaProps {
    visivel: boolean;
    onFechar: () => void;
    onCadastrada: () => void;
    condominioId: string;
    categorias: CategoriaItem[];
}

export function ModalNovaDespesa({
    visivel,
    onFechar,
    onCadastrada,
    condominioId,
    categorias
}: ModalNovaDespesaProps) {
    const insets = useSafeAreaInsets();
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);

    const [descricao, setDescricao] = useState("");
    const [valorTexto, setValorTexto] = useState("");
    const [categoriaId, setCategoriaId] = useState<string>("");
    const [dataVencimento, setDataVencimento] = useState(() => {
        const hoje = new Date();
        const ano = hoje.getFullYear();
        const mes = String(hoje.getMonth() + 1).padStart(2, "0");
        const dia = String(hoje.getDate()).padStart(2, "0");
        return `${ano}-${mes}-${dia}`;
    });
    const [jaFoiPaga, setJaFoiPaga] = useState(false);
    const [salvando, setSalvando] = useState(false);

    const categoriaSelecionada = categoriaId || (categorias.length > 0 ? categorias[0].id : "");

    async function handleSalvar() {
        if (!descricao.trim()) {
            Alert.alert("Campo obrigatório", "Por favor, informe a descrição da despesa.");
            return;
        }

        const valorNumerico = parseFloat(valorTexto.replace(",", "."));
        if (isNaN(valorNumerico) || valorNumerico <= 0) {
            Alert.alert("Valor inválido", "Informe um valor numérico válido (ex: 250.00).");
            return;
        }

        if (!categoriaSelecionada) {
            Alert.alert("Categoria obrigatória", "Selecione uma categoria para a despesa.");
            return;
        }

        if (!dataVencimento || dataVencimento.length < 10) {
            Alert.alert("Data inválida", "Informe a data no formato AAAA-MM-DD.");
            return;
        }

        try {
            setSalvando(true);
            await cadastrarDespesa({
                condominio_id: condominioId,
                categoria_id: categoriaSelecionada,
                descricao: descricao.trim(),
                valor: valorNumerico,
                data_vencimento: dataVencimento,
                data_pagamento: jaFoiPaga ? dataVencimento : null
            });

            Alert.alert("Sucesso", "Despesa cadastrada com sucesso!");
            setDescricao("");
            setValorTexto("");
            setJaFoiPaga(false);
            onCadastrada();
            onFechar();
        } catch (error: any) {
            console.error("Erro ao cadastrar despesa:", error);
            const msg = error.response?.data?.erro || "Não foi possível cadastrar a despesa.";
            Alert.alert("Erro", msg);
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
                        <Text style={styles.titulo}>Nova Despesa</Text>
                        <Text style={styles.subtitulo}>Lance uma nova conta ou custo do condomínio</Text>
                    </View>
                </View>

                {/* Formulário */}
                <View style={styles.card}>
                    <Text style={styles.label}>Descrição da Despesa</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex.: Conta de Luz - Áreas Comuns"
                        placeholderTextColor={cores.textoTerciario}
                        value={descricao}
                        onChangeText={setDescricao}
                    />

                    <Text style={styles.label}>Valor (R$)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="0,00"
                        placeholderTextColor={cores.textoTerciario}
                        keyboardType="decimal-pad"
                        value={valorTexto}
                        onChangeText={setValorTexto}
                    />

                    <Text style={styles.label}>Categoria</Text>
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false} 
                        style={styles.categoriasScroll}
                        contentContainerStyle={{ gap: 8 }}
                    >
                        {categorias.map(cat => {
                            const isAtiva = (cat.id === categoriaSelecionada);
                            return (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[styles.categoriaChip, isAtiva && styles.categoriaChipAtivo]}
                                    onPress={() => setCategoriaId(cat.id)}
                                >
                                    <Text style={[styles.categoriaChipTexto, isAtiva && styles.categoriaChipTextoAtivo]}>
                                        {cat.nome}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    <Text style={styles.label}>Data de Vencimento (AAAA-MM-DD)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex.: 2026-10-25"
                        placeholderTextColor={cores.textoTerciario}
                        value={dataVencimento}
                        onChangeText={setDataVencimento}
                    />

                    <View style={styles.switchLinha}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.switchLabel}>Já foi paga?</Text>
                            <Text style={styles.switchSub}>Registrar já como despesa liquidada</Text>
                        </View>
                        <Switch
                            value={jaFoiPaga}
                            onValueChange={setJaFoiPaga}
                            trackColor={{ false: cores.borda, true: cores.primaria }}
                            thumbColor={cores.branco}
                        />
                    </View>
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
                                <Ionicons name="checkmark-circle-outline" size={18} color={cores.branco} />
                                <Text style={styles.botaoSalvarTexto}>Cadastrar Despesa</Text>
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
        categoriasScroll: {
            flexDirection: "row",
            marginVertical: 4,
        },
        categoriaChip: {
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor: cores.superficieSutil,
            borderWidth: 1,
            borderColor: cores.borda,
        },
        categoriaChipAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        categoriaChipTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.textoSecundario,
        },
        categoriaChipTextoAtivo: {
            color: cores.branco,
        },
        switchLinha: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 18,
            paddingTop: 14,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },
        switchLabel: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
        },
        switchSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
            marginTop: 2,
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
