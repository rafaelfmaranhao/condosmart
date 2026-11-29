import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import { criarEnquete } from "@/services/enqueteService";
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";

interface ModalNovaEnqueteProps {
    visivel: boolean;
    onFechar: () => void;
    onSucesso: () => void;
    condominioId: string;
}

export function ModalNovaEnquete({
    visivel,
    onFechar,
    onSucesso,
    condominioId
}: ModalNovaEnqueteProps) {
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
    const modalFormStyles = useModalFormStyles();
    const [pergunta, setPergunta] = useState("");
    const [diasDuracao, setDiasDuracao] = useState(7);
    const [opcoes, setOpcoes] = useState<string[]>(["Sim", "Não"]);
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (visivel) {
            setPergunta("");
            setDiasDuracao(7);
            setOpcoes(["Sim", "Não"]);
            setErro("");
        }
    }, [visivel]);

    function handleFechar() {
        setPergunta("");
        setDiasDuracao(7);
        setOpcoes(["Sim", "Não"]);
        setErro("");
        onFechar();
    }

    function handleAlterarTextoOpcao(indice: number, valor: string) {
        const novas = [...opcoes];
        novas[indice] = valor;
        setOpcoes(novas);
        if (erro) setErro("");
    }

    function handleAdicionarOpcao() {
        if (opcoes.length >= 6) {
            setErro("Limite máximo de 6 opções atingido.");
            return;
        }
        setOpcoes([...opcoes, ""]);
        if (erro) setErro("");
    }

    function handleRemoverOpcao(indice: number) {
        if (opcoes.length <= 2) {
            setErro("A enquete precisa ter pelo menos 2 opções.");
            return;
        }
        const novas = opcoes.filter((_, i) => i !== indice);
        setOpcoes(novas);
        if (erro) setErro("");
    }

    async function handleSalvar() {
        if (!pergunta.trim()) {
            setErro("Por favor, digite a pergunta da enquete.");
            return;
        }

        const opcoesValidas = opcoes.map((o) => o.trim()).filter((o) => o.length > 0);
        if (opcoesValidas.length < 2) {
            setErro("A enquete precisa ter pelo menos 2 opções preenchidas.");
            return;
        }

        try {
            setSalvando(true);
            setErro("");

            // Calcula a data de encerramento
            const dataEncerramento = new Date();
            dataEncerramento.setDate(dataEncerramento.getDate() + diasDuracao);

            await criarEnquete({
                condominio_id: condominioId,
                pergunta: pergunta.trim(),
                encerra_em: dataEncerramento.toISOString(),
                opcoes: opcoesValidas
            });

            handleFechar();
            onSucesso();
        } catch (error: any) {
            setErro(error.message || "Não foi possível criar a enquete.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <ModalBase
            visivel={visivel}
            onFechar={handleFechar}
            titulo="Nova Enquete / Votação"
            subtitulo="Consulte a opinião dos moradores sobre decisões do condomínio"
            icone="stats-chart"
            erro={erro}
            salvando={salvando}
            textoSalvar="Publicar Enquete"
            onSalvar={handleSalvar}
        >
            {/* Pergunta */}
            <Text style={modalFormStyles.label}>Pergunta da Enquete *</Text>
            <TextInput
                style={[
                    modalFormStyles.input,
                    styles.perguntaInput,
                    erro ? modalFormStyles.inputErro : null
                ]}
                placeholder="Ex.: Aprovação da reforma da pintura da fachada?"
                placeholderTextColor={cores.textoTerciario}
                value={pergunta}
                onChangeText={(txt) => {
                    setPergunta(txt);
                    if (erro) setErro("");
                }}
                autoFocus={true}
                multiline
                numberOfLines={2}
            />

            {/* Prazo de Duração */}
            <Text style={modalFormStyles.label}>Duração da Votação</Text>
            <View style={styles.duracaoLinha}>
                {[3, 7, 15, 30].map((dias) => {
                    const selecionado = diasDuracao === dias;
                    return (
                        <TouchableOpacity
                            key={dias}
                            style={[
                                styles.duracaoPill,
                                selecionado && styles.duracaoPillAtivo
                            ]}
                            onPress={() => setDiasDuracao(dias)}
                            activeOpacity={0.7}
                        >
                            <Text style={[
                                styles.duracaoPillTexto,
                                selecionado && styles.duracaoPillTextoAtivo
                            ]}>
                                {dias} dias
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Opções de Resposta */}
            <View style={styles.opcoesHeader}>
                <Text style={[modalFormStyles.label, { marginBottom: 0 }]}>
                    Opções de Resposta * (mínimo 2)
                </Text>
                {opcoes.length < 6 && (
                    <TouchableOpacity
                        onPress={handleAdicionarOpcao}
                        style={styles.botaoAdicionarOpcao}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="add" size={14} color={cores.primaria} />
                        <Text style={styles.botaoAdicionarOpcaoTexto}>Adicionar Opção</Text>
                    </TouchableOpacity>
                )}
            </View>

            {opcoes.map((opcao, index) => (
                <View key={index} style={styles.opcaoItemLinha}>
                    <View style={styles.opcaoNumeroBadge}>
                        <Text style={styles.opcaoNumeroTexto}>{index + 1}</Text>
                    </View>
                    <TextInput
                        style={[styles.opcaoInput, erro ? modalFormStyles.inputErro : null]}
                        placeholder={`Opção ${index + 1}`}
                        placeholderTextColor={cores.textoTerciario}
                        value={opcao}
                        onChangeText={(txt) => handleAlterarTextoOpcao(index, txt)}
                    />
                    {opcoes.length > 2 && (
                        <TouchableOpacity
                            onPress={() => handleRemoverOpcao(index)}
                            style={styles.botaoRemoverOpcao}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Ionicons name="trash-outline" size={16} color={cores.erro} />
                        </TouchableOpacity>
                    )}
                </View>
            ))}
        </ModalBase>
    );
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    return StyleSheet.create({
        perguntaInput: {
            minHeight: 46,
        },
        duracaoLinha: {
            flexDirection: "row",
            gap: 8,
            marginBottom: 16,
        },
        duracaoPill: {
            flex: 1,
            paddingVertical: 8,
            borderRadius: 8,
            backgroundColor: cores.chipFundo,
            alignItems: "center",
            justifyContent: "center",
        },
        duracaoPillAtivo: {
            backgroundColor: cores.primaria,
        },
        duracaoPillTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: ehEscuro ? cores.textoSecundario : "#64748B",
        },
        duracaoPillTextoAtivo: {
            color: cores.branco,
        },
        opcoesHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 6,
        },
        botaoAdicionarOpcao: {
            flexDirection: "row",
            alignItems: "center",
            gap: 3,
            paddingVertical: 2,
            paddingHorizontal: 6,
        },
        botaoAdicionarOpcaoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.primaria,
        },
        opcaoItemLinha: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 8,
        },
        opcaoNumeroBadge: {
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: ehEscuro ? cores.superficieSutil : "#E2E8F0",
            alignItems: "center",
            justifyContent: "center",
        },
        opcaoNumeroTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 11,
            color: ehEscuro ? cores.textoSecundario : "#475569",
        },
        opcaoInput: {
            flex: 1,
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.texto,
        },
        botaoRemoverOpcao: {
            padding: 6,
        },
    });
}
