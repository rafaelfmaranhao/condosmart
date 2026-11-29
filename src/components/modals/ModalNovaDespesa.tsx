import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    Switch
} from "react-native";
import { CategoriaItem, cadastrarDespesa } from "@/services/financeiroService";
import { useTema } from "@/contexts/ThemeContext";
import { ModalBase, useModalFormStyles } from "./ModalBase";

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
    const { cores } = useTema();
    const formStyles = useModalFormStyles();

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
        <ModalBase
            visivel={visivel}
            onFechar={onFechar}
            titulo="Nova Despesa"
            subtitulo="Lance uma nova conta ou custo do condomínio"
            icone="receipt-outline"
            salvando={salvando}
            textoSalvar="Cadastrar Despesa"
            onSalvar={handleSalvar}
        >
            <Text style={formStyles.label}>Descrição da Despesa</Text>
            <TextInput
                style={formStyles.input}
                placeholder="Ex.: Conta de Luz - Áreas Comuns"
                placeholderTextColor={cores.textoTerciario}
                value={descricao}
                onChangeText={setDescricao}
            />

            <Text style={formStyles.label}>Valor (R$)</Text>
            <TextInput
                style={formStyles.input}
                placeholder="0,00"
                placeholderTextColor={cores.textoTerciario}
                keyboardType="decimal-pad"
                value={valorTexto}
                onChangeText={setValorTexto}
            />

            <Text style={formStyles.label}>Categoria</Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={formStyles.chipsScroll}
            >
                {categorias.map(cat => {
                    const isAtiva = (cat.id === categoriaSelecionada);
                    return (
                        <TouchableOpacity
                            key={cat.id}
                            style={[formStyles.chipItem, isAtiva && formStyles.chipItemAtivo]}
                            onPress={() => setCategoriaId(cat.id)}
                        >
                            <Text style={[formStyles.chipTexto, isAtiva && formStyles.chipTextoAtivo]}>
                                {cat.nome}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            <Text style={formStyles.label}>Data de Vencimento (AAAA-MM-DD)</Text>
            <TextInput
                style={formStyles.input}
                placeholder="Ex.: 2026-10-25"
                placeholderTextColor={cores.textoTerciario}
                value={dataVencimento}
                onChangeText={setDataVencimento}
            />

            <View style={formStyles.switchLinha}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={[formStyles.label, { marginBottom: 0 }]}>Já foi paga?</Text>
                    <Text style={formStyles.switchSub}>Registrar já como despesa liquidada</Text>
                </View>
                <Switch
                    value={jaFoiPaga}
                    onValueChange={setJaFoiPaga}
                    trackColor={{ false: cores.borda, true: cores.primaria }}
                    thumbColor={cores.branco}
                />
            </View>
        </ModalBase>
    );
}
