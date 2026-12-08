import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Switch } from "react-native";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import { criarEspaco } from "@/services/reservaService";
import { useTema } from "@/contexts/ThemeContext";
import { completarHoraInput, formatarHoraInput, validarHora } from "@/utils/formatadores";

interface ModalNovoEspacoProps {
    visivel: boolean;
    onFechar: () => void;
    onSucesso: () => void;
    condominioId: string;
}

export function ModalNovoEspaco({
    visivel,
    onFechar,
    onSucesso,
    condominioId,
}: ModalNovoEspacoProps) {
    const { cores, ehEscuro } = useTema();
    const modalFormStyles = useModalFormStyles();
    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [capacidade, setCapacidade] = useState("");
    const [taxa, setTaxa] = useState("0,00");
    const [abertura, setAbertura] = useState("");
    const [fechamento, setFechamento] = useState("");
    const [requerAprovacao, setRequerAprovacao] = useState(true);
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (visivel) {
            setNome("");
            setDescricao("");
            setCapacidade("");
            setTaxa("0,00");
            setAbertura("");
            setFechamento("");
            setRequerAprovacao(true);
            setErro("");
        }
    }, [visivel]);

    async function handleSalvar() {
        if (!nome.trim()) {
            setErro("Informe o nome do espaço comum.");
            return;
        }

        const valorNumerico = parseFloat(taxa.replace(",", "."));
        if (isNaN(valorNumerico) || valorNumerico < 0) {
            setErro("Informe um valor de taxa válido.");
            return;
        }

        const capNumerica = capacidade.trim() ? parseInt(capacidade.trim(), 10) : null;
        if (capNumerica !== null && (isNaN(capNumerica) || capNumerica <= 0)) {
            setErro("A capacidade deve ser um número inteiro maior que zero.");
            return;
        }

        const aberturaFinal = abertura.trim() ? completarHoraInput(abertura) : "08:00";
        const fechamentoFinal = fechamento.trim() ? completarHoraInput(fechamento) : "22:00";
        if (abertura.trim() && aberturaFinal !== abertura) {
            setAbertura(aberturaFinal);
        }
        if (fechamento.trim() && fechamentoFinal !== fechamento) {
            setFechamento(fechamentoFinal);
        }
        if (!validarHora(aberturaFinal) || !validarHora(fechamentoFinal)) {
            setErro("Informe horários válidos no formato HH:MM (Ex: 18:00)");
            return;
        }

        try {
            setSalvando(true);
            setErro("");
            await criarEspaco(condominioId, {
                nome: nome.trim(),
                descricao: descricao.trim() || null,
                capacidade: capNumerica,
                valor_taxa: valorNumerico,
                requer_aprovacao: requerAprovacao,
                horario_abertura: aberturaFinal,
                horario_fechamento: fechamentoFinal,
            });
            onFechar();
            onSucesso();
        } catch (error: any) {
            setErro(error.message || "Erro ao cadastrar espaço comum.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <ModalBase
            visivel={visivel}
            onFechar={onFechar}
            titulo="Novo Espaço Comum"
            subtitulo="Configure regras, horários e taxa de uso da área comum"
            icone="wine-outline"
            erro={erro}
            salvando={salvando}
            textoSalvar="Salvar Espaço"
            onSalvar={handleSalvar}
        >
            <Text style={modalFormStyles.label}>Nome do Espaço *</Text>
            <TextInput
                style={[modalFormStyles.input, erro && !nome.trim() ? modalFormStyles.inputErro : null]}
                placeholder="Ex.: Salão de Festas, Churrasqueira 01"
                placeholderTextColor={cores.textoTerciario}
                value={nome}
                onChangeText={(txt) => {
                    setNome(txt);
                    if (erro) setErro("");
                }}
            />

            <Text style={modalFormStyles.label}>Descrição (opcional)</Text>
            <TextInput
                style={modalFormStyles.input}
                placeholder="Ex.: Equipado com freezer, mesas e grelha"
                placeholderTextColor={cores.textoTerciario}
                value={descricao}
                onChangeText={setDescricao}
            />

            <View style={modalFormStyles.linhaInputs}>
                <View style={{ flex: 1 }}>
                    <Text style={modalFormStyles.label}>Capacidade (pessoas)</Text>
                    <TextInput
                        style={modalFormStyles.input}
                        placeholder="Ex.: 40"
                        placeholderTextColor={cores.textoTerciario}
                        keyboardType="numeric"
                        value={capacidade}
                        onChangeText={setCapacidade}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={modalFormStyles.label}>Taxa de Uso (R$)</Text>
                    <TextInput
                        style={modalFormStyles.input}
                        placeholder="0,00"
                        placeholderTextColor={cores.textoTerciario}
                        keyboardType="numeric"
                        value={taxa}
                        onChangeText={setTaxa}
                    />
                </View>
            </View>

            <View style={modalFormStyles.linhaInputs}>
                <View style={{ flex: 1 }}>
                    <Text style={modalFormStyles.label}>Abertura (HH:MM)</Text>
                    <TextInput
                        style={modalFormStyles.input}
                        placeholder="08:00"
                        placeholderTextColor={cores.textoTerciario}
                        keyboardType="numeric"
                        maxLength={5}
                        value={abertura}
                        onChangeText={(txt) => {
                            setAbertura(formatarHoraInput(txt));
                            if (erro) setErro("");
                        }}
                        onBlur={() => setAbertura((atual) => completarHoraInput(atual))}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={modalFormStyles.label}>Fechamento (HH:MM)</Text>
                    <TextInput
                        style={modalFormStyles.input}
                        placeholder="22:00"
                        placeholderTextColor={cores.textoTerciario}
                        keyboardType="numeric"
                        maxLength={5}
                        value={fechamento}
                        onChangeText={(txt) => {
                            setFechamento(formatarHoraInput(txt));
                            if (erro) setErro("");
                        }}
                        onBlur={() => setFechamento((atual) => completarHoraInput(atual))}
                    />
                </View>
            </View>

            <View style={modalFormStyles.switchLinha}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={modalFormStyles.label}>Exigir aprovação do síndico</Text>
                    <Text style={modalFormStyles.switchSub}>
                        Se desativado, a reserva é confirmada automaticamente
                    </Text>
                </View>
                <Switch
                    value={requerAprovacao}
                    onValueChange={setRequerAprovacao}
                    trackColor={{
                        false: cores.bordaForte,
                        true: ehEscuro ? cores.primariaBorda : "#93C5FD",
                    }}
                    thumbColor={
                        requerAprovacao
                            ? cores.primaria
                            : ehEscuro
                              ? cores.textoSecundario
                              : "#F8FAFC"
                    }
                />
            </View>
        </ModalBase>
    );
}
