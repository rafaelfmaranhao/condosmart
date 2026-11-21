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
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { ButtonAviso } from "@/components/ButtonAviso";
import { AvisosCard } from "@/components/CardAvisos";
import ModalAvisoComponent from "@/components/ModalNovoAviso";
import { ModalDetalhesAviso } from "@/components/ModalDetalhesAviso";
import { ModalAssistenteIA } from "@/components/ModalAssistenteIA";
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

function corInadimplencia(taxa: number) {
    if (taxa <= 0) return { texto: "#2E7D32", fundo: "#E8F5E9" };
    if (taxa <= 15) return { texto: "#A97A2A", fundo: "#FFF6DF" };
    return { texto: "#B44D4D", fundo: "#FCE8E8" };
}

export function SindicoDashboard() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario } = useAuth();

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
                <ActivityIndicator size="large" color="#227dc3" />
                <Text style={styles.loadingTexto}>Carregando painel do condomínio...</Text>
            </View>
        );
    }

    const primeiroNome =
        (dados?.sindico_nome ?? usuario?.nome ?? "Síndico").trim().split(" ")[0] || "Síndico";
    const taxaInadimplencia = dados?.inadimplencia?.taxa_percentual ?? 0;
    const atrasadas = dados?.inadimplencia?.cobrancas_atrasadas ?? 0;
    const inadCor = corInadimplencia(taxaInadimplencia);
    const reservasPendentes = dados?.reservas_pendentes ?? 0;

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
                        colors={["#227dc3"]}
                        tintColor="#227dc3"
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

                    <ButtonAviso onPress={() => setModalAvisoVisivel(true)} />
                </View>

                {/* Banner de erro com tentativa de recarga */}
                {erro ? (
                    <View accessibilityRole="alert" style={styles.erroCard}>
                        <View style={styles.erroLinha}>
                            <Ionicons name="alert-circle-outline" size={18} color="#B44D4D" />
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
                                <Ionicons name="chevron-forward" size={12} color="#227dc3" />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.kpiCard}
                            activeOpacity={0.75}
                            onPress={() => router.push("/sindico/unidades")}
                        >
                            <View style={styles.kpiTopo}>
                                <View style={[styles.kpiIcone, { backgroundColor: "#EBF3FA" }]}>
                                    <Ionicons name="home-outline" size={16} color="#227dc3" />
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
                                <Ionicons name="chevron-forward" size={12} color="#227dc3" />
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
                                <View style={[styles.kpiIcone, { backgroundColor: "#F3E8FF" }]}>
                                    <Ionicons
                                        name="calendar-number-outline"
                                        size={16}
                                        color="#7E22CE"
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
                                <Ionicons name="chevron-forward" size={12} color="#227dc3" />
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
                                                reservasPendentes > 0 ? "#FFF6DF" : "#E8F5E9",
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
                                        color={reservasPendentes > 0 ? "#A97A2A" : "#2E7D32"}
                                    />
                                </View>
                                <Text style={styles.kpiLabel}>Aprovações</Text>
                            </View>
                            <Text
                                style={[
                                    styles.kpiValor,
                                    { color: reservasPendentes > 0 ? "#A97A2A" : "#2E7D32" },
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
                                <Ionicons name="chevron-forward" size={12} color="#227dc3" />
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
                            <Ionicons name={atalho.icone} size={15} color="#227dc3" />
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
                                                resumoFin.saldo_mes >= 0 ? "#2E7D32" : "#B44D4D",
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
                                                    ? "#FFF6DF"
                                                    : "#E8F5E9",
                                        },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.badgeTexto,
                                            {
                                                color:
                                                    resumoFin.despesas_pendentes > 0
                                                        ? "#A97A2A"
                                                        : "#2E7D32",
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
                                        reservasPendentes > 0 ? "#FFF6DF" : "#E8F5E9",
                                },
                            ]}
                        >
                            <Text
                                style={[
                                    styles.badgeTexto,
                                    {
                                        color: reservasPendentes > 0 ? "#A97A2A" : "#2E7D32",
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
                                { backgroundColor: atrasadas > 0 ? "#FCE8E8" : "#E8F5E9" },
                            ]}
                        >
                            <Text
                                style={[
                                    styles.badgeTexto,
                                    { color: atrasadas > 0 ? "#B44D4D" : "#2E7D32" },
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
                <Ionicons name="sparkles" size={18} color="#FFFFFF" />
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F9FC",
    },

    loadingCentro: {
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
    },

    loadingTexto: {
        fontFamily: "Inter_400Regular",
        fontSize: 13,
        color: "#8D8B84",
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
        color: "#2B2B29",
    },

    subtitulo: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
        color: "#227dc3",
        marginTop: 1,
    },

    dataTexto: {
        fontFamily: "Inter_400Regular",
        fontSize: 11.5,
        color: "#8D8B84",
        marginTop: 2,
    },

    erroCard: {
        backgroundColor: "#FCEEEE",
        borderWidth: 1,
        borderColor: "#F5C2C2",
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
        color: "#B44D4D",
    },

    botaoTentarNovamente: {
        alignSelf: "flex-start",
    },

    botaoTentarNovamenteTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#227dc3",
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
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 16,
        padding: 12,
        elevation: 1,
        shadowColor: "#000",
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
        color: "#64748B",
    },

    kpiValor: {
        fontFamily: "Inter_700Bold",
        fontSize: 24,
        color: "#2B2B29",
    },

    kpiSub: {
        fontFamily: "Inter_400Regular",
        fontSize: 11,
        color: "#8D8B84",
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
        color: "#227dc3",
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
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 8,
    },

    atalhoTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: "#2B2B29",
    },

    card: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 18,
        padding: 16,
        marginBottom: 14,
        elevation: 2,
        shadowColor: "#000",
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
        color: "#2B2B29",
    },

    linkCard: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: "#227dc3",
    },

    linhaComBorda: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: "#EFEEEA",
        gap: 8,
    },

    primeiraLinha: {
        borderTopWidth: 0,
        paddingTop: 4,
    },

    itemTexto: {
        fontFamily: "Inter_500Medium",
        fontSize: 13,
        color: "#2B2B29",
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
        backgroundColor: "#1769A9",
        paddingVertical: 12,
        paddingHorizontal: 18,
        borderRadius: 26,
        gap: 8,
        elevation: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
        zIndex: 99,
    },

    botaoFlutuanteTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 13.5,
        color: "#FFFFFF",
        fontWeight: "700",
    },
});