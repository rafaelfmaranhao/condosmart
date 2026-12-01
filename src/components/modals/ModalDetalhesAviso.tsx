import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ModalBase } from "./ModalBase";
import { Aviso } from "@/services/avisoService";
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";
import { useAuth } from "@/screens/auth/AuthContext";

interface ModalDetalhesAvisoProps {
    visivel: boolean;
    aviso: Aviso | null;
    onFechar: () => void;
    onExcluir?: (id: string) => Promise<void> | void;
}

function formatarDataHora(dataString?: string) {
    if (!dataString) return "";
    try {
        const data = new Date(dataString);
        return data.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch {
        return dataString;
    }
}

export function ModalDetalhesAviso({
    visivel,
    aviso,
    onFechar,
    onExcluir,
}: ModalDetalhesAvisoProps) {
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const { usuario } = useAuth();
    const [excluindo, setExcluindo] = useState(false);
    const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

    if (!aviso) return null;

    const ehParticular = Boolean(aviso.destinatario_id);
    const paraVoce =
        ehParticular &&
        Boolean(usuario?.usuarioId) &&
        String(aviso.destinatario_id) === String(usuario?.usuarioId);

    async function handleExcluir() {
        if (!aviso || !onExcluir) return;
        try {
            setExcluindo(true);
            await onExcluir(aviso.id);
            setConfirmandoExclusao(false);
            onFechar();
        } catch (error) {
            console.error("Erro ao excluir aviso:", error);
        } finally {
            setExcluindo(false);
        }
    }

    function handleFechar() {
        if (excluindo) return;
        setConfirmandoExclusao(false);
        onFechar();
    }

    return (
        <ModalBase
            visivel={visivel}
            onFechar={handleFechar}
            titulo={aviso.titulo}
            subtitulo={`Publicado em ${formatarDataHora(aviso.criado_em) || "Data indisponível"}`}
            icone={ehParticular ? "lock-closed-outline" : "megaphone-outline"}
            corDestaque={ehParticular ? cores.roxo : ehEscuro ? cores.primaria : "#1769A9"}
            corIconeFundo={ehParticular ? cores.roxoFundo : ehEscuro ? cores.primariaFundo : "#D1E6F7"}
            maxWidth={480}
            salvando={excluindo}
            rodapeCustomizado={
                confirmandoExclusao ? (
                    <View style={styles.confirmacaoContainer}>
                        <Text style={styles.confirmacaoTexto}>
                            Tem certeza de que deseja apagar este aviso?
                        </Text>
                        <View style={styles.botoesLinha}>
                            <TouchableOpacity
                                style={styles.botaoCancelar}
                                onPress={() => setConfirmandoExclusao(false)}
                                disabled={excluindo}
                            >
                                <Text style={styles.botaoCancelarTexto}>Voltar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.botaoExcluirConfirmado}
                                onPress={handleExcluir}
                                disabled={excluindo}
                            >
                                {excluindo ? (
                                    <ActivityIndicator size="small" color={cores.branco} />
                                ) : (
                                    <>
                                        <Ionicons name="trash-outline" size={16} color={cores.branco} />
                                        <Text style={styles.botaoExcluirConfirmadoTexto}>
                                            Sim, apagar
                                        </Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <View style={styles.botoesLinha}>
                        {onExcluir && (
                            <TouchableOpacity
                                style={styles.botaoExcluir}
                                onPress={() => setConfirmandoExclusao(true)}
                            >
                                <Ionicons name="trash-outline" size={16} color={cores.erro} />
                                <Text style={styles.botaoExcluirTexto}>Excluir</Text>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            style={styles.botaoPrincipal}
                            onPress={handleFechar}
                        >
                            <Text style={styles.botaoPrincipalTexto}>Fechar</Text>
                        </TouchableOpacity>
                    </View>
                )
            }
        >
            {ehParticular && (
                <View style={styles.bannerParticular}>
                    <Ionicons name="lock-closed-outline" size={15} color={cores.roxo} />
                    <Text style={styles.bannerParticularTexto}>
                        {paraVoce
                            ? "Aviso particular direcionado a você"
                            : `Aviso particular enviado para ${aviso.destinatario_nome || "usuário"}`}
                    </Text>
                </View>
            )}

            <View style={styles.conteudoContainer}>
                <Text style={styles.conteudoTexto}>{aviso.conteudo}</Text>
            </View>
        </ModalBase>
    );
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    return StyleSheet.create({
        bannerParticular: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: cores.roxoFundo,
            borderWidth: 1,
            borderColor: cores.roxoBorda,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 9,
            marginBottom: 12,
        },
        bannerParticularTexto: {
            flex: 1,
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.roxo,
        },
        conteudoContainer: {
            backgroundColor: ehEscuro ? cores.superficieSecundaria : "#F7F9FC",
            borderRadius: 10,
            padding: 12,
        },
        conteudoTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 14,
            color: ehEscuro ? cores.textoSecundario : "#3A3A38",
            lineHeight: 22,
        },
        botoesLinha: {
            flexDirection: "row",
            gap: 10,
            justifyContent: "flex-end",
        },
        botaoPrincipal: {
            flex: 1,
            backgroundColor: ehEscuro ? cores.primaria : "#227DC3",
            borderRadius: 10,
            paddingVertical: 12,
            alignItems: "center",
            justifyContent: "center",
        },
        botaoPrincipalTexto: {
            color: cores.branco,
            fontFamily: "Inter_700Bold",
            fontSize: 14,
        },
        botaoExcluir: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            backgroundColor: cores.erroFundo,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.erroBorda : "#F5C6C6",
            borderRadius: 10,
            paddingVertical: 12,
            paddingHorizontal: 16,
        },
        botaoExcluirTexto: {
            color: cores.erro,
            fontFamily: "Inter_700Bold",
            fontSize: 14,
        },
        confirmacaoContainer: {
            backgroundColor: ehEscuro ? cores.erroFundoSuave : "#FFF5F5",
            borderWidth: 1,
            borderColor: ehEscuro ? cores.erroBorda : "#FAD2D2",
            borderRadius: 10,
            padding: 12,
            gap: 10,
        },
        confirmacaoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.erro,
            textAlign: "center",
        },
        botaoCancelar: {
            flex: 1,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.borda : "#D3DCE1",
            borderRadius: 8,
            paddingVertical: 10,
            alignItems: "center",
            backgroundColor: ehEscuro ? cores.superficieSutil : "#FFFFFF",
        },
        botaoCancelarTexto: {
            color: ehEscuro ? cores.textoSecundario : "#5C5A56",
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
        },
        botaoExcluirConfirmado: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            backgroundColor: ehEscuro ? "#DC2626" : "#B44D4D",
            borderRadius: 8,
            paddingVertical: 10,
        },
        botaoExcluirConfirmadoTexto: {
            color: cores.branco,
            fontFamily: "Inter_700Bold",
            fontSize: 13,
        },
    });
}
