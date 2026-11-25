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
import { nomePapel } from "@/utils/contextoAtivo";

export default function MoradorMenuScreen({
    onVoltar,
    children,
}: { onVoltar?: () => void; children?: React.ReactNode } = {}) {
    const insets = useSafeAreaInsets();
    const router = useRouter();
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
                    backgroundColor: "#F7F9FC",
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
                        colors={["#227dc3"]}
                        tintColor="#227dc3"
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
                        <Text style={{ color: "#227dc3" }}>Voltar</Text>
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
                        <Ionicons name="log-out-outline" size={22} color="#B44D4D" />
                    </TouchableOpacity>
                </View>

                <ContextoAtual exibirTrocaCondominio={false} />
                <ListaCondominiosMenu gatilhoAtualizacao={atualizacoes} />
                {children}

                <TouchableOpacity
                    style={[styles.botaoLogout, styles.sombra, { marginTop: 24 }]}
                    onPress={handleLogout}
                    activeOpacity={0.8}
                >
                    <Ionicons name="log-out" size={20} color="#DC2626" />

                    <Text style={styles.botaoLogoutTexto}>Sair da Conta</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    masterContainer: {
        flex: 1,
        backgroundColor: "#F7F9FC",
        width: "100%",
    },

    container: { flex: 1 },

    conteudo: {
        padding: 16,
        paddingBottom: 40,
    },

    sombra: {
        shadowColor: "#000",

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
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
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
        color: "#FFFFFF",
        fontSize: 20,
        fontWeight: "bold",
    },

    usuarioNome: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#2B2B29",
    },

    usuarioEmail: {
        fontSize: 12,
        color: "#8D8B84",
        marginTop: 1,
    },

    badgePapel: {
        alignSelf: "flex-start",
        backgroundColor: "#EBF3FA",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        marginTop: 6,
    },

    badgePapelTexto: {
        fontSize: 11,
        fontWeight: "600",
        color: "#227dc3",
    },

    botaoSairTopo: {
        padding: 6,
    },

    botaoLogout: {
        backgroundColor: "#FEE2E2",
        borderRadius: 16,
        padding: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderWidth: 1,
        borderColor: "#FCA5A5",
    },

    botaoLogoutTexto: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#DC2626",
    },
});
