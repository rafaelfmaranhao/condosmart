import React, { useCallback, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Platform,
    useWindowDimensions,
    RefreshControl,
    ActivityIndicator,
    Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useAuth } from "@/screens/auth/AuthContext";
import { ModalDetalhesAviso } from "@/components/modals/ModalDetalhesAviso";
import { ModalNovaReserva } from "@/components/modals/ModalNovaReserva";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { Aviso, listarAviso } from "@/services/avisoService";
import {
    EspacoComumItem,
    ReservaItem,
    StatusReserva,
    cancelarReserva,
    listarEspacos,
    listarReservas,
} from "@/services/reservaService";
import {
    formatarDataHora,
    formatarIntervaloReserva,
} from "@/utils/formatadores";

const ESPACOS_VAZIOS: EspacoComumItem[] = [];

function obterMetaStatusReserva(status: StatusReserva, cores: PaletaTema) {
    switch (status) {
        case "aprovada":
            return {
                label: "Aprovada",
                icone: "checkmark-circle-outline" as const,
                fundo: cores.sucessoFundo,
                texto: cores.sucesso,
            };
        case "pendente":
            return {
                label: "Aguardando",
                icone: "time-outline" as const,
                fundo: cores.avisoFundo,
                texto: cores.aviso,
            };
        case "recusada":
            return {
                label: "Recusada",
                icone: "close-circle-outline" as const,
                fundo: cores.erroFundoSuave,
                texto: cores.erro,
            };
        case "cancelada":
            return {
                label: "Cancelada",
                icone: "ban-outline" as const,
                fundo: cores.neutroBadgeFundo,
                texto: cores.neutroBadge,
            };
    }
}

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
    const [reservas, setReservas] = useState<ReservaItem[]>([]);
    const [ultimoAviso, setUltimoAviso] = useState<Aviso | null>(null);
    const [avisoDetalhesVisivel, setAvisoDetalhesVisivel] = useState(false);
    const [carregandoReservas, setCarregandoReservas] = useState(true);
    const [carregandoAviso, setCarregandoAviso] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [cancelandoId, setCancelandoId] = useState<string | null>(null);
    const [erroReserva, setErroReserva] = useState("");
    const [mostrarTodasReservas, setMostrarTodasReservas] = useState(false);

    const unidadeIdMorador = usuario?.unidadeId;

    const carregarDados = useCallback(
        async (isRefresh = false) => {
            if (!usuario?.condominioId) return;

            if (isRefresh) {
                setRefreshing(true);
            }

            try {
                const [dadosEspacos, dadosReservas, dadosAvisos] = await Promise.all([
                    listarEspacos(usuario.condominioId).catch(() => [] as EspacoComumItem[]),
                    listarReservas(usuario.condominioId).catch(() => [] as ReservaItem[]),
                    listarAviso(usuario.condominioId).catch(() => [] as Aviso[]),
                ]);

                setEspacos(dadosEspacos || []);

                const minhas = (dadosReservas || [])
                    .filter((r) =>
                        unidadeIdMorador
                            ? r.unidade_id === unidadeIdMorador || r.usuario_id === usuario.usuarioId
                            : r.usuario_id === usuario.usuarioId
                    )
                    .sort((a, b) => new Date(b.inicio).getTime() - new Date(a.inicio).getTime());

                setReservas(minhas);

                const avisosOrdenados = [...(dadosAvisos || [])].sort(
                    (a, b) =>
                        new Date(b.criado_em || 0).getTime() - new Date(a.criado_em || 0).getTime()
                );
                setUltimoAviso(avisosOrdenados[0] ?? null);
            } catch (error) {
                console.log("Erro ao carregar dados do morador:", error);
            } finally {
                setCarregandoReservas(false);
                setCarregandoAviso(false);
                setRefreshing(false);
            }
        },
        [usuario?.condominioId, usuario?.usuarioId, unidadeIdMorador]
    );

    useFocusEffect(
        useCallback(() => {
            void carregarDados(false);
        }, [carregarDados])
    );

    function handleReservaSucesso() {
        setModalReservaVisivel(false);
        setErroReserva("");
        void carregarDados(false);
    }

    async function executarCancelamento(reservaId: string) {
        try {
            setCancelandoId(reservaId);
            setErroReserva("");
            await cancelarReserva(reservaId);
            await carregarDados(false);
        } catch (error: any) {
            setErroReserva(error?.message || "Não foi possível cancelar a reserva.");
        } finally {
            setCancelandoId(null);
        }
    }

    function confirmarCancelamento(reserva: ReservaItem) {
        const mensagem = `Deseja cancelar a reserva de "${reserva.espaco_nome}" (${formatarIntervaloReserva(reserva.inicio, reserva.fim)})?`;

        if (Platform.OS === "web") {
            if (window.confirm(mensagem)) {
                void executarCancelamento(reserva.id);
            }
            return;
        }

        Alert.alert("Cancelar Reserva", mensagem, [
            { text: "Voltar", style: "cancel" },
            {
                text: "Cancelar Reserva",
                style: "destructive",
                onPress: () => void executarCancelamento(reserva.id),
            },
        ]);
    }

    const reservasVisiveis = mostrarTodasReservas ? reservas : reservas.slice(0, 3);
    const agoraMs = Date.now();

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + 12 }]}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => void carregarDados(true)}
                    colors={[cores.primaria]}
                    tintColor={cores.primaria}
                />
            }
        >
            <View style={styles.header}>
                <View style={styles.headerTexto}>
                    <Text style={styles.preTitulo}>BEM-VINDO AO CONDOSMART</Text>

                    <Text style={styles.titulo}>Olá, {primeiroNome}</Text>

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

            {/* Minhas Reservas */}
            <View style={[styles.cardReservas, styles.sombra]}>
                <View style={styles.cardReservasHeader}>
                    <View style={styles.cardReservasTituloRow}>
                        <Ionicons
                            name="calendar-outline"
                            size={20}
                            color={ehEscuro ? cores.primaria : cores.primariaEscura}
                        />
                        <Text style={styles.cardReservasTitulo}>Minhas Reservas</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.botaoNovaReserva}
                        onPress={() => setModalReservaVisivel(true)}
                        activeOpacity={0.75}
                    >
                        <Ionicons name="add" size={15} color={cores.primaria} />
                        <Text style={styles.botaoNovaReservaTexto}>Nova</Text>
                    </TouchableOpacity>
                </View>

                {erroReserva ? (
                    <View style={styles.erroBanner}>
                        <Ionicons name="alert-circle-outline" size={16} color={cores.erro} />
                        <Text style={styles.erroBannerTexto}>{erroReserva}</Text>
                        <TouchableOpacity onPress={() => setErroReserva("")}>
                            <Ionicons name="close" size={16} color={cores.erro} />
                        </TouchableOpacity>
                    </View>
                ) : null}

                {carregandoReservas ? (
                    <ActivityIndicator
                        size="small"
                        color={cores.primaria}
                        style={{ marginVertical: 16 }}
                    />
                ) : reservas.length === 0 ? (
                    <Text style={styles.reservasVazioTexto}>
                        Você ainda não possui reservas registradas. Use &quot;Reservar Espaço&quot; para solicitar uma área comum.
                    </Text>
                ) : (
                    <>
                        {reservasVisiveis.map((reserva, index) => {
                            const statusMeta = obterMetaStatusReserva(reserva.status, cores);
                            const podeCancelar =
                                reserva.usuario_id === usuario?.usuarioId &&
                                (reserva.status === "pendente" || reserva.status === "aprovada") &&
                                new Date(reserva.inicio).getTime() > agoraMs;
                            const emCancelamento = cancelandoId === reserva.id;

                            return (
                                <View
                                    key={reserva.id}
                                    style={[
                                        styles.reservaItem,
                                        index > 0 && styles.reservaItemDivisor,
                                    ]}
                                >
                                    <View style={styles.reservaTopRow}>
                                        <View style={{ flex: 1, minWidth: 0 }}>
                                            <Text style={styles.reservaEspaco} numberOfLines={1}>
                                                {reserva.espaco_nome}
                                            </Text>
                                            <Text style={styles.reservaHorario}>
                                                {formatarIntervaloReserva(reserva.inicio, reserva.fim)}
                                            </Text>
                                        </View>

                                        <View
                                            style={[
                                                styles.statusBadge,
                                                { backgroundColor: statusMeta.fundo },
                                            ]}
                                        >
                                            <Ionicons
                                                name={statusMeta.icone}
                                                size={13}
                                                color={statusMeta.texto}
                                            />
                                            <Text
                                                style={[
                                                    styles.statusBadgeTexto,
                                                    { color: statusMeta.texto },
                                                ]}
                                            >
                                                {statusMeta.label}
                                            </Text>
                                        </View>
                                    </View>

                                    {reserva.status === "recusada" && reserva.motivo_recusa ? (
                                        <Text style={styles.motivoRecusaTexto}>
                                            Motivo: {reserva.motivo_recusa}
                                        </Text>
                                    ) : null}

                                    {(reserva.status === "aprovada" && reserva.cobranca_id) || podeCancelar ? (
                                        <View style={styles.reservaRodape}>
                                            {reserva.status === "aprovada" && reserva.cobranca_id ? (
                                                <TouchableOpacity
                                                    style={styles.taxaAvisoBtn}
                                                    onPress={() => router.push("/morador/financeiro")}
                                                    activeOpacity={0.75}
                                                >
                                                    <Ionicons
                                                        name="receipt-outline"
                                                        size={13}
                                                        color={cores.primaria}
                                                    />
                                                    <Text style={styles.taxaAvisoTexto}>
                                                        Taxa lançada em Finanças
                                                    </Text>
                                                </TouchableOpacity>
                                            ) : (
                                                <View />
                                            )}

                                            {podeCancelar && (
                                                <TouchableOpacity
                                                    style={styles.botaoCancelarReserva}
                                                    onPress={() => confirmarCancelamento(reserva)}
                                                    disabled={emCancelamento}
                                                    activeOpacity={0.75}
                                                >
                                                    {emCancelamento ? (
                                                        <ActivityIndicator size="small" color={cores.erro} />
                                                    ) : (
                                                        <>
                                                            <Ionicons
                                                                name="close-outline"
                                                                size={15}
                                                                color={cores.erro}
                                                            />
                                                            <Text style={styles.botaoCancelarTexto}>
                                                                Cancelar
                                                            </Text>
                                                        </>
                                                    )}
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    ) : null}
                                </View>
                            );
                        })}

                        {reservas.length > 3 && (
                            <TouchableOpacity
                                style={styles.verMaisBtn}
                                onPress={() => setMostrarTodasReservas((v) => !v)}
                                activeOpacity={0.75}
                            >
                                <Text style={styles.verMaisTexto}>
                                    {mostrarTodasReservas
                                        ? "Mostrar menos"
                                        : `Ver todas as reservas (${reservas.length})`}
                                </Text>
                                <Ionicons
                                    name={mostrarTodasReservas ? "chevron-up" : "chevron-down"}
                                    size={15}
                                    color={cores.primaria}
                                />
                            </TouchableOpacity>
                        )}
                    </>
                )}
            </View>

            <View style={[styles.cardMural, styles.sombra]}>
                <View style={styles.cardMuralHeader}>
                    <View style={styles.cardReservasTituloRow}>
                        <Ionicons
                            name="notifications-outline"
                            size={20}
                            color={ehEscuro ? cores.primaria : cores.primariaEscura}
                        />
                        <Text style={styles.cardMuralTitulo}>Último Comunicado</Text>
                    </View>

                    <TouchableOpacity
                        onPress={() => router.push("/morador/comunicacao")}
                        activeOpacity={0.75}
                    >
                        <Text style={styles.verMuralTexto}>Ver mural</Text>
                    </TouchableOpacity>
                </View>

                {carregandoAviso ? (
                    <ActivityIndicator
                        size="small"
                        color={cores.primaria}
                        style={{ marginVertical: 12 }}
                    />
                ) : ultimoAviso ? (
                    <TouchableOpacity
                        onPress={() => setAvisoDetalhesVisivel(true)}
                        activeOpacity={0.75}
                    >
                        <View style={styles.avisoTituloLinha}>
                            <Text style={styles.avisoTitulo} numberOfLines={2}>
                                {ultimoAviso.titulo}
                            </Text>
                            {Boolean(ultimoAviso.destinatario_id) && (
                                <View style={styles.badgeParticular}>
                                    <Ionicons
                                        name="person-outline"
                                        size={11}
                                        color={cores.roxo}
                                    />
                                    <Text style={styles.badgeParticularTexto}>
                                        Particular
                                    </Text>
                                </View>
                            )}
                        </View>

                        <Text style={styles.avisoTexto} numberOfLines={3}>
                            {ultimoAviso.conteudo}
                        </Text>

                        {ultimoAviso.criado_em ? (
                            <Text style={styles.avisoData}>
                                {ultimoAviso.destinatario_id &&
                                ultimoAviso.destinatario_id === usuario?.usuarioId
                                    ? `Para você • ${formatarDataHora(ultimoAviso.criado_em)}`
                                    : formatarDataHora(ultimoAviso.criado_em)}
                            </Text>
                        ) : null}
                    </TouchableOpacity>
                ) : (
                    <Text style={styles.avisoTexto}>
                        Nenhum comunicado publicado até o momento. Os avisos oficiais da
                        administração aparecerão aqui e na aba Comunicação.
                    </Text>
                )}
            </View>

            <ModalNovaReserva
                visivel={modalReservaVisivel}
                onFechar={() => setModalReservaVisivel(false)}
                onSucesso={handleReservaSucesso}
                espacos={espacos.length > 0 ? espacos : ESPACOS_VAZIOS}
                unidadeFixaId={unidadeIdMorador}
            />

            <ModalDetalhesAviso
                visivel={avisoDetalhesVisivel}
                aviso={ultimoAviso}
                onFechar={() => setAvisoDetalhesVisivel(false)}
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
            shadowOpacity: ehEscuro ? 0.25 : 0.05,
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
            marginBottom: 2,
        },

        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 22,
            color: cores.texto,
        },

        subtitulo: {
            fontFamily: "Inter_400Regular",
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
            fontFamily: "Inter_400Regular",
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
            fontFamily: "Inter_600SemiBold",
            color: cores.texto,
            textAlign: "center",
        },

        cardReservas: {
            backgroundColor: cores.superficie,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: cores.borda,
            marginBottom: 20,
        },

        cardReservasHeader: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            marginBottom: 10,
        },

        cardReservasTituloRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
        },

        cardReservasTitulo: {
            fontSize: 14,
            fontFamily: "Inter_700Bold",
            color: ehEscuro ? cores.primaria : cores.primariaEscura,
        },

        botaoNovaReserva: {
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            backgroundColor: cores.primariaFundo,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 8,
        },

        botaoNovaReservaTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.primaria,
        },

        erroBanner: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: cores.erroFundoSuave,
            borderWidth: 1,
            borderColor: cores.erroBorda,
            borderRadius: 10,
            paddingHorizontal: 10,
            paddingVertical: 8,
            marginBottom: 10,
        },

        erroBannerTexto: {
            flex: 1,
            fontFamily: "Inter_500Medium",
            fontSize: 12.5,
            color: cores.erro,
        },

        reservasVazioTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.textoSuave,
            lineHeight: 19,
        },

        reservaItem: {
            paddingVertical: 10,
        },

        reservaItemDivisor: {
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },

        reservaTopRow: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
        },

        reservaEspaco: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 14,
            color: cores.texto,
        },

        reservaHorario: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.textoSuave,
            marginTop: 2,
        },

        statusBadge: {
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingHorizontal: 9,
            paddingVertical: 4,
            borderRadius: 20,
        },

        statusBadgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
        },

        motivoRecusaTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.erro,
            marginTop: 6,
            backgroundColor: cores.erroFundoSuave,
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 8,
        },

        reservaRodape: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginTop: 8,
        },

        taxaAvisoBtn: {
            flexDirection: "row",
            alignItems: "center",
            gap: 5,
        },

        taxaAvisoTexto: {
            fontFamily: "Inter_500Medium",
            fontSize: 12,
            color: cores.primaria,
        },

        botaoCancelarReserva: {
            flexDirection: "row",
            alignItems: "center",
            gap: 3,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 8,
            backgroundColor: cores.erroFundoSuave,
            borderWidth: 1,
            borderColor: cores.erroBorda,
        },

        botaoCancelarTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.erro,
        },

        verMaisBtn: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            paddingTop: 10,
            marginTop: 4,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },

        verMaisTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.primaria,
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
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 10,
        },

        cardMuralTitulo: {
            fontSize: 14,
            fontFamily: "Inter_700Bold",
            color: ehEscuro ? cores.primaria : cores.primariaEscura,
        },

        verMuralTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.primaria,
        },

        avisoTituloLinha: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 4,
        },

        avisoTitulo: {
            flex: 1,
            fontSize: 15,
            fontFamily: "Inter_600SemiBold",
            color: cores.texto,
        },

        badgeParticular: {
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            backgroundColor: cores.roxoFundo,
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 999,
        },

        badgeParticularTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
            color: cores.roxo,
        },

        avisoTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.textoSuave,
            lineHeight: 18,
        },

        avisoData: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoTerciario,
            marginTop: 8,
        },
    });
