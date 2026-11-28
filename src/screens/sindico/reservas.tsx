import React, { useState, useEffect, useCallback } from "react";
import {
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    StyleSheet,
    ActivityIndicator,
    Platform,
    useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../auth/AuthContext";
import {
    EspacoComumItem,
    ReservaItem,
    listarEspacos,
    listarReservas,
    desativarEspaco,
    aprovarReserva,
    recusarReserva,
    cancelarReserva,
} from "@/services/reservaService";
import { obterEstruturaCondominio, BlocoItem } from "@/services/unidadeService";
import { ModalNovoEspaco } from "@/components/ModalNovoEspaco";
import { ModalNovaReserva } from "@/components/ModalNovaReserva";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

function formatarIntervaloReserva(inicioIso: string, fimIso: string): string {
    try {
        const dtInicio = new Date(inicioIso);
        const dtFim = new Date(fimIso);

        const dataCurta = dtInicio.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "short",
            timeZone: "America/Sao_Paulo",
        }).replace(".", "");

        const horaInicio = dtInicio.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "America/Sao_Paulo",
        });

        const horaFim = dtFim.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "America/Sao_Paulo",
        });

        return `${dataCurta} • ${horaInicio} - ${horaFim}`;
    } catch {
        return `${inicioIso} - ${fimIso}`;
    }
}

function formatarMoeda(valor: number): string {
    if (!valor || valor <= 0) return "Gratuito";
    return `R$ ${valor.toFixed(2).replace(".", ",")}`;
}

export function ReservasScreen() {
    const [abaAtiva, setAbaAtiva] = useState<"pendentes" | "espacos" | "agenda">("pendentes");
    const insets = useSafeAreaInsets();
    const { usuario } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;

    const [espacos, setEspacos] = useState<EspacoComumItem[]>([]);
    const [reservas, setReservas] = useState<ReservaItem[]>([]);
    const [blocos, setBlocos] = useState<BlocoItem[]>([]);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [processandoId, setProcessandoId] = useState<string | null>(null);
    const [erroGeral, setErroGeral] = useState<string>("");

    const [modalEspacoVisivel, setModalEspacoVisivel] = useState<boolean>(false);
    const [modalReservaVisivel, setModalReservaVisivel] = useState<boolean>(false);

    const carregarDados = useCallback(async () => {
        if (!usuario?.condominioId) return;
        try {
            setCarregando(true);
            setErroGeral("");
            const [listaEspacos, listaReservas, estrutura] = await Promise.all([
                listarEspacos(usuario.condominioId, true),
                listarReservas(usuario.condominioId),
                obterEstruturaCondominio(usuario.condominioId).catch(() => [] as BlocoItem[]),
            ]);
            setEspacos(listaEspacos);
            setReservas(listaReservas);
            setBlocos(estrutura);
        } catch (error: any) {
            setErroGeral(error.message || "Erro ao carregar dados de reservas.");
        } finally {
            setCarregando(false);
        }
    }, [usuario?.condominioId]);

    useEffect(() => {
        carregarDados();
    }, [carregarDados]);

    const reservasPendentes = reservas.filter((r) => r.status === "pendente");
    const reservasAgenda = reservas.filter((r) => r.status === "aprovada" || r.status === "pendente");

    async function handleAprovar(reservaId: string) {
        try {
            setProcessandoId(reservaId);
            setErroGeral("");
            await aprovarReserva(reservaId);
            await carregarDados();
        } catch (error: any) {
            setErroGeral(error.message || "Não foi possível aprovar a reserva.");
        } finally {
            setProcessandoId(null);
        }
    }

    async function handleRecusar(reservaId: string) {
        try {
            setProcessandoId(reservaId);
            setErroGeral("");
            await recusarReserva(reservaId);
            await carregarDados();
        } catch (error: any) {
            setErroGeral(error.message || "Não foi possível recusar a reserva.");
        } finally {
            setProcessandoId(null);
        }
    }

    async function handleCancelar(reservaId: string) {
        try {
            setProcessandoId(reservaId);
            setErroGeral("");
            await cancelarReserva(reservaId);
            await carregarDados();
        } catch (error: any) {
            setErroGeral(error.message || "Não foi possível cancelar a reserva.");
        } finally {
            setProcessandoId(null);
        }
    }

    async function handleDesativarEspaco(espacoId: string) {
        try {
            setProcessandoId(espacoId);
            setErroGeral("");
            await desativarEspaco(espacoId);
            await carregarDados();
        } catch (error: any) {
            setErroGeral(error.message || "Não foi possível desativar o espaço.");
        } finally {
            setProcessandoId(null);
        }
    }

    return (
        <ScrollView
            style={styles.scrollOuter}
            contentContainerStyle={[styles.scrollOuterConteudo, { paddingTop: insets.top + 12 }]}
        >
            <View style={styles.container}>
                <View>
                    <View style={styles.header}>
                        <View style={{ flex: 1, minWidth: 0 }}>
                            <Text style={styles.titulo}>Áreas Comuns & Reservas</Text>
                            <Text style={styles.subtitulo}>Gerencie espaços e solicitações do condomínio</Text>
                        </View>
                        {!ehDesktop && <BotaoTema compacto />}
                    </View>

                    {erroGeral ? (
                        <View style={styles.erroBanner}>
                            <Ionicons name="alert-circle" size={18} color={cores.erro} />
                            <Text style={styles.erroBannerTexto}>{erroGeral}</Text>
                        </View>
                    ) : null}

                    <View style={styles.abaContainer}>
                        <TouchableOpacity
                            style={[styles.abaItem, abaAtiva === "pendentes" && styles.abaItemAtiva]}
                            onPress={() => setAbaAtiva("pendentes")}
                        >
                            <Text style={[styles.abaTexto, abaAtiva === "pendentes" && styles.abaTextoAtivo]}>
                                Pendentes
                            </Text>
                            {reservasPendentes.length > 0 && (
                                <View style={styles.badgeContador}>
                                    <Text style={styles.badgeTexto}>{reservasPendentes.length}</Text>
                                </View>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.abaItem, abaAtiva === "espacos" && styles.abaItemAtiva]}
                            onPress={() => setAbaAtiva("espacos")}
                        >
                            <Text style={[styles.abaTexto, abaAtiva === "espacos" && styles.abaTextoAtivo]}>
                                Espaços ({espacos.length})
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.abaItem, abaAtiva === "agenda" && styles.abaItemAtiva]}
                            onPress={() => setAbaAtiva("agenda")}
                        >
                            <Text style={[styles.abaTexto, abaAtiva === "agenda" && styles.abaTextoAtivo]}>
                                Agenda ({reservasAgenda.length})
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {carregando ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={cores.primaria} />
                        </View>
                    ) : (
                        <ScrollView contentContainerStyle={styles.conteudo}>
                            {abaAtiva === "pendentes" && (
                                <View>
                                    {reservasPendentes.length === 0 ? (
                                        <View style={styles.agendaEmpty}>
                                            <Ionicons name="checkmark-done-circle-outline" size={48} color={cores.textoSuave} />
                                            <Text style={styles.agendaEmptyTexto}>
                                                Nenhuma solicitação pendente no momento.
                                            </Text>
                                        </View>
                                    ) : (
                                        reservasPendentes.map((reserva) => (
                                            <View key={reserva.id} style={styles.cardPendente}>
                                                <View style={styles.cardHeader}>
                                                    <View style={styles.areaInfo}>
                                                        <Ionicons name="wine-outline" size={20} color={cores.primaria} />
                                                        <Text style={styles.nomeArea}>{reserva.espaco_nome}</Text>
                                                    </View>
                                                    <Text style={styles.dataReserva}>
                                                        {formatarIntervaloReserva(reserva.inicio, reserva.fim)}
                                                    </Text>
                                                </View>

                                                <View style={styles.divisor} />

                                                <View style={styles.moradorInfo}>
                                                    <Text style={styles.nomeMorador}>{reserva.morador_nome}</Text>
                                                    <Text style={styles.unidadeMorador}>
                                                        {reserva.bloco} - Ap {reserva.unidade}
                                                    </Text>
                                                </View>

                                                <View style={styles.acoesContainer}>
                                                    <TouchableOpacity
                                                        style={[styles.botaoAcao, styles.botaoRecusar]}
                                                        disabled={processandoId === reserva.id}
                                                        onPress={() => handleRecusar(reserva.id)}
                                                    >
                                                        <Text style={styles.textoBotaoRecusar}>Recusar</Text>
                                                    </TouchableOpacity>
                                                    <TouchableOpacity
                                                        style={[styles.botaoAcao, styles.botaoAprovar]}
                                                        disabled={processandoId === reserva.id}
                                                        onPress={() => handleAprovar(reserva.id)}
                                                    >
                                                        {processandoId === reserva.id ? (
                                                            <ActivityIndicator size="small" color={cores.branco} />
                                                        ) : (
                                                            <Text style={styles.textoBotaoAprovar}>Aprovar</Text>
                                                        )}
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                        ))
                                    )}
                                </View>
                            )}

                            {abaAtiva === "espacos" && (
                                <View>
                                    <TouchableOpacity
                                        style={styles.botaoAdicionarEspaco}
                                        onPress={() => setModalEspacoVisivel(true)}
                                    >
                                        <Ionicons name="add-circle-outline" size={20} color={cores.branco} />
                                        <Text style={styles.textoBotaoAdicionar}>+ Cadastrar Novo Espaço</Text>
                                    </TouchableOpacity>

                                    {espacos.length === 0 ? (
                                        <View style={styles.agendaEmpty}>
                                            <Ionicons name="business-outline" size={48} color={cores.textoSuave} />
                                            <Text style={styles.agendaEmptyTexto}>
                                                Nenhum espaço comum cadastrado ainda.
                                            </Text>
                                        </View>
                                    ) : (
                                        espacos.map((espaco) => (
                                            <View key={espaco.id} style={styles.cardEspaco}>
                                                <View style={styles.espacoHeader}>
                                                    <Text style={styles.espacoTitulo}>{espaco.nome}</Text>
                                                    <View style={styles.espacoHeaderDireita}>
                                                        <View
                                                            style={[
                                                                styles.badgeRegra,
                                                                espaco.requer_aprovacao && styles.badgeRegraManual,
                                                            ]}
                                                        >
                                                            <Text
                                                                style={[
                                                                    styles.badgeRegraTexto,
                                                                    espaco.requer_aprovacao && styles.badgeRegraTextoManual,
                                                                ]}
                                                            >
                                                                {espaco.requer_aprovacao
                                                                    ? "Requer aprovação"
                                                                    : "Auto-aprovação"}
                                                            </Text>
                                                        </View>
                                                        <TouchableOpacity
                                                            onPress={() => handleDesativarEspaco(espaco.id)}
                                                            disabled={processandoId === espaco.id}
                                                            style={styles.botaoIconeRemover}
                                                        >
                                                            <Ionicons
                                                                name="trash-outline"
                                                                size={16}
                                                                color={ehEscuro ? cores.erro : "#DC2626"}
                                                            />
                                                        </TouchableOpacity>
                                                    </View>
                                                </View>
                                                <Text style={styles.espacoDetalhe}>
                                                    Capacidade:{" "}
                                                    {espaco.capacidade ? `${espaco.capacidade} pessoas` : "Livre"} •{" "}
                                                    {formatarMoeda(espaco.valor_taxa)} • {espaco.horario_abertura} às{" "}
                                                    {espaco.horario_fechamento}
                                                </Text>
                                                {espaco.descricao ? (
                                                    <Text style={styles.espacoDescricao}>{espaco.descricao}</Text>
                                                ) : null}
                                            </View>
                                        ))
                                    )}
                                </View>
                            )}

                            {abaAtiva === "agenda" && (
                                <View>
                                    {espacos.length > 0 && (
                                        <TouchableOpacity
                                            style={styles.botaoAdicionarEspaco}
                                            onPress={() => setModalReservaVisivel(true)}
                                        >
                                            <Ionicons name="calendar-outline" size={20} color={cores.branco} />
                                            <Text style={styles.textoBotaoAdicionar}>+ Agendar Nova Reserva</Text>
                                        </TouchableOpacity>
                                    )}

                                    {reservasAgenda.length === 0 ? (
                                        <View style={styles.agendaEmpty}>
                                            <Ionicons name="calendar-outline" size={48} color={cores.textoSuave} />
                                            <Text style={styles.agendaEmptyTexto}>
                                                Nenhuma reserva agendada até o momento.
                                            </Text>
                                        </View>
                                    ) : (
                                        reservasAgenda.map((reserva) => (
                                            <View key={reserva.id} style={styles.cardPendente}>
                                                <View style={styles.cardHeader}>
                                                    <View style={styles.areaInfo}>
                                                        <Ionicons
                                                            name="calendar-clear-outline"
                                                            size={18}
                                                            color={cores.primaria}
                                                        />
                                                        <Text style={styles.nomeArea}>{reserva.espaco_nome}</Text>
                                                    </View>
                                                    <View
                                                        style={[
                                                            styles.badgeRegra,
                                                            reserva.status === "aprovada"
                                                                ? styles.badgeStatusAprovada
                                                                : styles.badgeRegraManual,
                                                        ]}
                                                    >
                                                        <Text
                                                            style={[
                                                                styles.badgeRegraTexto,
                                                                reserva.status === "aprovada"
                                                                    ? styles.badgeStatusAprovadaTexto
                                                                    : styles.badgeRegraTextoManual,
                                                            ]}
                                                        >
                                                            {reserva.status === "aprovada" ? "Confirmada" : "Pendente"}
                                                        </Text>
                                                    </View>
                                                </View>

                                                <Text style={[styles.dataReserva, { marginTop: 6 }]}>
                                                    {formatarIntervaloReserva(reserva.inicio, reserva.fim)}
                                                </Text>

                                                <View style={styles.divisor} />

                                                <View style={styles.agendaFooter}>
                                                    <View>
                                                        <Text style={styles.nomeMorador}>{reserva.morador_nome}</Text>
                                                        <Text style={styles.unidadeMorador}>
                                                            {reserva.bloco} - Ap {reserva.unidade}
                                                        </Text>
                                                    </View>
                                                    <TouchableOpacity
                                                        style={styles.botaoCancelarReserva}
                                                        disabled={processandoId === reserva.id}
                                                        onPress={() => handleCancelar(reserva.id)}
                                                    >
                                                        <Text style={styles.textoBotaoRecusar}>Cancelar</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                        ))
                                    )}
                                </View>
                            )}
                        </ScrollView>
                    )}
                </View>
            </View>

            {usuario?.condominioId && (
                <>
                    <ModalNovoEspaco
                        visivel={modalEspacoVisivel}
                        condominioId={usuario.condominioId}
                        onFechar={() => setModalEspacoVisivel(false)}
                        onSucesso={carregarDados}
                    />
                    <ModalNovaReserva
                        visivel={modalReservaVisivel}
                        espacos={espacos}
                        blocos={blocos}
                        onFechar={() => setModalReservaVisivel(false)}
                        onSucesso={carregarDados}
                    />
                </>
            )}
        </ScrollView>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        scrollOuter: { flex: 1, backgroundColor: cores.fundo },
        scrollOuterConteudo: { flexGrow: 1 },
        container: { flex: 1, backgroundColor: cores.fundo, padding: 16 },
        header: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
        },
        titulo: { fontSize: 22, fontWeight: "700", color: ehEscuro ? cores.texto : "#1A1A1A" },
        subtitulo: { fontSize: 13, color: ehEscuro ? cores.textoSecundario : "#666666", marginTop: 2 },
        erroBanner: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.erroFundoSuave,
            borderWidth: 1,
            borderColor: cores.erroBorda,
            borderRadius: 10,
            padding: 10,
            marginBottom: 12,
            gap: 8,
        },
        erroBannerTexto: { color: cores.erro, fontSize: 12.5, flex: 1 },
        loadingContainer: { paddingVertical: 50, alignItems: "center", justifyContent: "center" },
        abaContainer: {
            flexDirection: "row",
            backgroundColor: ehEscuro ? cores.abasFundo : "#EAEAEA",
            borderRadius: 12,
            padding: 4,
            marginBottom: 16,
        },
        abaItem: {
            flex: 1,
            flexDirection: "row",
            paddingVertical: 8,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 8,
        },
        abaItemAtiva: { backgroundColor: cores.superficie },
        abaTexto: { fontSize: 13, fontWeight: "600", color: ehEscuro ? cores.textoSuave : "#666666" },
        abaTextoAtivo: { color: cores.primaria },
        badgeContador: {
            backgroundColor: ehEscuro ? "#DC2626" : "#E53935",
            borderRadius: 10,
            paddingHorizontal: 6,
            paddingVertical: 1,
            marginLeft: 6,
        },
        badgeTexto: { color: cores.branco, fontSize: 10, fontWeight: "700" },
        conteudo: { paddingBottom: 80 },
        cardPendente: {
            backgroundColor: cores.superficie,
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.borda : "#E2E0DA",
            marginBottom: 12,
        },
        cardHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
        },
        areaInfo: { flexDirection: "row", alignItems: "center", gap: 6 },
        nomeArea: { fontWeight: "700", color: ehEscuro ? cores.texto : "#1A1A1A", fontSize: 14 },
        dataReserva: { fontSize: 12, color: ehEscuro ? cores.textoSecundario : "#666666" },
        divisor: { height: 1, backgroundColor: ehEscuro ? cores.bordaSutil : "#F0F0F0", marginVertical: 12 },
        moradorInfo: { marginBottom: 12 },
        nomeMorador: { fontSize: 14, fontWeight: "600", color: ehEscuro ? cores.texto : "#333333" },
        unidadeMorador: { fontSize: 12, color: ehEscuro ? cores.textoSuave : "#888888" },
        acoesContainer: { flexDirection: "row", gap: 10 },
        botaoAcao: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: "center" },
        botaoRecusar: { backgroundColor: ehEscuro ? cores.erroFundo : "#FEE2E2" },
        textoBotaoRecusar: { color: ehEscuro ? cores.erro : "#DC2626", fontWeight: "600", fontSize: 13 },
        botaoAprovar: { backgroundColor: cores.primaria },
        textoBotaoAprovar: { color: cores.branco, fontWeight: "600", fontSize: 13 },
        botaoAdicionarEspaco: {
            backgroundColor: cores.primaria,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingVertical: 12,
            borderRadius: 10,
            marginBottom: 16,
        },
        textoBotaoAdicionar: { color: cores.branco, fontWeight: "600" },
        cardEspaco: {
            backgroundColor: cores.superficie,
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.borda : "#E2E0DA",
            marginBottom: 10,
        },
        espacoHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
        espacoHeaderDireita: { flexDirection: "row", alignItems: "center", gap: 8 },
        espacoTitulo: { fontSize: 15, fontWeight: "700", color: ehEscuro ? cores.texto : "#1A1A1A", flex: 1 },
        badgeRegra: {
            backgroundColor: ehEscuro ? cores.primariaFundo : "#E0F2FE",
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 6,
        },
        badgeRegraManual: { backgroundColor: ehEscuro ? cores.avisoFundo : "#FEF3C7" },
        badgeRegraTexto: { color: ehEscuro ? cores.primaria : "#0369A1", fontSize: 11, fontWeight: "600" },
        badgeRegraTextoManual: { color: ehEscuro ? cores.aviso : "#B45309" },
        badgeStatusAprovada: { backgroundColor: ehEscuro ? cores.sucessoFundo : "#DCFCE7" },
        badgeStatusAprovadaTexto: { color: ehEscuro ? cores.sucesso : "#15803D" },
        espacoDetalhe: { fontSize: 12, color: ehEscuro ? cores.textoSecundario : "#666666", marginTop: 4 },
        espacoDescricao: { fontSize: 12, color: ehEscuro ? cores.textoSuave : "#888888", marginTop: 4 },
        botaoIconeRemover: { padding: 4 },
        agendaFooter: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
        },
        botaoCancelarReserva: {
            backgroundColor: ehEscuro ? cores.erroFundo : "#FEE2E2",
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 8,
        },
        agendaEmpty: { alignItems: "center", justifyContent: "center", marginTop: 40, gap: 8 },
        agendaEmptyTexto: { color: cores.textoSuave, fontSize: 14 },
    });
