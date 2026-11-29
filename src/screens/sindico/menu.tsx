import React, { useState } from "react";
import {
    Alert,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../auth/AuthContext";
import { Condominio } from "@/services/condominioService";
import { ModalCondominio } from "@/components/modals/ModalCondominio";
import { ContextoAtual } from "@/components/ContextoAtual";
import { ListaCondominiosMenu } from "@/components/ListaCondominiosMenu";
import { SeletorTemaMenu } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export function MenuSindico() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario, logout } = useAuth();
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);

    const [condominioTroca, setCondominioTroca] = useState<string | null>(null);
    const [atualizacoes, setAtualizacoes] = useState<number>(0);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [modalVisivel, setModalVisivel] = useState<boolean>(false);

    function recarregarLista() {
        setRefreshing(true);
        setAtualizacoes((n) => n + 1);
        setTimeout(() => setRefreshing(false), 300);
    }

    async function handleSalvo(condoSalvo: Condominio) {
        setAtualizacoes((n) => n + 1);

        if (Platform.OS === "web") {
            const alternar = window.confirm(
                `Condomínio cadastrado com sucesso!\n\nDeseja alternar para "${condoSalvo.nome}" agora?`,
            );

            if (alternar) {
                setCondominioTroca(condoSalvo.id);
            }
        } else {
            Alert.alert(
                "Condomínio Cadastrado",
                `Deseja alternar para o condomínio "${condoSalvo.nome}" agora?`,
                [
                    {
                        text: "Mais tarde",
                        style: "cancel",
                    },
                    {
                        text: "Sim, alternar",
                        onPress: () => setCondominioTroca(condoSalvo.id),
                    },
                ],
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
                void executarLogout();
            }
        } else {
            Alert.alert("Sair da Conta", "Deseja realmente encerrar sua sessão?", [
                {
                    text: "Cancelar",
                    style: "cancel",
                },
                {
                    text: "Sair",
                    style: "destructive",
                    onPress: executarLogout,
                },
            ]);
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
                        onRefresh={recarregarLista}
                        colors={[cores.primaria]}
                        tintColor={cores.primaria}
                    />
                }
            >
                {/* Header do Perfil do Usuário */}
                <View style={styles.headerUsuario}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarTexto}>
                            {usuario?.nome?.charAt(0)?.toUpperCase() || "U"}
                        </Text>
                    </View>

                    <View style={{ flex: 1 }}>
                        <Text style={styles.usuarioNome}>{usuario?.nome || "Usuário"}</Text>

                        <Text style={styles.usuarioEmail}>
                            {usuario?.email || "Email não informado"}
                        </Text>

                        <View style={styles.badgePapel}>
                            <Text style={styles.badgePapelTexto}>
                                {usuario?.papel === "sindico"
                                    ? "Síndico Responsável"
                                    : "Gestor / Administrador"}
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
                            right: 10,
                        }}
                    >
                        <Ionicons name="log-out-outline" size={22} color={cores.erro} />
                    </TouchableOpacity>
                </View>

                <ContextoAtual exibirTrocaCondominio={false} />

                <SeletorTemaMenu />

                {/* Seção: Meus Condomínios */}
                <ListaCondominiosMenu
                    permitirCriar
                    aoAbrirCriar={() => setModalVisivel(true)}
                    gatilhoAtualizacao={atualizacoes}
                    condominioTrocaExterno={condominioTroca}
                    aoFecharTrocaExterna={() => setCondominioTroca(null)}
                />

                {/* Seção: Relatórios e Gestão */}
                <View style={[styles.secaoHeader, { marginTop: 24 }]}>
                    <View>
                        <Text style={styles.secaoTitulo}>Relatórios & Gestão</Text>
                        <Text style={styles.secaoSubtitulo}>
                            Demonstrativos e relatórios contábeis
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.cardAtalhoRelatorio}
                    activeOpacity={0.8}
                    onPress={() => router.push("/sindico/relatorios")}
                >
                    <View style={styles.cardAtalhoEsquerda}>
                        <View style={styles.cardAtalhoIcone}>
                            <Ionicons name="bar-chart-outline" size={22} color={cores.primaria} />
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text style={styles.cardAtalhoTitulo}>Relatórios Financeiros</Text>

                            <Text style={styles.cardAtalhoDesc}>
                                Balancete detalhado, fluxo diário por data completa e inadimplência
                            </Text>
                        </View>
                    </View>

                    <Ionicons name="chevron-forward" size={18} color={cores.primaria} />
                </TouchableOpacity>

                {/* Informações do Rodapé */}
                <View style={styles.rodapeInfo}>
                    <Text style={styles.rodapeVersao}>CondoSmart • Versão 1.0.0</Text>
                    <Text style={styles.rodapeSub}>
                        Sistema de Gestão Condominial Inteligente
                    </Text>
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

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
        },

        conteudo: {
            paddingHorizontal: 16,
            paddingBottom: 48,
        },

        headerUsuario: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 16,
            elevation: 1,
            gap: 12,
        },

        avatar: {
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: cores.primaria,
            justifyContent: "center",
            alignItems: "center",
        },

        avatarTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 20,
            color: cores.branco,
        },

        usuarioNome: {
            fontFamily: "Inter_700Bold",
            fontSize: 16,
            color: cores.texto,
        },

        usuarioEmail: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },

        badgePapel: {
            alignSelf: "flex-start",
            backgroundColor: cores.primariaFundo,
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 6,
            marginTop: 6,
        },

        badgePapelTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
            color: cores.primaria,
        },

        botaoSair: {
            width: 38,
            height: 38,
            borderRadius: 10,
            backgroundColor: cores.erroFundoSuave,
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
            color: cores.texto,
        },

        secaoSubtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },

        cardAtalhoRelatorio: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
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
            backgroundColor: cores.primariaFundo,
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 1,
            borderColor: cores.primariaBorda,
        },

        cardAtalhoTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 14,
            color: cores.texto,
        },

        cardAtalhoDesc: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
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
            color: cores.textoSuave,
        },

        rodapeSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: ehEscuro ? cores.textoTerciario : "#BCB9B0",
            marginTop: 2,
        },
    });
