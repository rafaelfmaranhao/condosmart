import {
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    Platform,
    useWindowDimensions,
} from "react-native";
import { useState, useCallback } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { AbasSegmentadas } from "@/components/AbasSegmentadas";
import { ButtonAviso } from "@/components/ButtonAviso";
import { ButtonEnquete } from "@/components/ButtonEnquete";
import { AvisosCard } from "@/components/CardAvisos";
import { CardEnquetes } from "@/components/CardEnquetes";
import ModalAvisoComponent from "@/components/modals/ModalNovoAviso";
import { ModalDetalhesAviso } from "@/components/modals/ModalDetalhesAviso";
import { ModalNovaEnquete } from "@/components/modals/ModalNovaEnquete";
import { ModalResponderOcorrencia } from "@/components/modals/ModalResponderOcorrencia";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { useAuth } from "../auth/AuthContext";
import { listarAviso, deletarAviso, Aviso } from "@/services/avisoService";
import { listarEnquetes, votarEnquete, deletarEnquete, EnqueteItem } from "@/services/enqueteService";
import {
    listarOcorrenciasCondominio,
    OcorrenciaItem,
    ROTULO_CATEGORIA_OCORRENCIA,
    StatusOcorrencia,
} from "@/services/ocorrenciaService";

type AbaComunicacao = "todos" | "mural" | "ocorrencias";
type FiltroStatusOcorrencia = "todas" | "aberta" | "em_analise" | "resolvida";

function obterStatusConfig(
    cores: PaletaTema,
    ehEscuro: boolean
): Record<StatusOcorrencia, { label: string; bg: string; color: string }> {
    return {
        aberta: {
            label: "Aberta",
            bg: ehEscuro ? cores.avisoFundo : "#FFF7E6",
            color: ehEscuro ? cores.aviso : "#D39F3E",
        },
        em_analise: {
            label: "Em Análise",
            bg: cores.primariaFundo,
            color: cores.primaria,
        },
        resolvida: {
            label: "Resolvida",
            bg: ehEscuro ? cores.sucessoFundo : "#E6F9F0",
            color: ehEscuro ? cores.sucesso : "#10B981",
        },
        arquivada: {
            label: "Arquivada",
            bg: ehEscuro ? cores.neutroBadgeFundo : "#F1F5F9",
            color: ehEscuro ? cores.neutroBadge : "#64748B",
        },
    };
}

function formatarDataCurta(dataStr?: string | null) {
    if (!dataStr) return "";
    try {
        return new Date(dataStr).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
    } catch {
        return "";
    }
}

export default function ComunicacaoScreen() {
    const insets = useSafeAreaInsets();
    const { usuario } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const statusConfig = obterStatusConfig(cores, ehEscuro);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;

    const [abaAtiva, setAbaAtiva] = useState<AbaComunicacao>("todos");
    const [filtroOcorrencia, setFiltroOcorrencia] = useState<FiltroStatusOcorrencia>("todas");

    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const [enquetes, setEnquetes] = useState<EnqueteItem[]>([]);
    const [ocorrencias, setOcorrencias] = useState<OcorrenciaItem[]>([]);

    const [loading, setLoading] = useState<boolean>(true);
    const [loadingEnquetes, setLoadingEnquetes] = useState<boolean>(true);
    const [loadingOcorrencias, setLoadingOcorrencias] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);

    const [modalAvisoVisivel, setModalAvisoVisivel] = useState<boolean>(false);
    const [modalEnqueteVisivel, setModalEnqueteVisivel] = useState<boolean>(false);
    const [avisoSelecionado, setAvisoSelecionado] = useState<Aviso | null>(null);
    const [ocorrenciaSelecionada, setOcorrenciaSelecionada] = useState<OcorrenciaItem | null>(null);

    const carregarAvisos = useCallback(async () => {
        if (!usuario?.condominioId) {
            setLoading(false);
            return;
        }
        try {
            const lista = await listarAviso(usuario.condominioId);
            setAvisos(lista || []);
        } catch (e) {
            console.error("Erro ao buscar avisos no backend:", e);
        } finally {
            setLoading(false);
        }
    }, [usuario?.condominioId]);

    const carregarEnquetes = useCallback(async () => {
        if (!usuario?.condominioId) {
            setLoadingEnquetes(false);
            return;
        }
        try {
            const lista = await listarEnquetes(usuario.condominioId);
            setEnquetes(lista || []);
        } catch (e) {
            console.error("Erro ao buscar enquetes no backend:", e);
        } finally {
            setLoadingEnquetes(false);
        }
    }, [usuario?.condominioId]);

    const carregarOcorrencias = useCallback(async () => {
        if (!usuario?.condominioId) {
            setLoadingOcorrencias(false);
            return;
        }
        try {
            const lista = await listarOcorrenciasCondominio(usuario.condominioId);
            setOcorrencias(lista || []);
        } catch (e) {
            console.error("Erro ao buscar ocorrências no backend:", e);
        } finally {
            setLoadingOcorrencias(false);
        }
    }, [usuario?.condominioId]);

    useFocusEffect(
        useCallback(() => {
            void Promise.all([
                carregarAvisos(),
                carregarEnquetes(),
                carregarOcorrencias(),
            ]);
        }, [carregarAvisos, carregarEnquetes, carregarOcorrencias])
    );

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await Promise.all([
            carregarAvisos(),
            carregarEnquetes(),
            carregarOcorrencias(),
        ]);
        setRefreshing(false);
    }, [carregarAvisos, carregarEnquetes, carregarOcorrencias]);

    function handleSelecionarAviso(aviso: Aviso) {
        setAvisoSelecionado(aviso);
    }

    async function confirmarExclusaoAviso(id: string) {
        try {
            await deletarAviso(id);
            setAvisoSelecionado(null);
            await carregarAvisos();
        } catch (error: any) {
            console.error("Erro ao apagar aviso:", error);
            throw error;
        }
    }

    async function handleVotarEnquete(enqueteId: string, opcaoId: string) {
        await votarEnquete(enqueteId, opcaoId);
        await carregarEnquetes();
    }

    async function handleDeletarEnquete(enqueteId: string) {
        await deletarEnquete(enqueteId);
        await carregarEnquetes();
    }

    const qtdOcorrenciasPendentes = ocorrencias.filter(
        (o) => o.status === "aberta" || o.status === "em_analise"
    ).length;

    const ocorrenciasFiltradas = ocorrencias.filter((o) => {
        if (filtroOcorrencia === "todas") return true;
        return o.status === filtroOcorrencia;
    });

    const exibirMural = abaAtiva === "todos" || abaAtiva === "mural";
    const exibirOcorrencias = abaAtiva === "todos" || abaAtiva === "ocorrencias";

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + 12 }]}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={[cores.primaria]}
                    tintColor={cores.primaria}
                />
            }
        >
            <View style={styles.header}>
                <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.titulo}>Comunicação</Text>
                    <Text style={styles.subtitulo}>
                        Avisos, enquetes e reclamações dos moradores
                    </Text>
                </View>
                {!ehDesktop && <BotaoTema compacto />}
            </View>

            <AbasSegmentadas
                abas={[
                    { id: "todos", titulo: "Todos", icone: "grid-outline" },
                    { id: "mural", titulo: "Mural", icone: "megaphone-outline" },
                    {
                        id: "ocorrencias",
                        titulo: "Reclamações",
                        icone: "chatbox-ellipses-outline",
                        badge: qtdOcorrenciasPendentes,
                    },
                ]}
                ativa={abaAtiva}
                aoSelecionar={setAbaAtiva}
                style={styles.abas}
            />

            {exibirMural && (
                <>
                    <View style={styles.containerButton}>
                        <ButtonAviso onPress={() => setModalAvisoVisivel(true)} />
                        <ButtonEnquete onPress={() => setModalEnqueteVisivel(true)} />
                    </View>

                    {loading ? (
                        <ActivityIndicator
                            size="small"
                            color={cores.primaria}
                            style={{ marginVertical: 16 }}
                        />
                    ) : (
                        <AvisosCard
                            avisos={avisos}
                            onSelecionarAviso={handleSelecionarAviso}
                        />
                    )}

                    {/* Seção de Enquetes e Votações */}
                    <CardEnquetes
                        enquetes={enquetes}
                        loading={loadingEnquetes}
                        onVotar={handleVotarEnquete}
                        onDeletar={handleDeletarEnquete}
                    />
                </>
            )}

            {exibirOcorrencias && (
                <View style={styles.secaoCard}>
                    <View style={styles.headerSecao}>
                        <View style={styles.tituloSecaoRow}>
                            <Ionicons
                                name="chatbox-ellipses"
                                size={18}
                                color={ehEscuro ? cores.aviso : "#D39F3E"}
                            />
                            <Text style={styles.tituloSecao}>Reclamações / Ocorrências</Text>
                        </View>
                        <Text style={styles.subtituloSecao}>
                            {ocorrencias.length}{" "}
                            {ocorrencias.length === 1 ? "registro" : "registros"}
                        </Text>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.filtrosScroll}
                        contentContainerStyle={styles.filtrosLinha}
                    >
                        {(
                            [
                                { id: "todas", label: `Todas (${ocorrencias.length})` },
                                {
                                    id: "aberta",
                                    label: `Abertas (${ocorrencias.filter((o) => o.status === "aberta").length})`,
                                },
                                {
                                    id: "em_analise",
                                    label: `Em Análise (${ocorrencias.filter((o) => o.status === "em_analise").length})`,
                                },
                                {
                                    id: "resolvida",
                                    label: `Resolvidas (${ocorrencias.filter((o) => o.status === "resolvida").length})`,
                                },
                            ] as const
                        ).map((chip) => {
                            const ativo = filtroOcorrencia === chip.id;
                            return (
                                <TouchableOpacity
                                    key={chip.id}
                                    style={[styles.filtroChip, ativo && styles.filtroChipAtivo]}
                                    onPress={() => setFiltroOcorrencia(chip.id)}
                                    activeOpacity={0.75}
                                >
                                    <Text
                                        style={[
                                            styles.filtroChipTexto,
                                            ativo && styles.filtroChipTextoAtivo,
                                        ]}
                                    >
                                        {chip.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    {loadingOcorrencias ? (
                        <ActivityIndicator
                            size="small"
                            color={cores.primaria}
                            style={{ marginVertical: 20 }}
                        />
                    ) : ocorrenciasFiltradas.length === 0 ? (
                        <View style={styles.vazioContainer}>
                            <Ionicons
                                name="checkmark-done-circle-outline"
                                size={32}
                                color={cores.bordaForte}
                            />
                            <Text style={styles.vazioTexto}>
                                Nenhuma reclamação encontrada neste filtro.
                            </Text>
                        </View>
                    ) : (
                        <View style={{ gap: 12 }}>
                            {ocorrenciasFiltradas.map((item) => {
                                const badge = statusConfig[item.status] || statusConfig.aberta;
                                const origem = [
                                    item.autor_nome || "Morador",
                                    item.unidade
                                        ? `${item.bloco ? `${item.bloco} • ` : ""}Unid. ${item.unidade}`
                                        : null,
                                ]
                                    .filter(Boolean)
                                    .join(" — ");

                                return (
                                    <TouchableOpacity
                                        key={item.id}
                                        style={styles.ocorrenciaItem}
                                        onPress={() => setOcorrenciaSelecionada(item)}
                                        activeOpacity={0.75}
                                    >
                                        <View style={styles.ocorrenciaTopo}>
                                            <Text style={styles.ocorrenciaCategoria}>
                                                {(ROTULO_CATEGORIA_OCORRENCIA[item.categoria] || item.categoria).toUpperCase()}
                                            </Text>
                                            <View
                                                style={[
                                                    styles.statusBadge,
                                                    { backgroundColor: badge.bg },
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        styles.statusBadgeTexto,
                                                        { color: badge.color },
                                                    ]}
                                                >
                                                    {badge.label}
                                                </Text>
                                            </View>
                                        </View>

                                        <Text style={styles.ocorrenciaTitulo}>{item.titulo}</Text>
                                        <Text style={styles.ocorrenciaOrigem}>{origem}</Text>
                                        <Text
                                            style={styles.ocorrenciaDescricao}
                                            numberOfLines={3}
                                        >
                                            {item.descricao}
                                        </Text>

                                        {item.resposta_sindico ? (
                                            <View style={styles.respostaBox}>
                                                <Text style={styles.respostaLabel}>
                                                    Resposta da Administração:
                                                </Text>
                                                <Text style={styles.respostaTexto}>
                                                    {item.resposta_sindico}
                                                </Text>
                                            </View>
                                        ) : null}

                                        <View style={styles.ocorrenciaRodape}>
                                            <Text style={styles.ocorrenciaData}>
                                                Registrada em {formatarDataCurta(item.criado_em)}
                                            </Text>
                                            <View style={styles.acaoResponderRow}>
                                                <Text style={styles.acaoResponderTexto}>
                                                    Atualizar status
                                                </Text>
                                                <Ionicons
                                                    name="chevron-forward"
                                                    size={14}
                                                    color={cores.primaria}
                                                />
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    )}
                </View>
            )}

            {/* Modal para criar novo aviso */}
            {usuario?.condominioId && (
                <ModalAvisoComponent
                    visivel={modalAvisoVisivel}
                    condominioId={usuario.condominioId as string}
                    onFechar={() => setModalAvisoVisivel(false)}
                    onSucesso={() => carregarAvisos()}
                />
            )}

            {/* Modal para criar nova enquete */}
            {usuario?.condominioId && (
                <ModalNovaEnquete
                    visivel={modalEnqueteVisivel}
                    condominioId={usuario.condominioId as string}
                    onFechar={() => setModalEnqueteVisivel(false)}
                    onSucesso={() => carregarEnquetes()}
                />
            )}

            {/* Modal para visualizar detalhes e excluir aviso selecionado */}
            <ModalDetalhesAviso
                visivel={!!avisoSelecionado}
                aviso={avisoSelecionado}
                onFechar={() => setAvisoSelecionado(null)}
                onExcluir={confirmarExclusaoAviso}
            />

            {/* Modal para atualizar status e responder ocorrência */}
            <ModalResponderOcorrencia
                visivel={!!ocorrenciaSelecionada}
                ocorrencia={ocorrenciaSelecionada}
                onFechar={() => setOcorrenciaSelecionada(null)}
                onSucesso={() => void carregarOcorrencias()}
            />
        </ScrollView>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        header: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 14,
        },
        abas: {
            marginBottom: 16,
        },
        containerButton: {
            justifyContent: "center",
            flexDirection: "row",
            gap: 8,
            marginBottom: 16,
        },
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
        },
        conteudo: {
            padding: 16,
            paddingBottom: 40,
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 24,
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.textoSuave,
            marginTop: 2,
        },
        secaoCard: {
            backgroundColor: cores.superficie,
            borderRadius: 18,
            padding: 16,
            borderWidth: 1,
            borderColor: cores.borda,
            marginTop: 4,
            elevation: 2,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: ehEscuro ? 0.25 : 0.05,
            shadowRadius: 3,
        },
        headerSecao: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 12,
        },
        tituloSecaoRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
        },
        tituloSecao: {
            fontFamily: "Inter_700Bold",
            fontSize: 15,
            color: cores.texto,
        },
        subtituloSecao: {
            fontFamily: "Inter_500Medium",
            fontSize: 12,
            color: cores.textoSuave,
        },
        filtrosScroll: {
            marginBottom: 14,
        },
        filtrosLinha: {
            flexDirection: "row",
            gap: 8,
        },
        filtroChip: {
            paddingHorizontal: 11,
            paddingVertical: 6,
            borderRadius: 16,
            backgroundColor: cores.chipFundo,
            borderWidth: 1,
            borderColor: cores.borda,
        },
        filtroChipAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        filtroChipTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.textoSecundario,
        },
        filtroChipTextoAtivo: {
            color: cores.branco,
        },
        vazioContainer: {
            alignItems: "center",
            paddingVertical: 24,
            gap: 8,
        },
        vazioTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            color: cores.textoSuave,
            textAlign: "center",
        },
        ocorrenciaItem: {
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.bordaSutil,
            borderRadius: 14,
            padding: 14,
        },
        ocorrenciaTopo: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 6,
        },
        ocorrenciaCategoria: {
            fontFamily: "Inter_700Bold",
            fontSize: 11,
            color: cores.primaria,
            letterSpacing: 0.4,
        },
        statusBadge: {
            paddingHorizontal: 9,
            paddingVertical: 3,
            borderRadius: 12,
        },
        statusBadgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
        },
        ocorrenciaTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 14.5,
            color: cores.texto,
        },
        ocorrenciaOrigem: {
            fontFamily: "Inter_500Medium",
            fontSize: 12,
            color: cores.textoSecundario,
            marginTop: 2,
        },
        ocorrenciaDescricao: {
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.textoSecundario,
            lineHeight: 19,
            marginTop: 6,
        },
        respostaBox: {
            marginTop: 10,
            backgroundColor: cores.primariaFundo,
            borderLeftWidth: 3,
            borderLeftColor: cores.primaria,
            borderRadius: 8,
            padding: 10,
        },
        respostaLabel: {
            fontFamily: "Inter_700Bold",
            fontSize: 11.5,
            color: cores.primaria,
            marginBottom: 2,
        },
        respostaTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.texto,
            lineHeight: 18,
        },
        ocorrenciaRodape: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 10,
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },
        ocorrenciaData: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
        },
        acaoResponderRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 2,
        },
        acaoResponderTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.primaria,
        },
    });
