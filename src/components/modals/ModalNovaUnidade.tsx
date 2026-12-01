import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BlocoItem, criarUnidade } from "@/services/unidadeService";
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";
import { ModalBase, useModalFormStyles } from "./ModalBase";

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
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const formStyles = useModalFormStyles();
    const [blocoId, setBlocoId] = useState<string>("");
    const [numero, setNumero] = useState<string>("");
    const [erro, setErro] = useState<string>("");
    const [salvando, setSalvando] = useState<boolean>(false);
    const estavaVisivelRef = useRef<boolean>(false);

    useEffect(() => {
        if (visivel && !estavaVisivelRef.current) {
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
        estavaVisivelRef.current = visivel;
    }, [visivel, blocoPreSelecionadoId, blocos]);

    useEffect(() => {
        if (visivel && !blocoId && blocos.length > 0) {
            setBlocoId(blocoPreSelecionadoId || blocos[0].id);
        }
    }, [visivel, blocoId, blocoPreSelecionadoId, blocos]);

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
        <ModalBase
            visivel={visivel}
            onFechar={handleFechar}
            titulo="Nova Unidade / Apartamento"
            subtitulo="Cadastre um novo imóvel vinculado a um bloco"
            icone="home-outline"
            erro={erro}
            salvando={salvando}
            desabilitarSalvar={blocos.length === 0}
            textoSalvar="Cadastrar Unidade"
            onSalvar={handleSalvar}
            maxWidth={440}
        >
            {/* Seleção do Bloco */}
            <Text style={formStyles.label}>Selecione o Bloco *</Text>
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
                    style={formStyles.chipsScroll}
                >
                    {blocos.map((b) => {
                        const selecionado = b.id === blocoId;
                        return (
                            <TouchableOpacity
                                key={b.id}
                                style={[
                                    formStyles.chipItem,
                                    selecionado && formStyles.chipItemAtivo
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
                                    formStyles.chipTexto,
                                    selecionado && formStyles.chipTextoAtivo
                                ]}>
                                    {b.nome}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            )}

            {/* Número / Identificação */}
            <Text style={formStyles.label}>Número ou Identificação da Unidade *</Text>
            <TextInput
                style={[formStyles.input, erro ? formStyles.inputErro : null]}
                placeholder="Ex.: 101, 204B, Casa 12, Cobertura 01"
                placeholderTextColor={cores.textoTerciario}
                value={numero}
                onChangeText={(txt) => {
                    setNumero(txt);
                    if (erro) setErro("");
                }}
                autoFocus={true}
            />
        </ModalBase>
    );
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    return StyleSheet.create({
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
    });
}
