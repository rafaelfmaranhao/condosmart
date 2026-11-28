import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { EnqueteItem } from "@/services/enqueteService";

interface CardEnquetesProps {
    enquetes: EnqueteItem[];
    loading?: boolean;
    onVotar: (enqueteId: string, opcaoId: string) => Promise<void>;
    onDeletar?: (enqueteId: string) => Promise<void>;
}

export function CardEnquetes({ enquetes, loading, onVotar, onDeletar }: CardEnquetesProps) {
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const [votandoOpcaoId, setVotandoOpcaoId] = useState<string | null>(null);
    const [deletandoId, setDeletandoId] = useState<string | null>(null);

    async function handleVotar(enqueteId: string, opcaoId: string) {
        try {
            setVotandoOpcaoId(opcaoId);
            await onVotar(enqueteId, opcaoId);
        } catch (error: any) {
            const msg = error.message || "Erro ao registrar voto.";
            if (Platform.OS === "web") {
                window.alert(msg);
            } else {
                Alert.alert("Erro", msg);
            }
        } finally {
            setVotandoOpcaoId(null);
        }
    }

    function handleConfirmarExclusao(enqueteId: string, pergunta: string) {
        if (!onDeletar) return;

        const msg = `Deseja realmente excluir a enquete "${pergunta}"?`;
        if (Platform.OS === "web") {
            if (window.confirm(msg)) {
                executarExclusao(enqueteId);
            }
        } else {
            Alert.alert("Excluir Enquete", msg, [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Excluir",
                    style: "destructive",
                    onPress: () => executarExclusao(enqueteId)
                }
            ]);
        }
    }

    async function executarExclusao(enqueteId: string) {
        if (!onDeletar) return;
        try {
            setDeletandoId(enqueteId);
            await onDeletar(enqueteId);
        } catch (error: any) {
            const msg = error.message || "Erro ao excluir enquete.";
            if (Platform.OS === "web") {
                window.alert(msg);
            } else {
                Alert.alert("Erro", msg);
            }
        } finally {
            setDeletandoId(null);
        }
    }

    function formatarData(dataStr?: string | null) {
        if (!dataStr) return "Indisponível";
        try {
            const d = new Date(dataStr);
            return d.toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric"
            });
        } catch {
            return dataStr;
        }
    }

    return (
        <View style={styles.card}>
            {/* Header da Seção */}
            <View style={styles.headerSecao}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Ionicons name="stats-chart" size={18} color={cores.primaria} />
                    <Text style={styles.tituloSecao}>Enquetes e Votações</Text>
                </View>
                <Text style={styles.subtituloSecao}>{enquetes.length} registradas</Text>
            </View>

            {loading ? (
                <ActivityIndicator size="small" color={cores.primaria} style={{ marginVertical: 20 }} />
            ) : !enquetes || enquetes.length === 0 ? (
                <View style={styles.vazioContainer}>
                    <Ionicons name="checkbox-outline" size={32} color={cores.bordaForte} />
                    <Text style={styles.vazioTexto}>
                        Nenhuma enquete ativa no momento.
                    </Text>
                    <Text style={styles.vazioSubtexto}>
                        Crie uma nova enquete para consultar a opinião dos moradores.
                    </Text>
                </View>
            ) : (
                <View style={styles.listaEnquetes}>
                    {enquetes.map((enquete) => {
                        const jaVotou = enquete.ja_votei || !!enquete.meu_voto_opcao_id;
                        const encerrada = enquete.encerrada;
                        const totalGeral = enquete.total_votos_enquetes || 0;

                        return (
                            <View key={enquete.id} style={styles.enqueteItem}>
                                {/* Topo da Enquete */}
                                <View style={styles.enqueteTopo}>
                                    <View style={{ flex: 1, marginRight: 8 }}>
                                        <Text style={styles.enquetePergunta}>
                                            {enquete.pergunta}
                                        </Text>
                                        <View style={styles.enqueteMetaLinha}>
                                            <View style={[
                                                styles.statusBadge,
                                                encerrada ? styles.statusBadgeEncerrada : styles.statusBadgeAtiva
                                            ]}>
                                                <View style={[
                                                    styles.statusPonto,
                                                    encerrada
                                                        ? { backgroundColor: cores.erro }
                                                        : { backgroundColor: cores.sucesso }
                                                ]} />
                                                <Text style={[
                                                    styles.statusBadgeTexto,
                                                    encerrada
                                                        ? { color: cores.erro }
                                                        : { color: cores.sucesso }
                                                ]}>
                                                    {encerrada ? "Encerrada" : "Aberta para Voto"}
                                                </Text>
                                            </View>
                                            <Text style={styles.enqueteData}>
                                                Encerra em: {formatarData(enquete.encerra_em)}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Botão de Excluir Enquete */}
                                    {onDeletar && (
                                        <TouchableOpacity
                                            style={styles.botaoExcluir}
                                            onPress={() => handleConfirmarExclusao(enquete.id, enquete.pergunta)}
                                            disabled={deletandoId === enquete.id}
                                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                        >
                                            {deletandoId === enquete.id ? (
                                                <ActivityIndicator size="small" color={cores.erro} />
                                            ) : (
                                                <Ionicons name="trash-outline" size={16} color={cores.erro} />
                                            )}
                                        </TouchableOpacity>
                                    )}
                                </View>

                                {/* Opções de Voto */}
                                <View style={styles.opcoesLista}>
                                    {enquete.opcoes.map((opcao) => {
                                        const meuVotoNesta = enquete.meu_voto_opcao_id === opcao.id;
                                        const percentual = opcao.percentual !== undefined 
                                            ? opcao.percentual 
                                            : (totalGeral > 0 ? Math.round((opcao.total_votos / totalGeral) * 100) : 0);
                                        const emProcessoDeVoto = votandoOpcaoId === opcao.id;

                                        // Se o usuário ainda não votou e a enquete está aberta -> Opção Clicável para Votar
                                        if (!jaVotou && !encerrada) {
                                            return (
                                                <TouchableOpacity
                                                    key={opcao.id}
                                                    style={[
                                                        styles.opcaoBotaoVotar,
                                                        emProcessoDeVoto && styles.opcaoBotaoVotando
                                                    ]}
                                                    onPress={() => handleVotar(enquete.id, opcao.id)}
                                                    disabled={emProcessoDeVoto}
                                                    activeOpacity={0.7}
                                                >
                                                    <View style={styles.opcaoRadio}>
                                                        {emProcessoDeVoto ? (
                                                            <ActivityIndicator size="small" color={cores.primaria} />
                                                        ) : (
                                                            <Ionicons name="radio-button-off" size={18} color={cores.primaria} />
                                                        )}
                                                    </View>
                                                    <Text style={styles.opcaoTextoVotar}>
                                                        {opcao.texto}
                                                    </Text>
                                                </TouchableOpacity>
                                            );
                                        }

                                        // Se já votou OU a enquete encerrou -> Exibe Barras de Progresso e Resultado
                                        return (
                                            <View key={opcao.id} style={[
                                                styles.opcaoResultadoItem,
                                                meuVotoNesta && styles.opcaoResultadoMeuVoto
                                            ]}>
                                                {/* Barra de Progresso no Fundo */}
                                                <View 
                                                    style={[
                                                        styles.barraProgressoFundo,
                                                        { width: `${Math.min(percentual, 100)}%` },
                                                        meuVotoNesta && styles.barraProgressoMeuVoto
                                                    ]} 
                                                />

                                                {/* Conteúdo da Opção */}
                                                <View style={styles.opcaoResultadoConteudo}>
                                                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1, marginRight: 8 }}>
                                                        {meuVotoNesta && (
                                                            <Ionicons
                                                                name="checkmark-circle"
                                                                size={16}
                                                                color={ehEscuro ? cores.primaria : "#0284C7"}
                                                            />
                                                        )}
                                                        <Text style={[
                                                            styles.opcaoResultadoTexto,
                                                            meuVotoNesta && styles.opcaoResultadoTextoDestaque
                                                        ]} numberOfLines={2}>
                                                            {opcao.texto}
                                                        </Text>
                                                    </View>

                                                    <View style={styles.opcaoMetricas}>
                                                        <Text style={styles.opcaoPercentualTexto}>
                                                            {percentual}%
                                                        </Text>
                                                        <Text style={styles.opcaoVotosContador}>
                                                            ({opcao.total_votos})
                                                        </Text>
                                                    </View>
                                                </View>
                                            </View>
                                        );
                                    })}
                                </View>

                                {/* Rodapé com Total de Votos */}
                                <View style={styles.enqueteRodape}>
                                    <Text style={styles.totalVotosTexto}>
                                        Total de votos: <Text style={{ fontFamily: "Inter_700Bold" }}>{totalGeral}</Text>
                                    </Text>
                                    {jaVotou && (
                                        <View style={styles.jaVotouBadge}>
                                            <Ionicons
                                                name="checkmark-done"
                                                size={12}
                                                color={ehEscuro ? cores.primaria : "#0284C7"}
                                            />
                                            <Text style={styles.jaVotouTexto}>Você já participou</Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        );
                    })}
                </View>
            )}
        </View>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        card: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 16,
            marginBottom: 20,
            elevation: 2,
        },
        headerSecao: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
        },
        tituloSecao: {
            fontFamily: "Inter_700Bold",
            fontSize: 15,
            color: cores.texto,
        },
        subtituloSecao: {
            fontFamily: "Inter_500Medium",
            fontSize: 12,
            color: cores.textoSuave,
        },
        vazioContainer: {
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 24,
            gap: 6,
        },
        vazioTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: ehEscuro ? cores.textoSecundario : "#64748B",
            textAlign: "center",
        },
        vazioSubtexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: ehEscuro ? cores.textoSuave : "#94A3B8",
            textAlign: "center",
            maxWidth: 280,
        },
        listaEnquetes: {
            gap: 16,
        },
        enqueteItem: {
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.borda : "#E2E8F0",
            borderRadius: 14,
            padding: 14,
        },
        enqueteTopo: {
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
            marginBottom: 12,
        },
        enquetePergunta: {
            fontFamily: "Inter_700Bold",
            fontSize: 14,
            color: ehEscuro ? cores.texto : "#1E293B",
            marginBottom: 6,
            lineHeight: 20,
        },
        enqueteMetaLinha: {
            flexDirection: "row",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
        },
        statusBadge: {
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 12,
            gap: 5,
        },
        statusBadgeAtiva: {
            backgroundColor: cores.sucessoFundo,
        },
        statusBadgeEncerrada: {
            backgroundColor: ehEscuro ? cores.erroFundo : "#FEE2E2",
        },
        statusPonto: {
            width: 6,
            height: 6,
            borderRadius: 3,
        },
        statusBadgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
        },
        enqueteData: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: ehEscuro ? cores.textoSuave : "#64748B",
        },
        botaoExcluir: {
            padding: 6,
        },
        opcoesLista: {
            gap: 8,
            marginVertical: 4,
        },
        opcaoBotaoVotar: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingVertical: 10,
            paddingHorizontal: 12,
            gap: 10,
        },
        opcaoBotaoVotando: {
            opacity: 0.6,
        },
        opcaoRadio: {
            width: 20,
            alignItems: "center",
            justifyContent: "center",
        },
        opcaoTextoVotar: {
            fontFamily: "Inter_500Medium",
            fontSize: 13,
            color: ehEscuro ? cores.textoSecundario : "#334155",
            flex: 1,
        },
        opcaoResultadoItem: {
            position: "relative",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.borda : "#E2E8F0",
            borderRadius: 10,
            overflow: "hidden",
            minHeight: 40,
            justifyContent: "center",
        },
        opcaoResultadoMeuVoto: {
            borderColor: ehEscuro ? cores.primariaBorda : "#BAE6FD",
            backgroundColor: ehEscuro ? cores.primariaFundo : "#F0F9FF",
        },
        barraProgressoFundo: {
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            backgroundColor: ehEscuro ? cores.superficieSutil : "#E2E8F0",
            opacity: 0.55,
        },
        barraProgressoMeuVoto: {
            backgroundColor: ehEscuro ? cores.primariaBorda : "#BAE6FD",
            opacity: 0.65,
        },
        opcaoResultadoConteudo: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 10,
            paddingHorizontal: 12,
            zIndex: 1,
        },
        opcaoResultadoTexto: {
            fontFamily: "Inter_500Medium",
            fontSize: 12.5,
            color: ehEscuro ? cores.textoSecundario : "#334155",
        },
        opcaoResultadoTextoDestaque: {
            fontFamily: "Inter_600SemiBold",
            color: ehEscuro ? cores.primariaTextoSuave : "#0369A1",
        },
        opcaoMetricas: {
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
        },
        opcaoPercentualTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 12,
            color: ehEscuro ? cores.texto : "#1E293B",
        },
        opcaoVotosContador: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: ehEscuro ? cores.textoSuave : "#64748B",
        },
        enqueteRodape: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 10,
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: ehEscuro ? cores.borda : "#E2E8F0",
        },
        totalVotosTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: ehEscuro ? cores.textoSuave : "#64748B",
        },
        jaVotouBadge: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: ehEscuro ? cores.primariaFundo : "#E0F2FE",
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 8,
            gap: 4,
        },
        jaVotouTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 10.5,
            color: ehEscuro ? cores.primaria : "#0284C7",
        },
    });
