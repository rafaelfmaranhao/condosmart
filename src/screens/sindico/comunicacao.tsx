import { 
    ScrollView,
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    Platform,
    useWindowDimensions
} from "react-native"
import { useState, useEffect, useCallback } from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { ButtonAviso } from "@/components/ButtonAviso"
import { ButtonEnquete } from "@/components/ButtonEnquete"
import { AvisosCard } from "@/components/CardAvisos"
import { CardEnquetes } from "@/components/CardEnquetes"
import ModalAvisoComponent from "@/components/modals/ModalNovoAviso"
import { ModalDetalhesAviso } from "@/components/modals/ModalDetalhesAviso"
import { ModalNovaEnquete } from "@/components/modals/ModalNovaEnquete"
import { BotaoTema } from "@/components/SeletorTema"
import { PaletaTema } from "@/constants/theme"
import { useEstilos, useTema } from "@/contexts/ThemeContext"
import { useAuth } from "../auth/AuthContext"
import { listarAviso, deletarAviso, Aviso } from "@/services/avisoService"
import { listarEnquetes, votarEnquete, deletarEnquete, EnqueteItem } from "@/services/enqueteService"

export default function ComunicacaoScreen(){
    const insets = useSafeAreaInsets()
    const { usuario } = useAuth()
    const { cores } = useTema()
    const styles = useEstilos(criarEstilos)
    const { width } = useWindowDimensions()
    const ehDesktop = Platform.OS === "web" && width >= 768
    const [avisos, setAvisos] = useState<Aviso[]>([])
    const [enquetes, setEnquetes] = useState<EnqueteItem[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [loadingEnquetes, setLoadingEnquetes] = useState<boolean>(true)
    const [refreshing, setRefreshing] = useState<boolean>(false)
    const [modalAvisoVisivel, setModalAvisoVisivel] = useState<boolean>(false)
    const [modalEnqueteVisivel, setModalEnqueteVisivel] = useState<boolean>(false)
    const [avisoSelecionado, setAvisoSelecionado] = useState<Aviso | null>(null)

    async function carregarAvisos() {
        if (!usuario?.condominioId) {
            setLoading(false);
            return;
        }
        try {
            const lista = await listarAviso(usuario.condominioId);
            setAvisos(lista || []);
        } catch (e) {
            console.error('Erro ao buscar avisos no backend:', e);
        } finally {
            setLoading(false);
        }
    }

    async function carregarEnquetes() {
        if (!usuario?.condominioId) {
            setLoadingEnquetes(false);
            return;
        }
        try {
            const lista = await listarEnquetes(usuario.condominioId);
            setEnquetes(lista || []);
        } catch (e) {
            console.error('Erro ao buscar enquetes no backend:', e);
        } finally {
            setLoadingEnquetes(false);
        }
    }

    useEffect(() => {
        carregarAvisos();
        carregarEnquetes();
    }, [usuario?.condominioId]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await Promise.all([carregarAvisos(), carregarEnquetes()]);
        setRefreshing(false);
    }, [usuario?.condominioId]);

    function handleSelecionarAviso(aviso: Aviso) {
        setAvisoSelecionado(aviso);
    }

    async function confirmarExclusaoAviso(id: string) {
        try {
            await deletarAviso(id);
            setAvisoSelecionado(null);
            await carregarAvisos();
        } catch (error: any) {
            console.error('Erro ao apagar aviso:', error);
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

    return (
        <ScrollView 
            style={styles.container} 
            contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + 12 }]}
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
                    <Text style={styles.titulo}>
                        Comunicação
                    </Text>
                    <Text style={styles.subtitulo}>
                        Avisos, enquetes e comunicados
                    </Text>
                </View>
                {!ehDesktop && <BotaoTema compacto />}
            </View>
            <View style={[styles.containerButton, { marginTop: 16, marginBottom: 22 }]}>
                <ButtonAviso onPress={() => setModalAvisoVisivel(true)} />
                <ButtonEnquete onPress={() => setModalEnqueteVisivel(true)} />
            </View>
            {loading ? (
                <ActivityIndicator size="small" color={cores.primaria} style={{ marginVertical: 16 }} />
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
        </ScrollView>
    )
}

const criarEstilos = (cores: PaletaTema) =>
    StyleSheet.create({
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
        },
        containerButton: {
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 5,
            padding: 10,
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
            fontFamily: 'Inter_700Bold',
            fontSize: 24,
            fontWeight: '800',
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: 'Inter_400Regular',
            fontSize: 12.5,
            color: cores.textoSuave,
            marginTop: 2,
        },
    })