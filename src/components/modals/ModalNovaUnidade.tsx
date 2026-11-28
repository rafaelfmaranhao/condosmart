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
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";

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
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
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
                            <Ionicons name="home-outline" size={20} color={cores.primaria} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.titulo}>Nova Unidade / Apartamento</Text>
                            <Text style={styles.subtitulo}>Cadastre um novo imóvel vinculado a um bloco</Text>
                        </View>
                        <TouchableOpacity onPress={handleFechar} style={styles.botaoFechar}>
                            <Ionicons name="close" size={20} color={cores.textoSuave} />
                        </TouchableOpacity>
                    </View>

                    {/* Seleção do Bloco */}
                    <Text style={styles.label}>Selecione o Bloco *</Text>
                    {blocos.length === 0 ? (
                        <View style={styles.avisoSemBloco}>
                            <Ionicons
                                name="alert-circle-outline"
                                size={18}
                                color={ehEscuro ? cores.aviso : "#D97706"}
                            />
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
                                            color={selecionado ? cores.branco : cores.textoSecundario} 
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
                        placeholderTextColor={cores.textoTerciario}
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
                            style={[
                                styles.botaoSalvar, 
                                (salvando || blocos.length === 0) && { opacity: 0.7 }
                            ]}
                            onPress={handleSalvar}
                            disabled={salvando || blocos.length === 0}
                            activeOpacity={0.8}
                        >
                            {salvando ? (
                                <ActivityIndicator color={cores.branco} size="small" />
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
            maxWidth: 440,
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
            backgroundColor: ehEscuro ? cores.chipFundo : "#F2F2F2",
            paddingHorizontal: 12,
            paddingVertical: 7,
            borderRadius: 8,
            gap: 6,
            borderWidth: 1,
            borderColor: "transparent",
        },
        blocoPillAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        blocoPillTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSecundario,
        },
        blocoPillTextoAtivo: {
            color: cores.branco,
        },
        avisoSemBloco: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: ehEscuro ? cores.avisoFundo : "#FEF3C7",
            padding: 12,
            borderRadius: 10,
            gap: 8,
            marginBottom: 16,
        },
        avisoSemBlocoTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: ehEscuro ? cores.aviso : "#92400E",
            flex: 1,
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
