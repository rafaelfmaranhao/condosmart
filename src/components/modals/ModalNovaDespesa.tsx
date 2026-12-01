import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    Platform,
    Switch
} from "react-native";
import { CategoriaItem, cadastrarDespesa } from "@/services/financeiroService";
import { useTema } from "@/contexts/ThemeContext";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import { CampoData } from "@/components/CampoData";
import { dataBrParaIso, hojeBr, validarDataBr } from "@/utils/formatadores";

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
    const [dataVencimento, setDataVencimento] = useState(() => hojeBr());
    const [jaFoiPaga, setJaFoiPaga] = useState(false);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    useEffect(() => {
        if (visivel) {
            setErro("");
        }
    }, [visivel]);

    const categoriaSelecionada = categoriaId || (categorias.length > 0 ? categorias[0].id : "");

    function notificarSucesso(mensagem: string) {
        if (Platform.OS === "web") {
            window.alert(mensagem);
        } else {
            Alert.alert("Sucesso", mensagem);
        }
    }

    async function handleSalvar() {
        setErro("");

        if (!descricao.trim()) {
            setErro("Por favor, informe a descrição da despesa.");
            return;
        }

        const valorNumerico = parseFloat(valorTexto.replace(",", "."));
        if (isNaN(valorNumerico) || valorNumerico <= 0) {
            setErro("Informe um valor numérico válido (ex: 250,00).");
            return;
        }

        if (!categoriaSelecionada) {
            setErro("Selecione uma categoria para a despesa.");
            return;
        }

        if (!validarDataBr(dataVencimento)) {
            setErro("Informe uma data válida no formato DD/MM/AAAA.");
            return;
        }

        const dataIso = dataBrParaIso(dataVencimento);

        try {
            setSalvando(true);
            await cadastrarDespesa({
                condominio_id: condominioId,
                categoria_id: categoriaSelecionada,
                descricao: descricao.trim(),
                valor: valorNumerico,
                data_vencimento: dataIso,
                data_pagamento: jaFoiPaga ? dataIso : null
            });

            notificarSucesso("Despesa cadastrada com sucesso!");
            setDescricao("");
            setValorTexto("");
            setJaFoiPaga(false);
            setErro("");
            onCadastrada();
            onFechar();
        } catch (error: any) {
            console.error("Erro ao cadastrar despesa:", error);
            const msg = error.response?.data?.erro || error.message || "Não foi possível cadastrar a despesa.";
            setErro(msg);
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
            erro={erro}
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

            <CampoData
                label="Data de Vencimento"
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
