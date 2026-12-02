import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Alert,
    Platform,
    RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "@/screens/auth/AuthContext";
import { ContextoAtual } from "@/components/ContextoAtual";
import { ListaCondominiosMenu } from "@/components/ListaCondominiosMenu";
import { SeletorTemaMenu } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { nomePapel } from "@/utils/contextoAtivo";

export default function MoradorMenuScreen({
    onVoltar,
    children,
}: { onVoltar?: () => void; children?: React.ReactNode } = {}) {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const { usuario, logout } = useAuth();
    const [atualizacoes, setAtualizacoes] = useState(0);
    const [refreshing, setRefreshing] = useState(false);

    function recarregarLista() {
        setRefreshing(true);
        setAtualizacoes((n) => n + 1);
        setTimeout(() => setRefreshing(false), 300);
    }

    if (!usuario) {
        return (
            <View
                style={{
                    flex: 1,
                    backgroundColor: cores.fundo,
                    justifyContent: "center",
                }}
            />
        );
    }

    const nomeSeguro = usuario.nome || "Morador";
    const inicialNome = nomeSeguro.charAt(0).toUpperCase();

    async function executarLogout() {
        await logout();
        router.replace("/auth/login");
    }

    function handleLogout() {
        if (Platform.OS === "web") {
            const confirmar = window.confirm("Deseja realmente encerrar a sessão?");

            if (confirmar) {
                executarLogout();
            }
        } else {
            Alert.alert("Sair da Conta", "Deseja realmente encerrar a sessão?", [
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
        <View style={styles.masterContainer}>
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
                {onVoltar && (
                    <TouchableOpacity
                        accessibilityRole="button"
                        style={{
                            minHeight: 44,
                            justifyContent: "center",
                            marginBottom: 12,
                        }}
                        onPress={onVoltar}
                    >
                        <Text style={{ color: cores.primaria }}>Voltar</Text>
                    </TouchableOpacity>
                )}

                <View style={[styles.headerUsuario, styles.sombra]}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarTexto}>{inicialNome}</Text>
                    </View>

                    <View style={{ flex: 1 }}>
                        <Text style={styles.usuarioNome}>{nomeSeguro}</Text>

                        <Text style={styles.usuarioEmail}>
                            {usuario.email || "Email não informado"}
                        </Text>

                        <View style={styles.badgePapel}>
                            <Text style={styles.badgePapelTexto}>
                                {nomePapel(usuario.papel ?? "")}
                            </Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.botaoSairTopo}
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
                <ListaCondominiosMenu gatilhoAtualizacao={atualizacoes} />
                {children}

                <TouchableOpacity
                    style={[styles.botaoLogout, styles.sombra, { marginTop: 24 }]}
                    onPress={handleLogout}
                    activeOpacity={0.8}
                >
                    <Ionicons
                        name="log-out"
                        size={20}
                        color={ehEscuro ? cores.erro : "#DC2626"}
                    />

                    <Text style={styles.botaoLogoutTexto}>Sair da Conta</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        masterContainer: {
            flex: 1,
            backgroundColor: cores.fundo,
            width: "100%",
        },

        container: { flex: 1 },

        conteudo: {
            padding: 16,
            paddingBottom: 40,
        },

        sombra: {
            shadowColor: cores.sombra,

            shadowOffset: {
                width: 0,
                height: 2,
            },
            shadowOpacity: 0.05,
            shadowRadius: 3.5,
            ...Platform.select({
                android: { elevation: 2 },
            }),
        },

        headerUsuario: {
            backgroundColor: cores.superficie,
            borderRadius: 16,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.borda : "#E2E8F0",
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
            color: cores.branco,
            fontSize: 20,
            fontFamily: "Inter_700Bold",
        },

        usuarioNome: {
            fontSize: 16,
            fontFamily: "Inter_700Bold",
            color: cores.texto,
        },

        usuarioEmail: {
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 1,
        },

        badgePapel: {
            alignSelf: "flex-start",
            backgroundColor: cores.primariaFundo,
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 6,
            marginTop: 6,
        },

        badgePapelTexto: {
            fontSize: 11,
            fontFamily: "Inter_600SemiBold",
            color: cores.primaria,
        },

        botaoSairTopo: {
            padding: 6,
        },

        botaoLogout: {
            backgroundColor: ehEscuro ? cores.erroFundo : "#FEE2E2",
            borderRadius: 16,
            padding: 14,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.erroBorda : "#FCA5A5",
        },

        botaoLogoutTexto: {
            fontSize: 15,
            fontFamily: "Inter_700Bold",
            color: ehEscuro ? cores.erro : "#DC2626",
        },
    });
