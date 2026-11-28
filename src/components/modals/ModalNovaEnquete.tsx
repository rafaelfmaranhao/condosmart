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
    const insets = useSafeAreaInsets();
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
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
        <Modal
            animationType="fade"
            transparent={true}
            visible={visivel}
            onRequestClose={handleFechar}
        >
            <View style={styles.overlay}>
                <View style={[styles.card, { marginTop: insets.top + 20, marginBottom: insets.bottom + 20 }]}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerIcone}>
                            <Ionicons name="stats-chart" size={20} color={cores.primaria} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.titulo}>Nova Enquete / Votação</Text>
                            <Text style={styles.subtitulo}>
                                Consulte a opinião dos moradores sobre decisões do condomínio
                            </Text>
                        </View>
                        <TouchableOpacity onPress={handleFechar} style={styles.botaoFechar}>
                            <Ionicons name="close" size={20} color={cores.textoSuave} />
                        </TouchableOpacity>
                    </View>

                    {/* Margem negativa + padding: evita que o ScrollView recorte as bordas/foco dos inputs */}
                    <ScrollView
                        style={{ marginHorizontal: -4 }}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 4, paddingTop: 4, paddingBottom: 10 }}
                    >
                        {/* Pergunta */}
                        <Text style={styles.label}>Pergunta da Enquete *</Text>
                        <TextInput
                            style={[styles.input, erro ? styles.inputErro : null]}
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
                        <Text style={styles.label}>Duração da Votação</Text>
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
                            <Text style={styles.label}>Opções de Resposta * (mínimo 2)</Text>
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
                                    style={[styles.opcaoInput, erro ? styles.inputErro : null]}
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

                        {/* Mensagem de Erro Inline */}
                        {erro ? (
                            <View style={styles.erroContainer}>
                                <Ionicons name="alert-circle" size={16} color={cores.erro} />
                                <Text style={styles.erroTexto}>{erro}</Text>
                            </View>
                        ) : null}
                    </ScrollView>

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
                                <Text style={styles.botaoSalvarTexto}>Publicar Enquete</Text>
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
            maxWidth: 460,
            maxHeight: "90%",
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
            marginBottom: 16,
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
            paddingVertical: 10,
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            color: cores.texto,
            marginBottom: 14,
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
            marginTop: 6,
            marginBottom: 8,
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
            marginTop: 10,
            borderTopWidth: 1,
            borderTopColor: ehEscuro ? cores.bordaSutil : "#F1F5F9",
            paddingTop: 12,
        },
        botaoCancelar: {
            paddingHorizontal: 16,
            paddingVertical: 10,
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
            paddingHorizontal: 18,
            paddingVertical: 10,
            borderRadius: 10,
            backgroundColor: cores.primaria,
            justifyContent: "center",
            alignItems: "center",
            minWidth: 140,
        },
        botaoSalvarTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.branco,
            fontWeight: "700",
        },
    });
}
