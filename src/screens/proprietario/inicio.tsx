import { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator,
    Image,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { AvisosCard } from "@/components/CardAvisos";
import { ModalBase } from "@/components/ModalBase";
import { ModalDetalhesAviso } from "@/components/ModalDetalhesAviso";
import { BotaoTema } from "@/components/SeletorTema";
import { adaptarCorTema, PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { useAuth } from "@/screens/auth/AuthContext";
import type { Aviso } from "@/services/avisoService";
import {
    getAvisosProprietario,
    getPainelProprietario,
    type CobrancaProprietario,
    type PainelProprietario,
    type SituacaoCobranca,
} from "@/services/proprietarioService";

function formatarMoeda(valor?: number | null) {
    return (valor ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarDataIso(dataIso?: string | null) {
    if (!dataIso) return "Não registrado";
    const partes = dataIso.split("T")[0].split("-");
    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return dataIso;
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

function statusCobrancaVisual(status: SituacaoCobranca, cores: PaletaTema, ehEscuro: boolean) {
    if (status === "pago") {
        return { texto: "Pago", cor: cores.sucesso, fundo: cores.sucessoFundo };
    }
    if (status === "atrasado") {
        return { texto: "Em atraso", cor: cores.erro, fundo: cores.erroFundo };
    }
    if (status === "cancelado") {
        return { texto: "Cancelado", cor: cores.neutroBadge, fundo: cores.neutroBadgeFundo };
    }
    return {
        texto: "A vencer",
        cor: cores.aviso,
        fundo: adaptarCorTema("#FFF6DF", ehEscuro),
    };
}

export default function InicioProprietario() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;

    const [dados, setDados] = useState<PainelProprietario | null>(null);
    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    const [cobrancaSelecionada, setCobrancaSelecionada] = useState<CobrancaProprietario | null>(null);
    const [avisoSelecionado, setAvisoSelecionado] = useState<Aviso | null>(null);

    const dadosRef = useRef<PainelProprietario | null>(null);
    dadosRef.current = dados;

    const carregarTudo = useCallback(
        async (isRefresh = false) => {
            if (!usuario?.condominioId) return;

            if (isRefresh) {
                setRefreshing(true);
            } else if (!dadosRef.current) {
                setLoading(true);
            }

            setErro(null);

            try {
                const [resPainel, resAvisos] = await Promise.all([
                    getPainelProprietario(usuario.condominioId, {
                        unidade_id: usuario.unidadeId,
                    }),
                    getAvisosProprietario(usuario.condominioId).catch(() => null),
                ]);

                setDados(resPainel);
                if (resAvisos) setAvisos(resAvisos);
            } catch (e) {
                console.error("Erro ao carregar painel do proprietário:", e);
                setErro("Não foi possível atualizar os dados da sua unidade.");
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [usuario?.condominioId, usuario?.unidadeId],
    );

    useFocusEffect(
        useCallback(() => {
            void carregarTudo(false);
        }, [carregarTudo]),
    );

    if (loading && !dados) {
        return (
            <View style={[styles.container, styles.loadingCentro]}>
                <ActivityIndicator size="large" color={cores.primaria} />
                <Text style={styles.loadingTexto}>Carregando painel do proprietário...</Text>
            </View>
        );
    }

    const primeiroNome = (usuario?.nome ?? "Proprietário").trim().split(" ")[0] || "Proprietário";
    const valorAtrasado = dados?.resumo.atrasado.valor ?? 0;
    const qtdAtrasado = dados?.resumo.atrasado.quantidade ?? 0;
    const valorPendente = dados?.resumo.pendente.valor ?? 0;
    const qtdPendente = dados?.resumo.pendente.quantidade ?? 0;
    const totalEmAberto = valorPendente + valorAtrasado;
    const qtdEmAberto = qtdPendente + qtdAtrasado;
    const totalUnidades = dados?.unidades.length ?? 0;
    const avisoFundoBadge = adaptarCorTema("#FFF6DF", ehEscuro);

    const badgeModal = cobrancaSelecionada
        ? statusCobrancaVisual(cobrancaSelecionada.status, cores, ehEscuro)
        : null;

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.container}
                contentContainerStyle={[
                    styles.conteudo,
                    { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40 },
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
                                {usuario?.condominioNome ?? "Condomínio"}
                            </Text>
                            <Text style={styles.dataTexto} numberOfLines={1}>
                                {formatarDataHoje()}
                            </Text>
                        </View>
                    </View>

                    {!ehDesktop && <BotaoTema compacto />}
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
                            onPress={() => router.push("/proprietario/financeiro?aba=condominio")}
                        >
                            <View style={styles.kpiTopo}>
                                <View
                                    style={[
                                        styles.kpiIcone,
                                        {
                                            backgroundColor:
                                                valorAtrasado > 0
                                                    ? cores.erroFundo
                                                    : totalEmAberto > 0
                                                      ? avisoFundoBadge
                                                      : cores.sucessoFundo,
                                        },
                                    ]}
                                >
                                    <Ionicons
                                        name="receipt-outline"
                                        size={16}
                                        color={
                                            valorAtrasado > 0
                                                ? cores.erro
                                                : totalEmAberto > 0
                                                  ? cores.aviso
                                                  : cores.sucesso
                                        }
                                    />
                                </View>
                                <Text style={styles.kpiLabel}>Em Aberto</Text>
                            </View>
                            <Text
                                style={[
                                    styles.kpiValor,
                                    {
                                        color:
                                            valorAtrasado > 0
                                                ? cores.erro
                                                : totalEmAberto > 0
                                                  ? cores.primaria
                                                  : cores.sucesso,
                                    },
                                ]}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                            >
                                {formatarMoeda(totalEmAberto)}
                            </Text>
                            <Text style={styles.kpiSub} numberOfLines={1}>
                                {qtdEmAberto} {qtdEmAberto === 1 ? "cobrança" : "cobranças"}
                            </Text>
                            <View style={styles.verDetalhesLinha}>
                                <Text style={styles.verDetalhes}>Ver finanças</Text>
                                <Ionicons name="chevron-forward" size={12} color={cores.primaria} />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.kpiCard}
                            activeOpacity={0.75}
                            onPress={() => router.push("/proprietario/financeiro?aba=condominio")}
                        >
                            <View style={styles.kpiTopo}>
                                <View
                                    style={[
                                        styles.kpiIcone,
                                        {
                                            backgroundColor:
                                                qtdAtrasado > 0 ? cores.erroFundo : cores.sucessoFundo,
                                        },
                                    ]}
                                >
                                    <Ionicons
                                        name={
                                            qtdAtrasado > 0
                                                ? "alert-circle-outline"
                                                : "checkmark-circle-outline"
                                        }
                                        size={16}
                                        color={qtdAtrasado > 0 ? cores.erro : cores.sucesso}
                                    />
                                </View>
                                <Text style={styles.kpiLabel}>Em Atraso</Text>
                            </View>
                            <Text
                                style={[
                                    styles.kpiValor,
                                    { color: qtdAtrasado > 0 ? cores.erro : cores.sucesso },
                                ]}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                            >
                                {formatarMoeda(valorAtrasado)}
                            </Text>
                            <Text style={styles.kpiSub} numberOfLines={1}>
                                {qtdAtrasado > 0
                                    ? `${qtdAtrasado} vencida(s)`
                                    : "nenhuma vencida"}
                            </Text>
                            <View style={styles.verDetalhesLinha}>
                                <Text style={styles.verDetalhes}>Consultar</Text>
                                <Ionicons name="chevron-forward" size={12} color={cores.primaria} />
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.kpiLinha}>
                        <TouchableOpacity
                            style={styles.kpiCard}
                            activeOpacity={0.75}
                            onPress={() => router.push("/proprietario/financeiro?aba=condominio")}
                        >
                            <View style={styles.kpiTopo}>
                                <View style={[styles.kpiIcone, { backgroundColor: avisoFundoBadge }]}>
                                    <Ionicons name="time-outline" size={16} color={cores.aviso} />
                                </View>
                                <Text style={styles.kpiLabel}>A Vencer</Text>
                            </View>
                            <Text
                                style={styles.kpiValor}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                            >
                                {formatarMoeda(valorPendente)}
                            </Text>
                            <Text style={styles.kpiSub} numberOfLines={1}>
                                {qtdPendente} {qtdPendente === 1 ? "lançamento" : "lançamentos"}
                            </Text>
                            <View style={styles.verDetalhesLinha}>
                                <Text style={styles.verDetalhes}>Ver cobranças</Text>
                                <Ionicons name="chevron-forward" size={12} color={cores.primaria} />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.kpiCard}
                            activeOpacity={0.75}
                            onPress={() => router.push("/proprietario/unidades")}
                        >
                            <View style={styles.kpiTopo}>
                                <View style={[styles.kpiIcone, { backgroundColor: cores.primariaFundo }]}>
                                    <Ionicons name="home-outline" size={16} color={cores.primaria} />
                                </View>
                                <Text style={styles.kpiLabel}>Minhas Unidades</Text>
                            </View>
                            <Text style={styles.kpiValor}>{totalUnidades}</Text>
                            <Text style={styles.kpiSub} numberOfLines={1}>
                                {totalUnidades === 1 ? "imóvel vinculado" : "imóveis vinculados"}
                            </Text>
                            <View style={styles.verDetalhesLinha}>
                                <Text style={styles.verDetalhes}>Ver unidades</Text>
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
                                rotulo: "A Receber",
                                icone: "arrow-up-circle-outline",
                                rota: "/proprietario/financeiro?aba=particulares",
                            },
                            {
                                rotulo: "Taxas do Condomínio",
                                icone: "business-outline",
                                rota: "/proprietario/financeiro?aba=condominio",
                            },
                            {
                                rotulo: "Minhas Unidades",
                                icone: "key-outline",
                                rota: "/proprietario/unidades",
                            },
                            {
                                rotulo: "Comunicação",
                                icone: "chatbubbles-outline",
                                rota: "/proprietario/comunicacao",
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

                {/* Card de Cobranças em Aberto */}
                <View style={styles.card}>
                    <View style={styles.cardHeaderLinha}>
                        <Text style={styles.cardTitulo}>Cobranças em Aberto</Text>
                        <TouchableOpacity
                            onPress={() => router.push("/proprietario/financeiro?aba=condominio")}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Text style={styles.linkCard}>Ver todas</Text>
                        </TouchableOpacity>
                    </View>

                    {!dados || dados.proximas.length === 0 ? (
                        <View style={styles.estadoVazio}>
                            <Ionicons
                                name="checkmark-circle-outline"
                                size={32}
                                color={cores.sucesso}
                            />
                            <Text style={styles.estadoVazioTitulo}>
                                Nenhuma cobrança em aberto
                            </Text>
                            <Text style={styles.estadoVazioSub}>
                                Não há cobranças pendentes ou atrasadas para a unidade selecionada.
                            </Text>
                        </View>
                    ) : (
                        dados.proximas.map((item, indice) => {
                            const badge = statusCobrancaVisual(item.status, cores, ehEscuro);
                            return (
                                <TouchableOpacity
                                    key={item.id}
                                    style={[
                                        styles.linhaComBorda,
                                        indice === 0 && styles.primeiraLinha,
                                    ]}
                                    activeOpacity={0.7}
                                    onPress={() => setCobrancaSelecionada(item)}
                                >
                                    <View style={styles.itemEsquerda}>
                                        <View style={styles.itemIcone}>
                                            <Ionicons
                                                name="receipt-outline"
                                                size={18}
                                                color={cores.primaria}
                                            />
                                        </View>
                                        <View style={styles.itemInfo}>
                                            <Text style={styles.itemTitulo} numberOfLines={1}>
                                                {item.categoria}
                                            </Text>
                                            <Text style={styles.itemSub} numberOfLines={1}>
                                                Bloco {item.bloco} · Unid. {item.unidade} · Vence{" "}
                                                {formatarDataIso(item.data_vencimento)}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.itemDireita}>
                                        <Text style={styles.valorLinha}>
                                            {formatarMoeda(item.valor)}
                                        </Text>
                                        <View
                                            style={[styles.badge, { backgroundColor: badge.fundo }]}
                                        >
                                            <Text style={[styles.badgeTexto, { color: badge.cor }]}>
                                                {badge.texto}
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            );
                        })
                    )}
                </View>

                {/* Avisos Publicados (reutiliza AvisosCard do síndico) */}
                <AvisosCard
                    avisos={avisos.slice(0, 3)}
                    onVerMais={() => router.push("/proprietario/comunicacao")}
                    textoVerMais="Ver mural"
                    onSelecionarAviso={(item) => setAvisoSelecionado(item)}
                />
            </ScrollView>

            {/* Modal de Detalhes da Cobrança */}
            <ModalBase
                visivel={cobrancaSelecionada !== null}
                onFechar={() => setCobrancaSelecionada(null)}
                titulo="Detalhes da Cobrança"
                subtitulo={
                    cobrancaSelecionada
                        ? `Bloco ${cobrancaSelecionada.bloco} · Unidade ${cobrancaSelecionada.unidade}`
                        : undefined
                }
                icone="receipt-outline"
                textoCancelar="Fechar"
            >
                {cobrancaSelecionada && badgeModal && (
                    <View style={styles.modalConteudo}>
                        <View style={styles.modalValorCard}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.modalRotulo}>
                                    {cobrancaSelecionada.categoria}
                                </Text>
                                <Text style={styles.modalValor}>
                                    {formatarMoeda(cobrancaSelecionada.valor)}
                                </Text>
                            </View>
                            <View style={[styles.badge, { backgroundColor: badgeModal.fundo }]}>
                                <Text style={[styles.badgeTexto, { color: badgeModal.cor }]}>
                                    {badgeModal.texto}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.modalLinha}>
                            <Text style={styles.modalRotulo}>Unidade</Text>
                            <Text style={styles.modalDado}>
                                Bloco {cobrancaSelecionada.bloco} · Unid.{" "}
                                {cobrancaSelecionada.unidade}
                            </Text>
                        </View>

                        <View style={styles.modalLinha}>
                            <Text style={styles.modalRotulo}>Vencimento</Text>
                            <Text style={styles.modalDado}>
                                {formatarDataIso(cobrancaSelecionada.data_vencimento)}
                            </Text>
                        </View>

                        <View style={styles.modalLinha}>
                            <Text style={styles.modalRotulo}>Pagamento registrado</Text>
                            <Text style={styles.modalDado}>
                                {formatarDataIso(cobrancaSelecionada.data_pagamento)}
                            </Text>
                        </View>

                        <Text style={styles.modalNota}>
                            Os pagamentos das taxas condominiais são registrados pela gestão do
                            condomínio. Esta tela é apenas para consulta.
                        </Text>
                    </View>
                )}
            </ModalBase>

            {/* Modal de Detalhes do Aviso */}
            <ModalDetalhesAviso
                aviso={avisoSelecionado}
                visivel={avisoSelecionado !== null}
                onFechar={() => setAvisoSelecionado(null)}
            />
        </View>
    );
}

const criarEstilos = (cores: PaletaTema) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
        },
        loadingCentro: {
            justifyContent: "center",
            alignItems: "center",
            gap: 12,
        },
        loadingTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13.5,
            color: cores.textoSuave,
        },
        conteudo: {
            paddingHorizontal: 16,
        },
        header: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
        },
        headerInfo: {
            flex: 1,
            minWidth: 0,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
        },
        logoHeader: {
            width: 40,
            height: 40,
            borderRadius: 10,
        },
        headerText: {
            flex: 1,
            minWidth: 0,
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 22,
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
            marginTop: 1,
        },
        erroCard: {
            backgroundColor: cores.erroFundoSuave,
            borderWidth: 1,
            borderColor: cores.erroBorda,
            borderRadius: 14,
            padding: 12,
            marginBottom: 14,
            gap: 10,
        },
        erroLinha: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
        },
        erroTexto: {
            flex: 1,
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.erro,
        },
        botaoTentarNovamente: {
            alignSelf: "flex-start",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.erroBorda,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 6,
        },
        botaoTentarNovamenteTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.erro,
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
            padding: 14,
            elevation: 2,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
        },
        kpiTopo: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 8,
        },
        kpiIcone: {
            width: 30,
            height: 30,
            borderRadius: 9,
            alignItems: "center",
            justifyContent: "center",
        },
        kpiLabel: {
            flex: 1,
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.textoSuave,
        },
        kpiValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 20,
            color: cores.texto,
        },
        kpiSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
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
            paddingHorizontal: 13,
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
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 11,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
            gap: 10,
        },
        primeiraLinha: {
            borderTopWidth: 0,
            paddingTop: 4,
        },
        itemEsquerda: {
            flex: 1,
            minWidth: 0,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
        },
        itemIcone: {
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: cores.primariaFundo,
            alignItems: "center",
            justifyContent: "center",
        },
        itemInfo: {
            flex: 1,
            minWidth: 0,
        },
        itemTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
            marginBottom: 2,
        },
        itemSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
        },
        itemDireita: {
            alignItems: "flex-end",
            gap: 4,
        },
        valorLinha: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
            color: cores.texto,
        },
        badge: {
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 6,
        },
        badgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 10.5,
        },
        estadoVazio: {
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 24,
            gap: 6,
        },
        estadoVazioTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13.5,
            color: cores.texto,
        },
        estadoVazioSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            textAlign: "center",
            paddingHorizontal: 16,
        },
        modalConteudo: {
            gap: 10,
        },
        modalValorCard: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.bordaSutil,
            borderRadius: 12,
            padding: 14,
            marginBottom: 4,
            gap: 10,
        },
        modalValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 22,
            color: cores.texto,
            marginTop: 2,
        },
        modalLinha: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            paddingVertical: 8,
            borderBottomWidth: 1,
            borderBottomColor: cores.bordaSutil,
        },
        modalRotulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.textoSuave,
            flexShrink: 0,
        },
        modalDado: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
            flex: 1,
            textAlign: "right",
        },
        modalNota: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            lineHeight: 18,
            marginTop: 4,
        },
    });
