import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "@/screens/auth/AuthContext";
import { ModalNovaReserva } from "@/components/ModalNovaReserva";
import { EspacoComumItem, listarEspacos } from "@/services/reservaService";

const ESPACOS_VAZIOS: EspacoComumItem[] = [];

export default function InicioMorador() {
    const insets = useSafeAreaInsets();
    const { usuario } = useAuth();
    const router = useRouter();
    const primeiroNome = usuario?.nome?.split(" ")[0] || "Morador";

    const [modalReservaVisivel, setModalReservaVisivel] = useState(false);
    const [espacos, setEspacos] = useState<EspacoComumItem[]>([]);

    useEffect(() => {
        async function carregarEspacos() {
            if (!usuario?.condominioId) return;

            try {
                const dados = await listarEspacos(usuario.condominioId);

                setEspacos(dados || []);
            } catch (error) {
                console.log("Erro ao carregar espaços comuns:", error);
            }
        }

        carregarEspacos();
    }, [usuario?.condominioId]);

    function handleReservaSucesso() {
        setModalReservaVisivel(false);
        console.log("Reserva realizada com sucesso!");
    }

    const unidadeIdMorador = usuario?.unidadeId;

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + 12 }]}
        >
            <View style={styles.header}>
                <Text style={styles.preTitulo}>BEM-VINDO AO CONDOSMART</Text>

                <Text style={styles.titulo}>Olá, {primeiroNome} 👋</Text>

                <Text style={styles.subtitulo}>
                    Acompanhe os avisos e a movimentação do seu condomínio
                </Text>
            </View>

            <TouchableOpacity
                style={[styles.cardAlert, styles.sombra]}
                onPress={() => router.push("/morador/encomendas")}
                activeOpacity={0.8}
            >
                <View style={styles.cardAlertIcone}>
                    <Ionicons
                        name="cube"
                        size={22}
                        color="#d39f3e"
                    />
                </View>

                <View style={{ flex: 1 }}>
                    <Text style={styles.cardAlertTitulo}>Encomendas na Portaria</Text>

                    <Text style={styles.cardAlertSub}>
                        Verifique os pacotes aguardando retirada
                    </Text>
                </View>

                <Ionicons
                    name="chevron-forward"
                    size={18}
                    color="#8D8B84"
                />
            </TouchableOpacity>

            <Text style={styles.secaoTitulo}>Ações Rápidas</Text>

            <View style={styles.gridAtalhos}>
                <TouchableOpacity
                    style={[styles.cardAtalho, styles.sombra]}
                    onPress={() => setModalReservaVisivel(true)}
                    activeOpacity={0.7}
                >
                    <View style={[styles.iconeAtalhoBox, { backgroundColor: "#EBF3FA" }]}>
                        <Ionicons
                            name="calendar-outline"
                            size={22}
                            color="#227dc3"
                        />
                    </View>

                    <Text style={styles.cardAtalhoTexto}>Reservar Espaço</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.cardAtalho, styles.sombra]}
                    onPress={() => router.push("/morador/comunicacao")}
                    activeOpacity={0.7}
                >
                    <View style={[styles.iconeAtalhoBox, { backgroundColor: "#EFEFFD" }]}>
                        <Ionicons
                            name="megaphone-outline"
                            size={22}
                            color="#5C59E8"
                        />
                    </View>

                    <Text style={styles.cardAtalhoTexto}>Mural de Avisos</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.cardAtalho, styles.sombra]}
                    onPress={() => router.push("/morador/encomendas")}
                    activeOpacity={0.7}
                >
                    <View style={[styles.iconeAtalhoBox, { backgroundColor: "#FFF7E6" }]}>
                        <Ionicons
                            name="cube-outline"
                            size={22}
                            color="#D39F3E"
                        />
                    </View>

                    <Text style={styles.cardAtalhoTexto}>Minhas Encomendas</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.cardAtalho, styles.sombra]}
                    onPress={() => router.push("/morador/menu")}
                    activeOpacity={0.7}
                >
                    <View style={[styles.iconeAtalhoBox, { backgroundColor: "#E6F9F0" }]}>
                        <Ionicons
                            name="person-outline"
                            size={22}
                            color="#10B981"
                        />
                    </View>

                    <Text style={styles.cardAtalhoTexto}>Meu Perfil</Text>
                </TouchableOpacity>
            </View>

            <View style={[styles.cardMural, styles.sombra]}>
                <View style={styles.cardMuralHeader}>
                    <Ionicons
                        name="notifications-outline"
                        size={20}
                        color="#1769A9"
                    />

                    <Text style={styles.cardMuralTitulo}>Último Comunicado</Text>
                </View>

                <Text style={styles.avisoTitulo}>Manutenção Preventiva</Text>

                <Text style={styles.avisoTexto}>
                    Fique atento aos comunicados oficiais da administração e comunicados
                    de portaria através da aba Comunicação.
                </Text>
            </View>

            <ModalNovaReserva
                visivel={modalReservaVisivel}
                onFechar={() => setModalReservaVisivel(false)}
                onSucesso={handleReservaSucesso}
                espacos={espacos.length > 0 ? espacos : ESPACOS_VAZIOS}
                unidadeFixaId={unidadeIdMorador}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F9FC"
    },

    conteudo: {
        padding: 16,
        paddingBottom: 40
    },

    sombra: {
        elevation: 2,
        shadowColor: "#000",

        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.05,
        shadowRadius: 3.5,
    },

    header: { marginBottom: 20 },

    preTitulo: {
        fontSize: 12,
        color: "#1769A9",
        fontFamily: "Inter_700Bold",
        textTransform: "uppercase",
    },

    titulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 22,
        color: "#2B2B29",
    },

    subtitulo: {
        fontSize: 13,
        color: "#8D8B84",
        marginTop: 2
    },

    cardAlert: {
        backgroundColor: "#ffefd1",
        borderColor: "#f5d38c",
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 20,
    },

    cardAlertIcone: {
        backgroundColor: "#ffdb98",
        padding: 10,
        borderRadius: 12,
    },

    cardAlertTitulo: {
        fontSize: 14,
        fontFamily: "Inter_700Bold",
        color: "#2B2B29",
    },

    cardAlertSub: {
        fontSize: 12,
        color: "#8D8B84",
        marginTop: 2,
    },

    secaoTitulo: {
        fontSize: 15,
        fontFamily: "Inter_700Bold",
        color: "#2B2B29",
        marginBottom: 12,
    },

    gridAtalhos: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        marginBottom: 20,
    },

    cardAtalho: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 14,
        width: "48%",
        alignItems: "center",
        gap: 10,
        borderWidth: 1,
        borderColor: "#EBF3FA",
    },

    iconeAtalhoBox: {
        padding: 12,
        borderRadius: 12,
    },

    cardAtalhoTexto: {
        fontSize: 13,
        fontWeight: "600",
        color: "#2B2B29",
        textAlign: "center",
    },

    cardMural: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#cadcec",
    },

    cardMuralHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 10,
    },

    cardMuralTitulo: {
        fontSize: 14,
        fontFamily: "Inter_700Bold",
        color: "#1769A9",
    },

    avisoTitulo: {
        fontSize: 15,
        fontWeight: "600",
        color: "#2B2B29",
        marginBottom: 4,
    },

    avisoTexto: {
        fontSize: 13,
        color: "#8D8B84",
        lineHeight: 18,
    },
});
