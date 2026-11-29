import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AvisosCard } from "@/components/CardAvisos";
import { CardEnquetes } from "@/components/CardEnquetes";
import { ModalDetalhesAviso } from "@/components/modals/ModalDetalhesAviso";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { useAuth } from "@/screens/auth/AuthContext";
import type { Aviso } from "@/services/avisoService";
import type { EnqueteItem } from "@/services/enqueteService";
import {
    getAvisosProprietario,
    getEnquetesProprietario,
    votarComoProprietario,
} from "@/services/proprietarioService";

export default function ComunicacaoProprietario() {
    const insets = useSafeAreaInsets();
    const { usuario } = useAuth();
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;

    const condominio = usuario?.condominioId;

    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const [enquetes, setEnquetes] = useState<EnqueteItem[]>([]);
    const [loadingAvisos, setLoadingAvisos] = useState(true);
    const [loadingEnquetes, setLoadingEnquetes] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const [avisoSelecionado, setAvisoSelecionado] = useState<Aviso | null>(null);

    const carregarAvisos = useCallback(async () => {
        if (!condominio) {
            setLoadingAvisos(false);
            return;
        }
        try {
            const lista = await getAvisosProprietario(condominio);
            setAvisos(lista || []);
        } catch (e) {
            console.error("Erro ao buscar avisos do proprietário:", e);
            setErro("Não foi possível carregar os avisos do condomínio.");
        } finally {
            setLoadingAvisos(false);
        }
    }, [condominio]);

    const carregarEnquetes = useCallback(async () => {
        if (!condominio) {
            setLoadingEnquetes(false);
            return;
        }
        try {
            const lista = await getEnquetesProprietario(condominio);
            setEnquetes(lista || []);
        } catch (e) {
            console.error("Erro ao buscar enquetes do proprietário:", e);
            setErro("Não foi possível carregar as enquetes do condomínio.");
        } finally {
            setLoadingEnquetes(false);
        }
    }, [condominio]);

    useEffect(() => {
        setErro(null);
        void carregarAvisos();
        void carregarEnquetes();
    }, [carregarAvisos, carregarEnquetes]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        setErro(null);
        await Promise.all([carregarAvisos(), carregarEnquetes()]);
        setRefreshing(false);
    }, [carregarAvisos, carregarEnquetes]);

    async function handleVotarEnquete(enqueteId: string, opcaoId: string) {
        try {
            await votarComoProprietario(enqueteId, opcaoId);
        } catch (e) {
            const falha = e as { response?: { data?: { erro?: string } } };
            throw new Error(
                falha.response?.data?.erro ?? "Não foi possível registrar seu voto.",
            );
        }
        await carregarEnquetes();
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={[
                styles.conteudo,
                { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40 },
            ]}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => void onRefresh()}
                    colors={[cores.primaria]}
                    tintColor={cores.primaria}
                />
            }
        >
            <View style={styles.header}>
                <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.titulo}>Comunicação</Text>
                    <Text style={styles.subtitulo}>Avisos, enquetes e comunicados</Text>
                </View>
                {!ehDesktop && <BotaoTema compacto />}
            </View>

            {erro ? (
                <View accessibilityRole="alert" style={styles.erroBanner}>
                    <Ionicons name="alert-circle-outline" size={18} color={cores.erro} />
                    <Text style={styles.erroTexto}>{erro}</Text>
                </View>
            ) : null}

            {loadingAvisos ? (
                <ActivityIndicator
                    size="small"
                    color={cores.primaria}
                    style={{ marginVertical: 16 }}
                />
            ) : (
                <AvisosCard
                    avisos={avisos}
                    onSelecionarAviso={(item) => setAvisoSelecionado(item)}
                />
            )}

            <CardEnquetes
                enquetes={enquetes}
                loading={loadingEnquetes}
                onVotar={handleVotarEnquete}
            />

            <ModalDetalhesAviso
                visivel={avisoSelecionado !== null}
                aviso={avisoSelecionado}
                onFechar={() => setAvisoSelecionado(null)}
            />
        </ScrollView>
    );
}

const criarEstilos = (cores: PaletaTema) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
        },
        conteudo: {
            padding: 16,
        },
        header: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 24,
            fontWeight: "800",
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.textoSuave,
            marginTop: 2,
        },
        erroBanner: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: cores.erroFundoSuave,
            borderWidth: 1,
            borderColor: cores.erroBorda,
            borderRadius: 12,
            padding: 12,
            marginBottom: 14,
        },
        erroTexto: {
            flex: 1,
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.erro,
        },
    });
