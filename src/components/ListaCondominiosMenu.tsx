import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/screens/auth/AuthContext";
import { Condominio, listarCondominios } from "@/services/condominioService";
import { TrocaCondominio } from "@/components/TrocaCondominio";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

interface ListaCondominiosMenuProps {
    permitirCriar?: boolean;
    aoAbrirCriar?: () => void;
    gatilhoAtualizacao?: number;
    condominioTrocaExterno?: string | null;
    aoFecharTrocaExterna?: () => void;
}

export function ListaCondominiosMenu({
    permitirCriar = false,
    aoAbrirCriar,
    gatilhoAtualizacao = 0,
    condominioTrocaExterno = null,
    aoFecharTrocaExterna,
}: ListaCondominiosMenuProps) {
    const { usuario } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);

    const [condominios, setCondominios] = useState<Condominio[]>([]);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [trocandoId, setTrocandoId] = useState<string | null>(null);
    const [condominioTrocaInterno, setCondominioTrocaInterno] = useState<string | null>(null);

    const condominioTrocaAtivo = condominioTrocaExterno ?? condominioTrocaInterno;

    const carregarLista = useCallback(async (silencioso = false) => {
        if (!silencioso) {
            setCarregando(true);
        }

        try {
            const lista = await listarCondominios();
            setCondominios(lista);
        } catch (error) {
            console.error("Erro ao carregar lista de condomínios:", error);
            if (!silencioso) {
                if (Platform.OS === "web") {
                    window.alert("Não foi possível carregar os condomínios.");
                } else {
                    Alert.alert("Erro", "Não foi possível carregar os condomínios.");
                }
            }
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        void carregarLista(gatilhoAtualizacao > 0);
    }, [carregarLista, gatilhoAtualizacao, usuario?.vinculoId]);

    function confirmarTroca(condo: Condominio) {
        if (condo.id === usuario?.condominioId || trocandoId) return;

        const abrir = () => {
            setTrocandoId(condo.id);
            setCondominioTrocaInterno(condo.id);
            setTrocandoId(null);
        };

        if (Platform.OS === "web") {
            if (window.confirm(`Deseja alternar a visualização para "${condo.nome}"?`)) {
                abrir();
            }
        } else {
            Alert.alert(
                "Trocar Condomínio Ativo",
                `Deseja alternar a visualização para "${condo.nome}"?`,
                [
                    { text: "Cancelar", style: "cancel" },
                    { text: "Confirmar", onPress: abrir },
                ],
            );
        }
    }

    return (
        <>
            <TrocaCondominio
                exibirBotao={false}
                condominioIdInicial={condominioTrocaAtivo}
                aoFechar={() => {
                    setCondominioTrocaInterno(null);
                    aoFecharTrocaExterna?.();
                }}
            />

            <View style={styles.secaoHeader}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.secaoTitulo}>Meus Condomínios</Text>
                    <Text style={styles.secaoSubtitulo}>
                        {permitirCriar
                            ? "Alterne ou cadastre condomínios vinculados"
                            : "Alterne entre os condomínios vinculados"}
                    </Text>
                </View>

                {permitirCriar && aoAbrirCriar ? (
                    <TouchableOpacity
                        style={styles.botaoNovoCondo}
                        onPress={aoAbrirCriar}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="add" size={16} color={cores.branco} />
                        <Text style={styles.botaoNovoCondoTexto}>Novo</Text>
                    </TouchableOpacity>
                ) : null}
            </View>

            {carregando ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={cores.primaria} />
                    <Text style={styles.loadingTexto}>Carregando condomínios...</Text>
                </View>
            ) : condominios.length === 0 ? (
                <View style={styles.cardVazio}>
                    <Ionicons
                        name="business-outline"
                        size={42}
                        color={ehEscuro ? cores.bordaForte : cores.borda}
                    />
                    <Text style={styles.cardVazioTitulo}>Nenhum condomínio encontrado</Text>
                    <Text style={styles.cardVazioSub}>
                        {permitirCriar
                            ? 'Toque no botão "+ Novo" acima para cadastrar seu primeiro condomínio.'
                            : "Nenhum condomínio vinculado ao seu usuário no momento."}
                    </Text>
                </View>
            ) : (
                condominios.map((c) => {
                    const isAtivo = c.id === usuario?.condominioId;
                    const isTrocando = trocandoId === c.id;

                    return (
                        <View
                            key={c.id}
                            style={[
                                styles.cardCondominio,
                                isAtivo && styles.cardCondominioAtivo,
                            ]}
                        >
                            <View style={styles.cardCondominioTopo}>
                                <View
                                    style={[
                                        styles.iconePredio,
                                        isAtivo && { backgroundColor: cores.primariaFundo },
                                    ]}
                                >
                                    <Ionicons
                                        name="business"
                                        size={20}
                                        color={isAtivo ? cores.primaria : cores.textoSuave}
                                    />
                                </View>

                                <View style={{ flex: 1 }}>
                                    <Text style={styles.condoNome} numberOfLines={1}>
                                        {c.nome}
                                    </Text>
                                    <Text style={styles.condoEndereco} numberOfLines={2}>
                                        {c.endereco}
                                    </Text>
                                </View>

                                {isAtivo ? (
                                    <View style={styles.badgeAtivo}>
                                        <Ionicons
                                            name="checkmark-circle"
                                            size={14}
                                            color={cores.sucesso}
                                        />
                                        <Text style={styles.badgeAtivoTexto}>Ativo</Text>
                                    </View>
                                ) : null}
                            </View>

                            <View style={styles.divisor} />

                            <View style={styles.acoesLinha}>
                                {isAtivo ? (
                                    <View style={styles.infoAtivo}>
                                        <Ionicons
                                            name="radio-button-on"
                                            size={14}
                                            color={cores.primaria}
                                        />
                                        <Text style={styles.infoAtivoTexto}>
                                            Condomínio atualmente selecionado
                                        </Text>
                                    </View>
                                ) : (
                                    <TouchableOpacity
                                        style={styles.botaoAlternar}
                                        onPress={() => confirmarTroca(c)}
                                        disabled={isTrocando}
                                        activeOpacity={0.7}
                                    >
                                        {isTrocando ? (
                                            <ActivityIndicator size="small" color={cores.primaria} />
                                        ) : (
                                            <>
                                                <Ionicons
                                                    name="swap-horizontal"
                                                    size={16}
                                                    color={cores.primaria}
                                                />
                                                <Text style={styles.botaoAlternarTexto}>
                                                    Tornar Ativo
                                                </Text>
                                            </>
                                        )}
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    );
                })
            )}
        </>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) => StyleSheet.create({
    secaoHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14,
        gap: 10,
    },

    secaoTitulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 17,
        color: cores.texto,
    },

    secaoSubtitulo: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: cores.textoSuave,
        marginTop: 2,
    },

    botaoNovoCondo: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: cores.primaria,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
        gap: 4,
    },

    botaoNovoCondoTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
        color: cores.branco,
    },

    loadingContainer: {
        paddingVertical: 40,
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
    },

    loadingTexto: {
        fontFamily: "Inter_400Regular",
        fontSize: 13,
        color: cores.textoSuave,
    },

    cardVazio: {
        backgroundColor: cores.superficie,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 16,
        padding: 28,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },

    cardVazioTitulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 15,
        color: cores.texto,
        marginTop: 4,
    },

    cardVazioSub: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: cores.textoSuave,
        textAlign: "center",
        lineHeight: 18,
    },

    cardCondominio: {
        backgroundColor: cores.superficie,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        elevation: 1,
    },

    cardCondominioAtivo: {
        borderColor: cores.primaria,
        borderWidth: 1.5,
    },

    cardCondominioTopo: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
    },

    iconePredio: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: ehEscuro ? cores.superficieSutil : "#F2F2F2",
        justifyContent: "center",
        alignItems: "center",
    },

    condoNome: {
        fontFamily: "Inter_700Bold",
        fontSize: 15,
        color: cores.texto,
    },

    condoEndereco: {
        fontFamily: "Inter_400Regular",
        fontSize: 12.5,
        color: cores.textoSecundario,
        marginTop: 3,
        lineHeight: 17,
    },

    badgeAtivo: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: cores.sucessoFundo,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },

    badgeAtivoTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 11,
        color: cores.sucesso,
    },

    divisor: {
        height: 1,
        backgroundColor: ehEscuro ? cores.bordaSutil : "#F0F0F0",
        marginVertical: 12,
    },

    acoesLinha: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    infoAtivo: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },

    infoAtivoTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: cores.primaria,
    },

    botaoAlternar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: cores.primariaFundo,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 8,
        gap: 6,
    },

    botaoAlternarTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 12,
        color: cores.primaria,
    },
});
