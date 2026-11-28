import { useCallback, useRef, useState } from "react";

import { Ionicons } from "@expo/vector-icons";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
  RefreshControl,
  Platform,
  useWindowDimensions,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { ButtonAviso } from "@/components/ButtonAviso";
import { AvisosCard } from "@/components/CardAvisos";
import ModalAvisoComponent from "@/components/ModalNovoAviso";
import { ModalDetalhesAviso } from "@/components/ModalDetalhesAviso";
import { ModalAssistenteIA } from "@/components/ModalAssistenteIA";
import { BotaoTema } from "@/components/SeletorTema";
import { adaptarCorTema, PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { useAuth } from "../auth/AuthContext";
import { getDashboardData, type DashboardData } from "@/services/dashboardsindico";
import { listarAviso, deletarAviso, type Aviso } from "@/services/avisoService";
import { getResumoFinanceiro, type ResumoFinanceiro } from "@/services/financeiroService";

function formatarMoeda(valor?: number | null) {
    return (valor ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarDataHoje() {
    const data = new Date().toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });
    const limpa = data.replace("-feira", "");
    return limpa.charAt(0).toUpperCase() + limpa.slice(1);
}

function corInadimplencia(taxa: number, cores: PaletaTema, ehEscuro: boolean) {
    if (taxa <= 0) return { texto: cores.sucesso, fundo: cores.sucessoFundo };
    if (taxa <= 15) return { texto: cores.aviso, fundo: adaptarCorTema("#FFF6DF", ehEscuro) };
    return { texto: cores.erro, fundo: cores.erroFundo };
}

export function SindicoDashboard() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;

    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const [dados, setDados] = useState<DashboardData | null>(null);
    const [resumoFin, setResumoFin] = useState<ResumoFinanceiro | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [erro, setErro] = useState<string | null>(null);

    const [modalAvisoVisivel, setModalAvisoVisivel] = useState<boolean>(false);
    const [avisoSelecionado, setAvisoSelecionado] = useState<Aviso | null>(null);
    const [chatIaVisivel, setChatIaVisivel] = useState<boolean>(false);

    const dadosRef = useRef<DashboardData | null>(null);
    dadosRef.current = dados;

    const carregarTudo = useCallback(
        async (isRefresh = false) => {
            if (!usuario?.condominioId || !usuario?.usuarioId) return;

            if (isRefresh) {
                setRefreshing(true);
            } else if (!dadosRef.current) {
                setLoading(true);
            }

            setErro(null);

            const hoje = new Date();
            try {
                const [resDashboard, resAvisos, resFinanceiro] = await Promise.all([
                    getDashboardData(usuario.condominioId, usuario.usuarioId),
                    listarAviso(usuario.condominioId).catch(() => null),
                    getResumoFinanceiro(
                        usuario.condominioId,
                        hoje.getMonth() + 1,
                        hoje.getFullYear(),
                    ).catch(() => null),
                ]);

                setDados(resDashboard);
                if (resAvisos) setAvisos(resAvisos);
                setResumoFin(resFinanceiro);
            } catch (e) {
                console.error("Erro ao buscar métricas do dashboard", e);
                setErro("Não foi possível atualizar os indicadores do condomínio.");
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [usuario?.condominioId, usuario?.usuarioId],
    );

    useFocusEffect(
        useCallback(() => {
            void carregarTudo(false);
        }, [carregarTudo]),
    );

    async function carregarAvisos() {
        if (!usuario?.condominioId) return;
        try {
            const lista = await listarAviso(usuario.condominioId);
            setAvisos(lista);
        } catch (e) {
            console.error("Erro ao buscar avisos no backend:", e);
        }
    }

    async function confirmarExclusao(id: string) {
        await deletarAviso(id);
        setAvisoSelecionado(null);
        await carregarAvisos();
    }

    if (loading && !dados) {
        return (
            <View style={[styles.container, styles.loadingCentro]}>
                <ActivityIndicator size="large" color={cores.primaria} />
                <Text style={styles.loadingTexto}>Carregando painel do condomínio...</Text>
            </View>
        );
    }

    const primeiroNome =
        (dados?.sindico_nome ?? usuario?.nome ?? "Síndico").trim().split(" ")[0] || "Síndico";
    const taxaInadimplencia = dados?.inadimplencia?.taxa_percentual ?? 0;
    const atrasadas = dados?.inadimplencia?.cobrancas_atrasadas ?? 0;
    const inadCor = corInadimplencia(taxaInadimplencia, cores, ehEscuro);
    const reservasPendentes = dados?.reservas_pendentes ?? 0;
    const avisoFundoBadge = adaptarCorTema("#FFF6DF", ehEscuro);

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.container}
                contentContainerStyle={[
                    styles.conteudo,
                    { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 84 },
                ]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => void carregarTudo(true)}
                        colors={[cores.primaria]}
                        tintColor={cores.primaria}
                    />
                }
            >
                {/* Cabeçalho */}
                <View style={styles.header}>
                    <View style={styles.headerInfo}>
                        <Image
                            source={require("@/assets/images/icon-192.png")}
                            style={styles.logoHeader}
                            resizeMode="contain"
                            accessibilityLabel="Logo CondoSmart"
                        />
                        <View style={styles.headerText}>
                            <Text style={styles.titulo} numberOfLines={1}>
                                Olá, {primeiroNome}
                            </Text>
                            <Text style={styles.subtitulo} numberOfLines={1} ellipsizeMode="tail">
                                {dados?.condominio.nome ?? usuario?.condominioNome ?? "Condomínio"}
                            </Text>
                            <Text style={styles.dataTexto} numberOfLines={1}>
                                {formatarDataHoje()}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.headerAcoes}>
                        <ButtonAviso onPress={() => setModalAvisoVisivel(true)} />
                        {!ehDesktop && <BotaoTema compacto />}
                    </View>
                </View>

                {/* Banner de erro com tentativa de recarga */}
                {erro ? (
                    <View accessibilityRole="alert" style={styles.erroCard}>
                        <View style={styles.erroLinha}>
                            <Ionicons name="alert-circle-outline" size={18} color={cores.erro} />
                            <Text style={styles.erroTexto}>{erro}</Text>
                        </View>
                        <TouchableOpacity
                            accessibilityRole="button"
                            style={styles.botaoTentarNovamente}
                            onPress={() => void carregarTudo(true)}
                        >
                            <Text style={styles.botaoTentarNovamenteTexto}>Tentar novamente</Text>
                        </TouchableOpacity>
                    </View>
                ) : null}

                {/* Grid 2x2 de Indicadores */}
                <View style={styles.kpiGrid}>
                    <View style={styles.kpiLinha}>
                        <TouchableOpacity
                            style={styles.kpiCard}
                            activeOpacity={0.75}
                            onPress={() => router.push("/sindico/relatorios")}
                        >
                            <View style={styles.kpiTopo}>
                                <View style={[styles.kpiIcone, { backgroundColor: inadCor.fundo }]}>
                                    <Ionicons
                                        name="stats-chart-outline"
                                        size={16}
                                        color={inadCor.texto}
                                    />
                                </View>
                                <Text style={styles.kpiLabel}>Inadimplência</Text>
                            </View>
                            <Text style={[styles.kpiValor, { color: inadCor.texto }]}>
                                {taxaInadimplencia.toFixed(1)}%
                            </Text>
                            <Text style={styles.kpiSub} numberOfLines={1}>
                                {atrasadas}{" "}
                                {atrasadas === 1 ? "cobrança atrasada" : "cobranças atrasadas"}
                            </Text>
                            <View style={styles.verDetalhesLinha}>
                                <Text style={styles.verDetalhes}>Ver relatório</Text>
                                <Ionicons name="chevron-forward" size={12} color={cores.primaria} />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.kpiCard}
                            activeOpacity={0.75}
                            onPress={() => router.push("/sindico/unidades")}
                        >
                            <View style={styles.kpiTopo}>
                                <View style={[styles.kpiIcone, { backgroundColor: cores.primariaFundo }]}>
                                    <Ionicons name="home-outline" size={16} color={cores.primaria} />
                                </View>
                                <Text style={styles.kpiLabel}>Ocupação</Text>
                            </View>
                            <Text style={styles.kpiValor}>
                                {dados?.unidades_ocupadas ?? 0}/{dados?.total_unidades ?? 0}
                            </Text>
                            <Text style={styles.kpiSub} numberOfLines={1}>
                                {dados?.unidades_vagas ?? 0} vaga(s) · {dados?.total_moradores ?? 0}{" "}
                                morador(es)
                            </Text>
                            <View style={styles.verDetalhesLinha}>
                                <Text style={styles.verDetalhes}>Ver unidades</Text>
                                <Ionicons name="chevron-forward" size={12} color={cores.primaria} />
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.kpiLinha}>
                        <TouchableOpacity
                            style={styles.kpiCard}
                            activeOpacity={0.75}
                            onPress={() => router.push("/sindico/reservas")}
                        >
                            <View style={styles.kpiTopo}>
                                <View style={[styles.kpiIcone, { backgroundColor: cores.roxoFundo }]}>
                                    <Ionicons
                                        name="calendar-number-outline"
                                        size={16}
                                        color={cores.roxo}
                                    />
                                </View>
                                <Text style={styles.kpiLabel}>Reservas na semana</Text>
                            </View>
                            <Text style={styles.kpiValor}>{dados?.reservas_semana ?? 0}</Text>
                            <Text style={styles.kpiSub} numberOfLines={1}>
                                próximos 7 dias
                            </Text>
                            <View style={styles.verDetalhesLinha}>
                                <Text style={styles.verDetalhes}>Ver agenda</Text>
                                <Ionicons name="chevron-forward" size={12} color={cores.primaria} />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.kpiCard}
                            activeOpacity={0.75}
                            onPress={() => router.push("/sindico/reservas")}
                        >
                            <View style={styles.kpiTopo}>
                                <View
                                    style={[
                                        styles.kpiIcone,
                                        {
                                            backgroundColor:
                                                reservasPendentes > 0
                                                    ? avisoFundoBadge
                                                    : cores.sucessoFundo,
                                        },
                                    ]}
                                >
                                    <Ionicons
                                        name={
                                            reservasPendentes > 0
                                                ? "time-outline"
                                                : "checkmark-circle-outline"
                                        }
                                        size={16}
                                        color={reservasPendentes > 0 ? cores.aviso : cores.sucesso}
                                    />
                                </View>
                                <Text style={styles.kpiLabel}>Aprovações</Text>
                            </View>
                            <Text
                                style={[
                                    styles.kpiValor,
                                    { color: reservasPendentes > 0 ? cores.aviso : cores.sucesso },
                                ]}
                            >
                                {reservasPendentes}
                            </Text>
                            <Text style={styles.kpiSub} numberOfLines={1}>
                                {reservasPendentes > 0
                                    ? reservasPendentes === 1
                                        ? "reserva pendente"
                                        : "reservas pendentes"
                                    : "nenhuma pendente"}
                            </Text>
                            <View style={styles.verDetalhesLinha}>
                                <Text style={styles.verDetalhes}>Gerenciar</Text>
                                <Ionicons name="chevron-forward" size={12} color={cores.primaria} />
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Atalhos Rápidos */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.atalhosLinha}
                    style={styles.atalhosScroll}
                >
                    {(
                        [
                            {
                                rotulo: "Finanças",
                                icone: "receipt-outline",
                                rota: "/sindico/financeiro",
                            },
                            {
                                rotulo: "Relatórios",
                                icone: "bar-chart-outline",
                                rota: "/sindico/relatorios",
                            },
                            {
                                rotulo: "Portaria",
                                icone: "lock-open-outline",
                                rota: "/sindico/portaria",
                            },
                            {
                                rotulo: "Comunicação",
                                icone: "chatbubbles-outline",
                                rota: "/sindico/comunicacao",
                            },
                        ] as const
                    ).map((atalho) => (
                        <TouchableOpacity
                            key={atalho.rota}
                            style={styles.atalhoChip}
                            activeOpacity={0.75}
                            onPress={() => router.push(atalho.rota)}
                        >
                            <Ionicons name={atalho.icone} size={15} color={cores.primaria} />
                            <Text style={styles.atalhoTexto}>{atalho.rotulo}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Card Real de Resumo & Pendências */}
                <View style={styles.card}>
                    <View style={styles.cardHeaderLinha}>
                        <Text style={styles.cardTitulo}>Resumo e Pendências</Text>
                        <TouchableOpacity
                            onPress={() => router.push("/sindico/financeiro")}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Text style={styles.linkCard}>Abrir financeiro</Text>
                        </TouchableOpacity>
                    </View>

                    {resumoFin ? (
                        <>
                            <TouchableOpacity
                                style={[styles.linhaComBorda, styles.primeiraLinha]}
                                activeOpacity={0.7}
                                onPress={() => router.push("/sindico/financeiro")}
                            >
                                <Text style={styles.itemTexto}>Saldo financeiro do mês</Text>
                                <Text
                                    style={[
                                        styles.valorLinha,
                                        {
                                            color:
                                                resumoFin.saldo_mes >= 0 ? cores.sucesso : cores.erro,
                                        },
                                    ]}
                                >
                                    {formatarMoeda(resumoFin.saldo_mes)}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.linhaComBorda}
                                activeOpacity={0.7}
                                onPress={() => router.push("/sindico/financeiro")}
                            >
                                <Text style={styles.itemTexto}>Despesas pendentes no mês</Text>
                                <View
                                    style={[
                                        styles.badge,
                                        {
                                            backgroundColor:
                                                resumoFin.despesas_pendentes > 0
                                                    ? avisoFundoBadge
                                                    : cores.sucessoFundo,
                                        },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.badgeTexto,
                                            {
                                                color:
                                                    resumoFin.despesas_pendentes > 0
                                                        ? cores.aviso
                                                        : cores.sucesso,
                                            },
                                        ]}
                                    >
                                        {formatarMoeda(resumoFin.despesas_pendentes)}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        </>
                    ) : null}

                    <TouchableOpacity
                        style={[styles.linhaComBorda, !resumoFin && styles.primeiraLinha]}
                        activeOpacity={0.7}
                        onPress={() => router.push("/sindico/reservas")}
                    >
                        <Text style={styles.itemTexto}>Reservas aguardando aprovação</Text>
                        <View
                            style={[
                                styles.badge,
                                {
                                    backgroundColor:
                                        reservasPendentes > 0 ? avisoFundoBadge : cores.sucessoFundo,
                                },
                            ]}
                        >
                            <Text
                                style={[
                                    styles.badgeTexto,
                                    {
                                        color: reservasPendentes > 0 ? cores.aviso : cores.sucesso,
                                    },
                                ]}
                            >
                                {reservasPendentes > 0 ? `${reservasPendentes} pendente(s)` : "Em dia"}
                            </Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.linhaComBorda}
                        activeOpacity={0.7}
                        onPress={() => router.push("/sindico/relatorios")}
                    >
                        <Text style={styles.itemTexto}>Cobranças vencidas no condomínio</Text>
                        <View
                            style={[
                                styles.badge,
                                { backgroundColor: atrasadas > 0 ? cores.erroFundo : cores.sucessoFundo },
                            ]}
                        >
                            <Text
                                style={[
                                    styles.badgeTexto,
                                    { color: atrasadas > 0 ? cores.erro : cores.sucesso },
                                ]}
                            >
                                {atrasadas > 0 ? `${atrasadas} atrasada(s)` : "Nenhuma"}
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Avisos limitados a 3 recentes + ação "Ver todos" */}
                <AvisosCard
                    avisos={avisos.slice(0, 3)}
                    onVerMais={() => router.push("/sindico/comunicacao")}
                    onSelecionarAviso={setAvisoSelecionado}
                />
            </ScrollView>

            <TouchableOpacity
                style={styles.botaoFlutuanteIA}
                activeOpacity={0.85}
                onPress={() => setChatIaVisivel(true)}
            >
                <Ionicons name="sparkles" size={18} color={cores.branco} />
                <Text style={styles.botaoFlutuanteTexto}>Assistente IA</Text>
            </TouchableOpacity>

            <ModalAssistenteIA
                visivel={chatIaVisivel}
                onFechar={() => setChatIaVisivel(false)}
            />

            {usuario?.condominioId && (
                <ModalAvisoComponent
                    visivel={modalAvisoVisivel}
                    condominioId={usuario.condominioId as string}
                    onFechar={() => setModalAvisoVisivel(false)}
                    onSucesso={() => void carregarAvisos()}
                />
            )}

            <ModalDetalhesAviso
                visivel={!!avisoSelecionado}
                aviso={avisoSelecionado}
                onFechar={() => setAvisoSelecionado(null)}
                onExcluir={confirmarExclusao}
            />
        </View>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
        },

        loadingCentro: {
            justifyContent: "center",
            alignItems: "center",
            gap: 10,
        },

        loadingTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.textoSuave,
        },

        conteudo: {
            padding: 16,
        },

        header: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
            gap: 12,
        },

        headerInfo: {
            flex: 1,
            minWidth: 0,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
        },

        headerAcoes: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
        },

        logoHeader: {
            width: 44,
            height: 44,
            borderRadius: 12,
        },

        headerText: {
            flex: 1,
            minWidth: 0,
        },

        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 21,
            color: cores.texto,
        },

        subtitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.primaria,
            marginTop: 1,
        },

        dataTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
            marginTop: 2,
        },

        erroCard: {
            backgroundColor: adaptarCorTema("#FCEEEE", ehEscuro),
            borderWidth: 1,
            borderColor: cores.erroBorda,
            borderRadius: 12,
            padding: 12,
            marginBottom: 14,
            gap: 8,
        },

        erroLinha: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
        },

        erroTexto: {
            flex: 1,
            fontFamily: "Inter_500Medium",
            fontSize: 12.5,
            color: cores.erro,
        },

        botaoTentarNovamente: {
            alignSelf: "flex-start",
        },

        botaoTentarNovamenteTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.primaria,
        },

        kpiGrid: {
            gap: 10,
            marginBottom: 14,
        },

        kpiLinha: {
            flexDirection: "row",
            gap: 10,
        },

        kpiCard: {
            flex: 1,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 16,
            padding: 12,
            elevation: 1,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.04,
            shadowRadius: 3,
        },

        kpiTopo: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginBottom: 6,
        },

        kpiIcone: {
            width: 28,
            height: 28,
            borderRadius: 8,
            justifyContent: "center",
            alignItems: "center",
        },

        kpiLabel: {
            flex: 1,
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: adaptarCorTema("#64748B", ehEscuro),
        },

        kpiValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 24,
            color: cores.texto,
        },

        kpiSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
            marginTop: 2,
        },

        verDetalhesLinha: {
            flexDirection: "row",
            alignItems: "center",
            gap: 2,
            marginTop: 8,
        },

        verDetalhes: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.primaria,
        },

        atalhosScroll: {
            marginBottom: 14,
        },

        atalhosLinha: {
            flexDirection: "row",
            gap: 8,
        },

        atalhoChip: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 20,
            paddingHorizontal: 14,
            paddingVertical: 8,
        },

        atalhoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.texto,
        },

        card: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 16,
            marginBottom: 14,
            elevation: 2,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
        },

        cardHeaderLinha: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
        },

        cardTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 14,
            color: cores.texto,
        },

        linkCard: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.primaria,
        },

        linhaComBorda: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: 10,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
            gap: 8,
        },

        primeiraLinha: {
            borderTopWidth: 0,
            paddingTop: 4,
        },

        itemTexto: {
            fontFamily: "Inter_500Medium",
            fontSize: 13,
            color: cores.texto,
            flex: 1,
        },

        valorLinha: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
        },

        badge: {
            paddingHorizontal: 9,
            paddingVertical: 4,
            borderRadius: 6,
        },

        badgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
        },

        botaoFlutuanteIA: {
            position: "absolute",
            bottom: 18,
            right: 18,
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.primariaEscura,
            paddingVertical: 12,
            paddingHorizontal: 18,
            borderRadius: 26,
            gap: 8,
            elevation: 6,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 5,
            zIndex: 99,
        },

        botaoFlutuanteTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
            color: cores.branco,
            fontWeight: "700",
        },
    });