import { TrocaCondominio } from '@/components/TrocaCondominio';
import { ContextoAtual } from '@/components/ContextoAtual';
import React, { useState, useEffect, useCallback } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    Alert,
    Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../auth/AuthContext";
import { Condominio, listarCondominios } from "@/services/condominioService";
import { ModalCondominio } from "@/components/ModalCondominio";

export function MenuSindico() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario, logout } = useAuth();

    async function abrirEscolhaAcesso(condominioId: string) {
        setCondominioTroca(condominioId);
    }

    const [condominioTroca, setCondominioTroca] = useState<string | null>(null);
    const [condominios, setCondominios] = useState<Condominio[]>([]);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [trocandoId, setTrocandoId] = useState<string | null>(null);
    const [modalVisivel, setModalVisivel] = useState<boolean>(false);

    const carregarLista = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setCarregando(true);
        }

        try {
            const lista = await listarCondominios();

            setCondominios(lista);
        } catch (error: any) {
            console.error("Erro ao carregar lista de condomínios:", error);

            if (Platform.OS === "web") {
                window.alert("Não foi possível carregar os condomínios.");
            } else {
                Alert.alert("Erro", "Não foi possível carregar os condomínios.");
            }
        } finally {
            setCarregando(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        carregarLista();
    }, [carregarLista]);

    function handleAbrirCriar() {
        setModalVisivel(true);
    }

    async function handleSalvo(condoSalvo: Condominio) {
        await carregarLista(true);

        if (Platform.OS === "web") {
            const alternar = window.confirm(`Condomínio cadastrado com sucesso!\n\nDeseja alternar para "${condoSalvo.nome}" agora?`);

            if (alternar) {
                try {
                    setTrocandoId(condoSalvo.id);
                    await abrirEscolhaAcesso(condoSalvo.id);
                } finally {
                    setTrocandoId(null);
                }
            }
        } else {
            Alert.alert(
                "Condomínio Cadastrado",
                `Deseja alternar para o condomínio "${condoSalvo.nome}" agora?`,
                [
                    {
                        text: "Mais tarde",
                        style: "cancel"
                    },
                    {
                        text: "Sim, alternar",
                        onPress: async () => {
                            try {
                                setTrocandoId(condoSalvo.id);
                                await abrirEscolhaAcesso(condoSalvo.id);
                            } finally {
                                setTrocandoId(null);
                            }
                        }
                    }
                ]
            );
        }
    }

    async function handleTrocarAtivo(condo: Condominio) {
        if (condo.id === usuario?.condominioId || trocandoId) return;

        if (Platform.OS === "web") {
            const confirmar = window.confirm(`Deseja alternar a visualização para "${condo.nome}"?`);

            if (confirmar) {
                try {
                    setTrocandoId(condo.id);
                    await abrirEscolhaAcesso(condo.id);
                } catch (error) {
                    window.alert("Não foi possível alternar o condomínio.");
                } finally {
                    setTrocandoId(null);
                }
            }
        } else {
            Alert.alert(
                "Trocar Condomínio Ativo",
                `Deseja alternar a visualização para "${condo.nome}"?`,
                [
                    {
                        text: "Cancelar",
                        style: "cancel"
                    },
                    {
                        text: "Confirmar",
                        onPress: async () => {
                            try {
                                setTrocandoId(condo.id);
                                await abrirEscolhaAcesso(condo.id);
                            } catch (error) {
                                Alert.alert("Erro", "Não foi possível alternar o condomínio.");
                            } finally {
                                setTrocandoId(null);
                            }
                        }
                    }
                ]
            );
        }
    }

    async function executarLogout() {
        await logout();
        router.replace("/auth/login");
    }

    function handleLogout() {
        if (Platform.OS === "web") {
            const confirmar = window.confirm("Deseja realmente encerrar sua sessão?");

            if (confirmar) {
                executarLogout();
            }
        } else {
            Alert.alert(
                "Sair da Conta",
                "Deseja realmente encerrar sua sessão?",
                [
                    {
                        text: "Cancelar",
                        style: "cancel"
                    },
                    {
                        text: "Sair",
                        style: "destructive",
                        onPress: executarLogout
                    }
                ]
            );
        }
    }

    return (
        <>
            <ScrollView
                style={styles.container}
                contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + 16 }]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => carregarLista(true)}
                        colors={["#227dc3"]}
                        tintColor="#227dc3"
                    />
                }
            >

                <TrocaCondominio
                    exibirBotao={false}
                    condominioIdInicial={condominioTroca}
                    aoFechar={() => setCondominioTroca(null)}
                />

                {/* Header do Perfil do Usuário */}

                <View style={styles.headerUsuario}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarTexto}>
                            {usuario?.nome?.charAt(0)?.toUpperCase() || "U"}
                        </Text>
                    </View>

                    <View style={{ flex: 1 }}>
                        <Text style={styles.usuarioNome}>{usuario?.nome || "Usuário"}</Text>

                        <Text style={styles.usuarioEmail}>{usuario?.email || "Email não informado"}</Text>

                        <View style={styles.badgePapel}>
                            <Text style={styles.badgePapelTexto}>
                                {usuario?.papel === "sindico" ? "Síndico Responsável" : "Gestor / Administrador"}
                            </Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.botaoSair}
                        onPress={handleLogout}
                        hitSlop={{
                            top: 10,
                            bottom: 10,
                            left: 10,
                            right: 10
                        }}
                    >
                        <Ionicons
                            name="log-out-outline"
                            size={22}
                            color="#B44D4D"
                        />
                    </TouchableOpacity>
                </View>

                <ContextoAtual exibirTrocaCondominio={false} />

                {/* Seção: Meus Condomínios */}

                <View style={styles.secaoHeader}>
                    <View>
                        <Text style={styles.secaoTitulo}>Meus Condomínios</Text>

                        <Text style={styles.secaoSubtitulo}>Alterne ou cadastre condomínios vinculados</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.botaoNovoCondo}
                        onPress={handleAbrirCriar}
                        activeOpacity={0.8}
                    >
                        <Ionicons
                            name="add"
                            size={16}
                            color="#FFFFFF"
                        />

                        <Text style={styles.botaoNovoCondoTexto}>Novo</Text>
                    </TouchableOpacity>
                </View>

                {carregando && !refreshing ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator
                            size="large"
                            color="#227dc3"
                        />

                        <Text style={styles.loadingTexto}>Carregando condomínios...</Text>
                    </View>
                ) : condominios.length === 0 ? (
                    <View style={styles.cardVazio}>
                        <Ionicons
                            name="business-outline"
                            size={42}
                            color="#CADCEC"
                        />

                        <Text style={styles.cardVazioTitulo}>Nenhum condomínio encontrado</Text>

                        <Text style={styles.cardVazioSub}>
                            Toque no botão "+ Novo" acima para cadastrar seu primeiro condomínio.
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
                                    isAtivo && styles.cardCondominioAtivo
                                ]}
                            >
                                <View style={styles.cardCondominioTopo}>
                                    <View
                                        style={[
                                            styles.iconePredio,
                                            isAtivo && { backgroundColor: "#EBF3FA" }
                                        ]}
                                    >
                                        <Ionicons
                                            name="business"
                                            size={20}
                                            color={isAtivo ? "#227dc3" : "#8D8B84"}
                                        />
                                    </View>

                                    <View style={{ flex: 1 }}>
                                        <Text
                                            style={styles.condoNome}
                                            numberOfLines={1}
                                        >
                                            {c.nome}
                                        </Text>

                                        <Text
                                            style={styles.condoEndereco}
                                            numberOfLines={2}
                                        >
                                            {c.endereco}
                                        </Text>

                                        {c.cnpj ? (
                                            <Text style={styles.condoCnpj}>CNPJ: {c.cnpj}</Text>
                                        ) : null}
                                    </View>

                                    {/* Badge Ativo */}

                                    {isAtivo ? (
                                        <View style={styles.badgeAtivo}>
                                            <Ionicons
                                                name="checkmark-circle"
                                                size={14}
                                                color="#2E7D32"
                                            />

                                            <Text style={styles.badgeAtivoTexto}>Ativo</Text>
                                        </View>
                                    ) : null}
                                </View>

                                {/* Ações do Condomínio */}

                                <View style={styles.divisor} />

                                <View style={styles.acoesLinha}>
                                    {isAtivo ? (
                                        <View style={styles.infoAtivo}>
                                            <Ionicons
                                                name="radio-button-on"
                                                size={14}
                                                color="#227dc3"
                                            />

                                            <Text style={styles.infoAtivoTexto}>Condomínio atualmente selecionado</Text>
                                        </View>
                                    ) : (
                                        <TouchableOpacity
                                            style={styles.botaoAlternar}
                                            onPress={() => handleTrocarAtivo(c)}
                                            disabled={isTrocando}
                                            activeOpacity={0.7}
                                        >
                                            {isTrocando ? (
                                                <ActivityIndicator
                                                    size="small"
                                                    color="#227dc3"
                                                />
                                            ) : (
                                                <>
                                                    <Ionicons
                                                        name="swap-horizontal"
                                                        size={16}
                                                        color="#227dc3"
                                                    />
                                                    <Text style={styles.botaoAlternarTexto}>Tornar Ativo</Text>
                                                </>
                                            )}
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        );
                    })
                )}

                {/* Seção: Relatórios e Gestão */}

                <View style={[styles.secaoHeader, { marginTop: 24 }]}>
                    <View>
                        <Text style={styles.secaoTitulo}>Relatórios & Gestão</Text>

                        <Text style={styles.secaoSubtitulo}>Demonstrativos e relatórios contábeis</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.cardAtalhoRelatorio}
                    activeOpacity={0.8}
                    onPress={() => router.push("/sindico/relatorios")}
                >
                    <View style={styles.cardAtalhoEsquerda}>
                        <View style={styles.cardAtalhoIcone}>
                            <Ionicons
                                name="bar-chart-outline"
                                size={22}
                                color="#227dc3"
                            />
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text style={styles.cardAtalhoTitulo}>Relatórios Financeiros</Text>

                            <Text style={styles.cardAtalhoDesc}>
                                Balancete detalhado, fluxo diário por data completa e inadimplência
                            </Text>
                        </View>
                    </View>

                    <Ionicons
                        name="chevron-forward"
                        size={18}
                        color="#227dc3"
                    />
                </TouchableOpacity>

                {/* Informações do Rodapé */}

                <View style={styles.rodapeInfo}>
                    <Text style={styles.rodapeVersao}>CondoSmart • Versão 1.0.0</Text>

                    <Text style={styles.rodapeSub}>Sistema de Gestão Condominial Inteligente</Text>
                </View>
            </ScrollView>

            {/* Modal de Cadastro de Condomínio */}
            {usuario?.usuarioId && (
                <ModalCondominio
                    visivel={modalVisivel}
                    onFechar={() => setModalVisivel(false)}
                    onSalvo={handleSalvo}
                    usuarioId={usuario.usuarioId}
                />
            )}
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F9FC",
    },

    conteudo: {
        paddingHorizontal: 16,
        paddingBottom: 48,
    },

    headerUsuario: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 18,
        padding: 16,
        marginBottom: 20,
        elevation: 1,
        gap: 12,
    },

    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: "#227dc3",
        justifyContent: "center",
        alignItems: "center",
    },

    avatarTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 20,
        color: "#FFFFFF",
    },

    usuarioNome: {
        fontFamily: "Inter_700Bold",
        fontSize: 16,
        color: "#2B2B29",
    },

    usuarioEmail: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#8D8B84",
        marginTop: 2,
    },

    badgePapel: {
        alignSelf: "flex-start",
        backgroundColor: "#EBF3FA",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        marginTop: 6,
    },

    badgePapelTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 11,
        color: "#227dc3"
    },

    botaoSair: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#FDF2F2",
        justifyContent: "center",
        alignItems: "center",
        ...(Platform.OS === "web" ? { cursor: "pointer" as any } : {}),
    },

    secaoHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14,
    },

    secaoTitulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 17,
        color: "#2B2B29",
    },

    secaoSubtitulo: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#8D8B84",
        marginTop: 2,
    },

    botaoNovoCondo: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#227dc3",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
        gap: 4,
    },

    botaoNovoCondoTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
        color: "#FFFFFF"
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
        color: "#8D8B84",
    },

    cardVazio: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 16,
        padding: 28,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },

    cardVazioTitulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 15,
        color: "#2B2B29",
        marginTop: 4,
    },

    cardVazioSub: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#8D8B84",
        textAlign: "center",
        lineHeight: 18,
    },

    cardCondominio: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        elevation: 1,
    },

    cardCondominioAtivo: {
        borderColor: "#227dc3",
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
        backgroundColor: "#F2F2F2",
        justifyContent: "center",
        alignItems: "center",
    },

    condoNome: {
        fontFamily: "Inter_700Bold",
        fontSize: 15,
        color: "#2B2B29",
    },

    condoEndereco: {
        fontFamily: "Inter_400Regular",
        fontSize: 12.5,
        color: "#5C5A55",
        marginTop: 3,
        lineHeight: 17,
    },

    condoCnpj: {
        fontFamily: "Inter_400Regular",
        fontSize: 11,
        color: "#8D8B84",
        marginTop: 4,
    },

    badgeAtivo: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#E8F5E9",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },

    badgeAtivoTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 11,
        color: "#2E7D32"
    },

    divisor: {
        height: 1,
        backgroundColor: "#F0F0F0",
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
        color: "#227dc3"
    },

    botaoAlternar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EBF3FA",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 8,
        gap: 6,
    },

    botaoAlternarTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 12,
        color: "#227dc3"
    },

    cardAtalhoRelatorio: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 14,
        padding: 16,
        marginBottom: 16,
        elevation: 1,
        ...(Platform.OS === "web" ? { cursor: "pointer" as any } : {}),
    },

    cardAtalhoEsquerda: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        flex: 1,
        marginRight: 8,
    },

    cardAtalhoIcone: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: "#EBF3FA",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#CADCEC",
    },

    cardAtalhoTitulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 14,
        color: "#2B2B29",
    },

    cardAtalhoDesc: {
        fontFamily: "Inter_400Regular",
        fontSize: 11,
        color: "#8D8B84",
        marginTop: 2,
    },

    rodapeInfo: {
        alignItems: "center",
        justifyContent: "center",
        marginTop: 20,
        marginBottom: 10,
    },

    rodapeVersao: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: "#8D8B84",
    },

    rodapeSub: {
        fontFamily: "Inter_400Regular",
        fontSize: 11,
        color: "#BCB9B0",
        marginTop: 2,
    },
});
