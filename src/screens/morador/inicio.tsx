import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Platform,
    useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "@/screens/auth/AuthContext";
import { ModalNovaReserva } from "@/components/modals/ModalNovaReserva";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { EspacoComumItem, listarEspacos } from "@/services/reservaService";

const ESPACOS_VAZIOS: EspacoComumItem[] = [];

export default function InicioMorador() {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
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
                <View style={styles.headerTexto}>
                    <Text style={styles.preTitulo}>BEM-VINDO AO CONDOSMART</Text>

                    <Text style={styles.titulo}>Olá, {primeiroNome} 👋</Text>

                    <Text style={styles.subtitulo}>
                        Acompanhe os avisos e a movimentação do seu condomínio
                    </Text>
                </View>

                {!ehDesktop && <BotaoTema compacto />}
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
                        color={ehEscuro ? cores.aviso : "#d39f3e"}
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
                    color={cores.textoSuave}
                />
            </TouchableOpacity>

            <Text style={styles.secaoTitulo}>Ações Rápidas</Text>

            <View style={styles.gridAtalhos}>
                <View style={styles.linhaAtalhos}>
                    <TouchableOpacity
                        style={[styles.cardAtalho, styles.sombra]}
                        onPress={() => setModalReservaVisivel(true)}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.iconeAtalhoBox, { backgroundColor: cores.primariaFundo }]}>
                            <Ionicons
                                name="calendar-outline"
                                size={22}
                                color={cores.primaria}
                            />
                        </View>

                        <Text style={styles.cardAtalhoTexto}>Reservar Espaço</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.cardAtalho, styles.sombra]}
                        onPress={() => router.push("/morador/comunicacao")}
                        activeOpacity={0.7}
                    >
                        <View
                            style={[
                                styles.iconeAtalhoBox,
                                { backgroundColor: ehEscuro ? cores.roxoFundo : "#EFEFFD" },
                            ]}
                        >
                            <Ionicons
                                name="megaphone-outline"
                                size={22}
                                color={ehEscuro ? cores.roxo : "#5C59E8"}
                            />
                        </View>

                        <Text style={styles.cardAtalhoTexto}>Mural de Avisos</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.linhaAtalhos}>
                    <TouchableOpacity
                        style={[styles.cardAtalho, styles.sombra]}
                        onPress={() => router.push("/morador/encomendas")}
                        activeOpacity={0.7}
                    >
                        <View
                            style={[
                                styles.iconeAtalhoBox,
                                { backgroundColor: ehEscuro ? cores.avisoFundo : "#FFF7E6" },
                            ]}
                        >
                            <Ionicons
                                name="cube-outline"
                                size={22}
                                color={ehEscuro ? cores.aviso : "#D39F3E"}
                            />
                        </View>

                        <Text style={styles.cardAtalhoTexto}>Minhas Encomendas</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.cardAtalho, styles.sombra]}
                        onPress={() => router.push("/morador/menu")}
                        activeOpacity={0.7}
                    >
                        <View
                            style={[
                                styles.iconeAtalhoBox,
                                { backgroundColor: ehEscuro ? cores.sucessoFundo : "#E6F9F0" },
                            ]}
                        >
                            <Ionicons
                                name="person-outline"
                                size={22}
                                color={ehEscuro ? cores.sucesso : "#10B981"}
                            />
                        </View>

                        <Text style={styles.cardAtalhoTexto}>Meu Perfil</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={[styles.cardMural, styles.sombra]}>
                <View style={styles.cardMuralHeader}>
                    <Ionicons
                        name="notifications-outline"
                        size={20}
                        color={ehEscuro ? cores.primaria : cores.primariaEscura}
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

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
        },

        conteudo: {
            padding: 16,
            paddingBottom: 40,
        },

        sombra: {
            elevation: 2,
            shadowColor: cores.sombra,

            shadowOffset: {
                width: 0,
                height: 2,
            },
            shadowOpacity: 0.05,
            shadowRadius: 3.5,
        },

        header: {
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 20,
        },

        headerTexto: {
            flex: 1,
        },

        preTitulo: {
            fontSize: 12,
            color: ehEscuro ? cores.primaria : cores.primariaEscura,
            fontFamily: "Inter_700Bold",
            textTransform: "uppercase",
        },

        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 22,
            color: cores.texto,
        },

        subtitulo: {
            fontSize: 13,
            color: cores.textoSuave,
            marginTop: 2,
        },

        cardAlert: {
            backgroundColor: ehEscuro ? cores.avisoFundo : "#ffefd1",
            borderColor: ehEscuro ? cores.avisoBorda : "#f5d38c",
            borderWidth: 1,
            borderRadius: 16,
            padding: 14,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginBottom: 20,
        },

        cardAlertIcone: {
            backgroundColor: ehEscuro ? cores.avisoBorda : "#ffdb98",
            padding: 10,
            borderRadius: 12,
        },

        cardAlertTitulo: {
            fontSize: 14,
            fontFamily: "Inter_700Bold",
            color: cores.texto,
        },

        cardAlertSub: {
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },

        secaoTitulo: {
            fontSize: 15,
            fontFamily: "Inter_700Bold",
            color: cores.texto,
            marginBottom: 12,
        },

        gridAtalhos: {
            gap: 12,
            marginBottom: 20,
        },

        linhaAtalhos: {
            flexDirection: "row",
            gap: 12,
        },

        cardAtalho: {
            flex: 1,
            backgroundColor: cores.superficie,
            borderRadius: 16,
            padding: 14,
            alignItems: "center",
            gap: 10,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.borda : cores.superficieDestaque,
        },

        iconeAtalhoBox: {
            padding: 12,
            borderRadius: 12,
        },

        cardAtalhoTexto: {
            fontSize: 13,
            fontWeight: "600",
            color: cores.texto,
            textAlign: "center",
        },

        cardMural: {
            backgroundColor: cores.superficie,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: cores.borda,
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
            color: ehEscuro ? cores.primaria : cores.primariaEscura,
        },

        avisoTitulo: {
            fontSize: 15,
            fontWeight: "600",
            color: cores.texto,
            marginBottom: 4,
        },

        avisoTexto: {
            fontSize: 13,
            color: cores.textoSuave,
            lineHeight: 18,
        },
    });
