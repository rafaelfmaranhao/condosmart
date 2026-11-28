import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { isAxiosError } from "axios";
import { ModalBase, useModalFormStyles } from "@/components/ModalBase";
import { BotaoTema } from "@/components/SeletorTema";
import { adaptarCorTema, PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { useAuth } from "@/screens/auth/AuthContext";
import {
    buscarResponsaveis,
    cancelarParticular,
    confirmarRecebimento,
    lancarParticular,
    listarParticulares,
    type OpcoesLancamento,
    type Particular,
} from "@/services/cobrancaParticularService";
import {
    getPainelProprietario,
    type CobrancaProprietario,
    type PainelProprietario,
    type SituacaoCobranca,
} from "@/services/proprietarioService";

const NOMES_MESES = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const FORMAS_PAGAMENTO = {
    pix: "Pix",
    transferencia: "Transferência",
    dinheiro: "Dinheiro",
    outro: "Outro",
} as const;

type AbaFinanceiro = "particulares" | "condominio";
type FiltroStatusParticular = "todos" | "abertas" | "atrasada" | "paga" | "cancelada";
type AcaoParticular =
    | { tipo: "nova"; opcoes: OpcoesLancamento }
    | { tipo: "baixa" | "cancelamento"; item: Particular };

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

function formatarDataBrInput(texto: string) {
    const digitos = texto.replace(/\D/g, "").slice(0, 8);
    if (digitos.length <= 2) return digitos;
    if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
    return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

function hojeBr() {
    const agora = new Date();
    const d = String(agora.getDate()).padStart(2, "0");
    const m = String(agora.getMonth() + 1).padStart(2, "0");
    return `${d}/${m}/${agora.getFullYear()}`;
}

function paraISO(valor: string) {
    return valor.trim().split("/").reverse().join("-");
}

function mensagemErro(e: unknown) {
    return isAxiosError(e) && typeof e.response?.data?.erro === "string"
        ? e.response.data.erro
        : "Não foi possível concluir. Confira sua conexão e tente novamente.";
}

function statusParticularVisual(status: Particular["status"], cores: PaletaTema) {
    if (status === "paga") {
        return { texto: "Paga", cor: cores.sucesso, fundo: cores.sucessoFundo };
    }
    if (status === "atrasada") {
        return { texto: "Em atraso", cor: cores.erro, fundo: cores.erroFundo };
    }
    if (status === "cancelada") {
        return { texto: "Cancelada", cor: cores.neutroBadge, fundo: cores.neutroBadgeFundo };
    }
    return { texto: "Em aberto", cor: cores.aviso, fundo: cores.avisoFundo };
}

function statusCondominioVisual(status: SituacaoCobranca, cores: PaletaTema, ehEscuro: boolean) {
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

function ModalFormularioParticular({
    acao,
    vinculo,
    onFechar,
    onSalvo,
}: {
    acao: AcaoParticular;
    vinculo?: string;
    onFechar: () => void;
    onSalvo: () => void;
}) {
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
    const formStyles = useModalFormStyles();

    const [descricao, setDescricao] = useState("");
    const [valor, setValor] = useState("");
    const [dia, setDia] = useState(() => (acao.tipo === "baixa" ? hojeBr() : ""));
    const [referencia, setReferencia] = useState("");
    const [observacao, setObservacao] = useState("");
    const [escolha, setEscolha] = useState(() =>
        acao.tipo === "nova" && acao.opcoes.moradores.length === 1
            ? acao.opcoes.moradores[0].id
            : acao.tipo === "baixa"
              ? "pix"
              : "",
    );
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);
    const ocupado = useRef(false);

    async function salvar() {
        if (ocupado.current) return;
        ocupado.current = true;
        setSalvando(true);
        setErro("");
        try {
            if (acao.tipo === "nova" && vinculo) {
                await lancarParticular({
                    lancamento_id: acao.opcoes.lancamento_id,
                    vinculo_proprietario_id: vinculo,
                    vinculo_responsavel_id: escolha,
                    descricao,
                    valor: valor.trim().replace(",", "."),
                    data_vencimento: paraISO(dia),
                    referencia,
                    observacao,
                });
            } else if (acao.tipo === "baixa") {
                await confirmarRecebimento(acao.item.id, paraISO(dia), escolha);
            } else if (acao.tipo === "cancelamento") {
                await cancelarParticular(acao.item.id, descricao);
            }
            onSalvo();
        } catch (e) {
            setErro(mensagemErro(e));
        } finally {
            ocupado.current = false;
            setSalvando(false);
        }
    }

    const titulo =
        acao.tipo === "nova"
            ? "Nova Cobrança ao Morador"
            : acao.tipo === "baixa"
              ? "Confirmar Recebimento"
              : "Cancelar Cobrança";

    const icone =
        acao.tipo === "nova"
            ? "add-circle-outline"
            : acao.tipo === "baixa"
              ? "checkmark-circle-outline"
              : "close-circle-outline";

    const corDestaque =
        acao.tipo === "baixa"
            ? cores.sucesso
            : acao.tipo === "cancelamento"
              ? cores.erro
              : cores.primaria;

    const corIconeFundo =
        acao.tipo === "baixa"
            ? cores.sucessoFundo
            : acao.tipo === "cancelamento"
              ? cores.erroFundo
              : cores.primariaFundo;

    return (
        <ModalBase
            visivel
            titulo={titulo}
            icone={icone}
            corDestaque={corDestaque}
            corIconeFundo={corIconeFundo}
            onFechar={() => {
                if (!ocupado.current) onFechar();
            }}
            salvando={salvando}
            erro={erro}
            onSalvar={() => void salvar()}
            textoSalvar={
                acao.tipo === "nova"
                    ? "Lançar Cobrança"
                    : acao.tipo === "baixa"
                      ? "Confirmar"
                      : "Cancelar Cobrança"
            }
            desabilitarSalvar={
                acao.tipo === "cancelamento"
                    ? !descricao.trim()
                    : !escolha || !dia || (acao.tipo === "nova" && (!descricao.trim() || !valor))
            }
        >
            <View>
                {acao.tipo !== "nova" && (
                    <View style={[styles.modalValorCard, { marginBottom: 14 }]}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.modalRotulo}>{acao.item.descricao}</Text>
                            <Text style={styles.modalValor}>
                                {formatarMoeda(Number(acao.item.valor))}
                            </Text>
                        </View>
                    </View>
                )}

                {acao.tipo === "nova" && (
                    <>
                        <Text style={formStyles.label}>Responsável pelo pagamento *</Text>
                        {acao.opcoes.moradores.length === 0 ? (
                            <Text style={[styles.notaRodape, { marginBottom: 14 }]}>
                                Nenhum morador ativo disponível nesta unidade.
                            </Text>
                        ) : (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={formStyles.chipsScroll}
                            >
                                {acao.opcoes.moradores.map((m) => {
                                    const ativo = escolha === m.id;
                                    return (
                                        <TouchableOpacity
                                            key={m.id}
                                            accessibilityRole="button"
                                            accessibilityState={{ selected: ativo }}
                                            style={[
                                                formStyles.chipItem,
                                                ativo && formStyles.chipItemAtivo,
                                            ]}
                                            onPress={() => setEscolha(m.id)}
                                        >
                                            <Text
                                                style={[
                                                    formStyles.chipTexto,
                                                    ativo && formStyles.chipTextoAtivo,
                                                ]}
                                            >
                                                {m.nome}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        )}

                        <Text style={formStyles.label}>Descrição *</Text>
                        <TextInput
                            accessibilityLabel="Descrição"
                            placeholder="Ex.: Aluguel de novembro"
                            placeholderTextColor={cores.placeholder}
                            value={descricao}
                            onChangeText={setDescricao}
                            style={formStyles.input}
                        />

                        <View style={formStyles.linhaInputs}>
                            <View style={{ flex: 1 }}>
                                <Text style={formStyles.label}>Valor (R$) *</Text>
                                <TextInput
                                    accessibilityLabel="Valor"
                                    placeholder="0,00"
                                    placeholderTextColor={cores.placeholder}
                                    keyboardType="decimal-pad"
                                    value={valor}
                                    onChangeText={setValor}
                                    style={formStyles.input}
                                />
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={formStyles.label}>Vencimento *</Text>
                                <TextInput
                                    accessibilityLabel="Vencimento"
                                    placeholder="DD/MM/AAAA"
                                    placeholderTextColor={cores.placeholder}
                                    keyboardType="numeric"
                                    maxLength={10}
                                    value={dia}
                                    onChangeText={(t) => setDia(formatarDataBrInput(t))}
                                    style={formStyles.input}
                                />
                            </View>
                        </View>

                        <Text style={formStyles.label}>Referência (opcional)</Text>
                        <TextInput
                            accessibilityLabel="Referência"
                            placeholder="Ex.: 11/2026"
                            placeholderTextColor={cores.placeholder}
                            value={referencia}
                            onChangeText={setReferencia}
                            style={formStyles.input}
                        />

                        <Text style={formStyles.label}>Observação (opcional)</Text>
                        <TextInput
                            accessibilityLabel="Observação"
                            placeholder="Detalhes adicionais sobre a cobrança"
                            placeholderTextColor={cores.placeholder}
                            value={observacao}
                            onChangeText={setObservacao}
                            multiline
                            style={[
                                formStyles.input,
                                { minHeight: 72, textAlignVertical: "top" },
                            ]}
                        />
                    </>
                )}

                {acao.tipo === "baixa" && (
                    <>
                        <Text style={formStyles.label}>Data do pagamento *</Text>
                        <TextInput
                            accessibilityLabel="Data do pagamento"
                            placeholder="DD/MM/AAAA"
                            placeholderTextColor={cores.placeholder}
                            keyboardType="numeric"
                            maxLength={10}
                            value={dia}
                            onChangeText={(t) => setDia(formatarDataBrInput(t))}
                            style={formStyles.input}
                        />

                        <Text style={formStyles.label}>Forma de pagamento *</Text>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={formStyles.chipsScroll}
                        >
                            {Object.entries(FORMAS_PAGAMENTO).map(([id, nome]) => {
                                const ativo = escolha === id;
                                return (
                                    <TouchableOpacity
                                        key={id}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected: ativo }}
                                        style={[
                                            formStyles.chipItem,
                                            ativo && formStyles.chipItemAtivo,
                                        ]}
                                        onPress={() => setEscolha(id)}
                                    >
                                        <Text
                                            style={[
                                                formStyles.chipTexto,
                                                ativo && formStyles.chipTextoAtivo,
                                            ]}
                                        >
                                            {nome}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </>
                )}

                {acao.tipo === "cancelamento" && (
                    <>
                        <Text style={formStyles.label}>Motivo do cancelamento *</Text>
                        <TextInput
                            accessibilityLabel="Motivo do cancelamento"
                            placeholder="Descreva o motivo do cancelamento"
                            placeholderTextColor={cores.placeholder}
                            value={descricao}
                            onChangeText={setDescricao}
                            multiline
                            style={[
                                formStyles.input,
                                { minHeight: 76, textAlignVertical: "top" },
                            ]}
                        />
                    </>
                )}
            </View>
        </ModalBase>
    );
}

export default function FinanceiroProprietario() {
    const insets = useSafeAreaInsets();
    const { aba } = useLocalSearchParams<{ aba?: string }>();
    const router = useRouter();
    const { usuario } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const ehDesktop = Platform.OS === "web" && width >= 768;

    const [abaAtiva, setAbaAtiva] = useState<AbaFinanceiro>(
        aba === "condominio" ? "condominio" : "particulares",
    );

    useEffect(() => {
        if (aba === "condominio" || aba === "particulares") {
            setAbaAtiva(aba);
        }
    }, [aba]);

    const [periodoMes, setPeriodoMes] = useState<{ mes: number; ano: number } | null>(null);

    // Estado da aba A Receber (Particulares)
    const [escopoParticulares, setEscopoParticulares] = useState<"unidade" | "todos">("unidade");
    const [filtroStatusPart, setFiltroStatusPart] = useState<FiltroStatusParticular>("todos");
    const [particulares, setParticulares] = useState<Particular[]>([]);
    const [loadingParticulares, setLoadingParticulares] = useState(true);
    const [erroParticulares, setErroParticulares] = useState<string | null>(null);
    const [particularSelecionada, setParticularSelecionada] = useState<Particular | null>(null);
    const [acaoParticular, setAcaoParticular] = useState<AcaoParticular | null>(null);
    const [buscandoResponsaveis, setBuscandoResponsaveis] = useState(false);

    // Estado da aba Condomínio
    const condominio = usuario?.condominioId ?? "";
    const [unidade, setUnidade] = useState<string | undefined>(usuario?.unidadeId);
    const [statusCondo, setStatusCondo] = useState<SituacaoCobranca | "todos">("todos");
    const [pagina, setPagina] = useState(1);
    const [dadosCondominio, setDadosCondominio] = useState<PainelProprietario | null>(null);
    const [loadingCondominio, setLoadingCondominio] = useState(true);
    const [erroCondominio, setErroCondominio] = useState<string | null>(null);
    const [cobrancaCondoSelecionada, setCobrancaCondoSelecionada] =
        useState<CobrancaProprietario | null>(null);

    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        setUnidade(usuario?.unidadeId);
        setPagina(1);
    }, [usuario?.unidadeId]);

    const vinculoConsulta =
        escopoParticulares === "todos" ? undefined : usuario?.vinculoId;

    const carregarParticulares = useCallback(
        async (isRefresh = false) => {
            if (!usuario) return;
            if (!isRefresh) setLoadingParticulares(true);
            setErroParticulares(null);
            try {
                const lista = await listarParticulares(vinculoConsulta);
                setParticulares(lista || []);
            } catch (e) {
                console.error("Erro ao listar cobranças particulares:", e);
                setErroParticulares(mensagemErro(e));
            } finally {
                setLoadingParticulares(false);
            }
        },
        [usuario, vinculoConsulta],
    );

    const carregarCondominio = useCallback(
        async (isRefresh = false) => {
            if (!condominio) {
                setLoadingCondominio(false);
                return;
            }
            if (!isRefresh) setLoadingCondominio(true);
            setErroCondominio(null);
            try {
                const res = await getPainelProprietario(condominio, {
                    unidade_id: unidade,
                    status: statusCondo,
                    pagina,
                    mes: periodoMes?.mes,
                    ano: periodoMes?.ano,
                });
                setDadosCondominio(res);
            } catch (e) {
                console.error("Erro ao consultar taxas do condomínio:", e);
                setErroCondominio(mensagemErro(e));
            } finally {
                setLoadingCondominio(false);
            }
        },
        [condominio, unidade, statusCondo, pagina, periodoMes?.mes, periodoMes?.ano],
    );

    useFocusEffect(
        useCallback(() => {
            void carregarParticulares(false);
            void carregarCondominio(false);
        }, [carregarParticulares, carregarCondominio]),
    );

    async function onRefresh() {
        setRefreshing(true);
        await Promise.all([carregarParticulares(true), carregarCondominio(true)]);
        setRefreshing(false);
    }

    function handleMesAnterior() {
        setPagina(1);
        setPeriodoMes((atual) => {
            if (!atual) {
                const hoje = new Date();
                return { mes: hoje.getMonth() + 1, ano: hoje.getFullYear() };
            }
            if (atual.mes === 1) return { mes: 12, ano: atual.ano - 1 };
            return { mes: atual.mes - 1, ano: atual.ano };
        });
    }

    function handleProximoMes() {
        setPagina(1);
        setPeriodoMes((atual) => {
            if (!atual) {
                const hoje = new Date();
                return { mes: hoje.getMonth() + 1, ano: hoje.getFullYear() };
            }
            if (atual.mes === 12) return { mes: 1, ano: atual.ano + 1 };
            return { mes: atual.mes + 1, ano: atual.ano };
        });
    }

    function alternarPeriodoMes() {
        setPagina(1);
        setPeriodoMes((atual) => {
            if (atual) return null;
            const hoje = new Date();
            return { mes: hoje.getMonth() + 1, ano: hoje.getFullYear() };
        });
    }

    function selecionarAba(novaAba: AbaFinanceiro) {
        setAbaAtiva(novaAba);
        router.setParams({ aba: novaAba });
    }

    async function abrirNovaCobranca() {
        if (!usuario?.vinculoId || buscandoResponsaveis) return;
        setBuscandoResponsaveis(true);
        setErroParticulares(null);
        try {
            const opcoes = await buscarResponsaveis(usuario.vinculoId);
            setAcaoParticular({ tipo: "nova", opcoes });
        } catch (e) {
            setErroParticulares(mensagemErro(e));
        } finally {
            setBuscandoResponsaveis(false);
        }
    }

    const particularesPeriodo = useMemo(() => {
        if (!periodoMes) return particulares;
        const prefixo = `${periodoMes.ano}-${String(periodoMes.mes).padStart(2, "0")}`;
        return particulares.filter((item) => item.data_vencimento.startsWith(prefixo));
    }, [particulares, periodoMes]);

    const totaisParticulares = useMemo(() => {
        const resumo = {
            aberto: 0,
            pago: 0,
            atrasado: 0,
            qtdAberto: 0,
            qtdAtrasado: 0,
            qtdPaga: 0,
        };
        for (const item of particularesPeriodo) {
            const centavos = Math.round(Number(item.valor) * 100);
            if (item.status === "paga") {
                resumo.pago += centavos;
                resumo.qtdPaga += 1;
            }
            if (item.status === "atrasada") {
                resumo.atrasado += centavos;
                resumo.qtdAtrasado += 1;
            }
            if (item.status === "pendente" || item.status === "atrasada") {
                resumo.aberto += centavos;
                resumo.qtdAberto += 1;
            }
        }
        return resumo;
    }, [particularesPeriodo]);

    const particularesFiltradas = useMemo(() => {
        return particularesPeriodo.filter((item) => {
            if (filtroStatusPart === "abertas") {
                return item.status === "pendente" || item.status === "atrasada";
            }
            if (filtroStatusPart === "atrasada") return item.status === "atrasada";
            if (filtroStatusPart === "paga") return item.status === "paga";
            if (filtroStatusPart === "cancelada") return item.status === "cancelada";
            return true;
        });
    }, [particularesPeriodo, filtroStatusPart]);

    if (!usuario) return null;

    const totalEmAbertoCondo =
        (dadosCondominio?.resumo.pendente.valor ?? 0) +
        (dadosCondominio?.resumo.atrasado.valor ?? 0);

    const unidadesFiltro =
        dadosCondominio?.unidades ??
        usuario.vinculos
            .filter((v) => v.papel === "proprietario" && v.condominio_id === condominio)
            .map((v) => ({
                id: v.unidade_id!,
                bloco: v.bloco,
                numero: v.unidade,
            }));

    const podeAgirParticular =
        particularSelecionada !== null &&
        particularSelecionada.emitida &&
        (particularSelecionada.status === "pendente" ||
            particularSelecionada.status === "atrasada");

    const badgeParticularModal = particularSelecionada
        ? statusParticularVisual(particularSelecionada.status, cores)
        : null;

    const badgeCondoModal = cobrancaCondoSelecionada
        ? statusCondominioVisual(cobrancaCondoSelecionada.status, cores, ehEscuro)
        : null;

    return (
        <>
            <ScrollView
                style={styles.container}
                contentContainerStyle={[
                    styles.conteudo,
                    { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 48 },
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
                {/* Header no padrão Síndico com Seletor de Mês / Todos */}
                <View style={styles.header}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={styles.titulo}>Finanças</Text>
                        <Text style={styles.subtitulo}>
                            Cobranças ao morador e taxas do condomínio
                        </Text>
                    </View>
                    <View style={styles.headerAcoes}>
                        <View style={styles.seletorMes}>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel="Mês anterior"
                                onPress={handleMesAnterior}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="chevron-back" size={18} color={cores.texto} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel={
                                    periodoMes
                                        ? "Exibir todo o período"
                                        : "Filtrar pelo mês atual"
                                }
                                onPress={alternarPeriodoMes}
                            >
                                <Text style={styles.mesTexto}>
                                    {periodoMes
                                        ? `${NOMES_MESES[periodoMes.mes - 1].slice(0, 3)}, ${periodoMes.ano}`
                                        : "Todos"}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel="Próximo mês"
                                onPress={handleProximoMes}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="chevron-forward" size={18} color={cores.texto} />
                            </TouchableOpacity>
                        </View>
                        {!ehDesktop && <BotaoTema compacto />}
                    </View>
                </View>

                {/* Seletor de Abas (padrão Síndico) */}
                <View style={styles.containerAbas}>
                    <TouchableOpacity
                        style={[
                            styles.abaItem,
                            abaAtiva === "particulares" && styles.abaItemAtiva,
                        ]}
                        onPress={() => selecionarAba("particulares")}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name="arrow-up-circle-outline"
                            size={16}
                            color={abaAtiva === "particulares" ? cores.primaria : cores.textoSuave}
                        />
                        <Text
                            style={[
                                styles.abaTexto,
                                abaAtiva === "particulares" && styles.abaTextoAtivo,
                            ]}
                        >
                            A Receber ({particularesPeriodo.length})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.abaItem,
                            abaAtiva === "condominio" && styles.abaItemAtiva,
                        ]}
                        onPress={() => selecionarAba("condominio")}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name="business-outline"
                            size={16}
                            color={abaAtiva === "condominio" ? cores.primaria : cores.textoSuave}
                        />
                        <Text
                            style={[
                                styles.abaTexto,
                                abaAtiva === "condominio" && styles.abaTextoAtivo,
                            ]}
                        >
                            Condomínio{dadosCondominio ? ` (${dadosCondominio.total})` : ""}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* ===================================================== */}
                {/* ABA 1: A RECEBER (COBRANÇAS PARTICULARES AO MORADOR)  */}
                {/* ===================================================== */}
                {abaAtiva === "particulares" && (
                    <>
                        {/* Card Principal (padrão cardSaldo do Síndico) */}
                        <View style={styles.cardSaldo}>
                            <Text style={styles.cardSaldoLabel}>
                                Total a Receber do Morador (Em aberto)
                            </Text>
                            <Text style={styles.cardSaldoValor}>
                                {formatarMoeda(totaisParticulares.aberto / 100)}
                            </Text>

                            <View style={styles.saldoDivisor} />

                            <View style={styles.resumoLinha}>
                                <View style={styles.resumoColuna}>
                                    <View style={styles.iconeRotulo}>
                                        <View
                                            style={[
                                                styles.miniBadgeIcon,
                                                { backgroundColor: cores.sucessoFundo },
                                            ]}
                                        >
                                            <Ionicons
                                                name="arrow-up"
                                                size={12}
                                                color={cores.sucesso}
                                            />
                                        </View>
                                        <Text style={styles.resumoRotulo}>Recebido</Text>
                                    </View>
                                    <Text style={[styles.resumoValor, { color: cores.sucesso }]}>
                                        + {formatarMoeda(totaisParticulares.pago / 100)}
                                    </Text>
                                </View>

                                <View style={styles.divisorVertical} />

                                <View style={styles.resumoColuna}>
                                    <View style={styles.iconeRotulo}>
                                        <View
                                            style={[
                                                styles.miniBadgeIcon,
                                                { backgroundColor: cores.erroFundo },
                                            ]}
                                        >
                                            <Ionicons name="alert" size={12} color={cores.erro} />
                                        </View>
                                        <Text style={styles.resumoRotulo}>Em Atraso</Text>
                                    </View>
                                    <Text style={[styles.resumoValor, { color: cores.erro }]}>
                                        {formatarMoeda(totaisParticulares.atrasado / 100)}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* KPIs */}
                        <View style={styles.kpiLinha}>
                            <View style={styles.kpiCard}>
                                <Text style={styles.kpiLabel}>Em Aberto</Text>
                                <Text style={[styles.kpiValor, { color: cores.primaria }]}>
                                    {totaisParticulares.qtdAberto}
                                </Text>
                                <Text style={styles.kpiSub}>
                                    {totaisParticulares.qtdAberto === 1
                                        ? "cobrança pendente"
                                        : "cobranças pendentes"}
                                </Text>
                            </View>

                            <View style={styles.kpiCard}>
                                <Text style={styles.kpiLabel}>Vencidas / Pagas</Text>
                                <Text
                                    style={[
                                        styles.kpiValor,
                                        {
                                            color:
                                                totaisParticulares.qtdAtrasado > 0
                                                    ? cores.erro
                                                    : cores.sucesso,
                                        },
                                    ]}
                                >
                                    {totaisParticulares.qtdAtrasado > 0
                                        ? totaisParticulares.qtdAtrasado
                                        : totaisParticulares.qtdPaga}
                                </Text>
                                <Text style={styles.kpiSub}>
                                    {totaisParticulares.qtdAtrasado > 0
                                        ? totaisParticulares.qtdAtrasado === 1
                                            ? "cobrança em atraso"
                                            : "cobranças em atraso"
                                        : `${totaisParticulares.qtdPaga} quitada(s)`}
                                </Text>
                            </View>
                        </View>

                        {/* Botão de Nova Cobrança */}
                        {usuario.vinculoId && (
                            <TouchableOpacity
                                accessibilityRole="button"
                                style={styles.botaoPrincipal}
                                activeOpacity={0.8}
                                disabled={buscandoResponsaveis}
                                onPress={() => void abrirNovaCobranca()}
                            >
                                {buscandoResponsaveis ? (
                                    <ActivityIndicator size="small" color={cores.branco} />
                                ) : (
                                    <Ionicons name="add" size={18} color={cores.branco} />
                                )}
                                <Text style={styles.botaoPrincipalTexto}>
                                    {buscandoResponsaveis
                                        ? "Buscando moradores…"
                                        : "Nova Cobrança ao Morador"}
                                </Text>
                            </TouchableOpacity>
                        )}

                        {/* Filtros de Escopo */}
                        {usuario.vinculoId && (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.filtrosScroll}
                            >
                                <View style={styles.filtrosLinhaScroll}>
                                    <TouchableOpacity
                                        style={[
                                            styles.chip,
                                            escopoParticulares === "unidade" && styles.chipAtivo,
                                        ]}
                                        onPress={() => setEscopoParticulares("unidade")}
                                    >
                                        <Text
                                            style={[
                                                styles.chipTexto,
                                                escopoParticulares === "unidade" &&
                                                    styles.chipTextoAtivo,
                                            ]}
                                        >
                                            Unidade atual
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[
                                            styles.chip,
                                            escopoParticulares === "todos" && styles.chipAtivo,
                                        ]}
                                        onPress={() => setEscopoParticulares("todos")}
                                    >
                                        <Text
                                            style={[
                                                styles.chipTexto,
                                                escopoParticulares === "todos" &&
                                                    styles.chipTextoAtivo,
                                            ]}
                                        >
                                            Todos os meus vínculos
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </ScrollView>
                        )}

                        {/* Filtros de Situação */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.filtrosScrollGrande}
                        >
                            <View style={styles.filtrosLinhaScroll}>
                                {(
                                    [
                                        { id: "todos", titulo: "Todas" },
                                        { id: "abertas", titulo: "Em aberto" },
                                        { id: "atrasada", titulo: "Em atraso" },
                                        { id: "paga", titulo: "Pagas" },
                                        { id: "cancelada", titulo: "Canceladas" },
                                    ] as const
                                ).map((opcao) => (
                                    <TouchableOpacity
                                        key={opcao.id}
                                        style={[
                                            styles.chip,
                                            filtroStatusPart === opcao.id && styles.chipAtivo,
                                        ]}
                                        onPress={() => setFiltroStatusPart(opcao.id)}
                                    >
                                        <Text
                                            style={[
                                                styles.chipTexto,
                                                filtroStatusPart === opcao.id &&
                                                    styles.chipTextoAtivo,
                                            ]}
                                        >
                                            {opcao.titulo}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>

                        {erroParticulares ? (
                            <View accessibilityRole="alert" style={styles.erroBanner}>
                                <Ionicons
                                    name="alert-circle-outline"
                                    size={18}
                                    color={cores.erro}
                                />
                                <Text style={styles.erroTexto}>{erroParticulares}</Text>
                            </View>
                        ) : null}

                        {loadingParticulares ? (
                            <View style={styles.carregandoBox}>
                                <ActivityIndicator color={cores.primaria} size="small" />
                                <Text style={styles.carregandoTexto}>
                                    Carregando cobranças particulares…
                                </Text>
                            </View>
                        ) : (
                            <View style={styles.cardLista}>
                                <View style={styles.listaHeader}>
                                    <Text style={styles.listaTitulo}>Cobranças Particulares</Text>
                                    <Text style={styles.listaSub}>
                                        {particularesFiltradas.length} lançamento(s)
                                    </Text>
                                </View>

                                {particularesFiltradas.length === 0 ? (
                                    <View style={styles.estadoVazio}>
                                        <Ionicons
                                            name="receipt-outline"
                                            size={36}
                                            color={cores.borda}
                                        />
                                        <Text style={styles.estadoVazioTitulo}>
                                            Nenhuma cobrança particular
                                        </Text>
                                        <Text style={styles.estadoVazioSub}>
                                            Toque em "Nova Cobrança ao Morador" acima para
                                            registrar aluguel ou despesas da unidade.
                                        </Text>
                                    </View>
                                ) : (
                                    particularesFiltradas.map((item, index) => {
                                        const badge = statusParticularVisual(item.status, cores);
                                        return (
                                            <TouchableOpacity
                                                key={item.id}
                                                style={[
                                                    styles.itemLinha,
                                                    index === 0 && { borderTopWidth: 0 },
                                                ]}
                                                activeOpacity={0.7}
                                                onPress={() => setParticularSelecionada(item)}
                                            >
                                                <View style={styles.itemIconeContainer}>
                                                    <Ionicons
                                                        name={
                                                            item.emitida
                                                                ? "arrow-up-outline"
                                                                : "receipt-outline"
                                                        }
                                                        size={19}
                                                        color={cores.primaria}
                                                    />
                                                </View>

                                                <View style={styles.itemInfo}>
                                                    <Text
                                                        style={styles.itemTitulo}
                                                        numberOfLines={1}
                                                    >
                                                        {item.descricao}
                                                    </Text>
                                                    <Text
                                                        style={styles.itemSubtitulo}
                                                        numberOfLines={1}
                                                    >
                                                        {item.emitida
                                                            ? item.responsavel
                                                            : `Por ${item.emissor}`}{" "}
                                                        • Vence {formatarDataIso(item.data_vencimento)}
                                                    </Text>
                                                    {escopoParticulares === "todos" && (
                                                        <Text
                                                            style={styles.itemSubtitulo}
                                                            numberOfLines={1}
                                                        >
                                                            {item.unidade}
                                                        </Text>
                                                    )}
                                                </View>

                                                <View style={styles.itemValorContainer}>
                                                    <Text style={styles.itemValor}>
                                                        {formatarMoeda(Number(item.valor))}
                                                    </Text>
                                                    <View
                                                        style={[
                                                            styles.statusBadge,
                                                            { backgroundColor: badge.fundo },
                                                        ]}
                                                    >
                                                        <Text
                                                            style={[
                                                                styles.statusBadgeTexto,
                                                                { color: badge.cor },
                                                            ]}
                                                        >
                                                            {badge.texto}
                                                        </Text>
                                                    </View>
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    })
                                )}
                            </View>
                        )}
                    </>
                )}

                {/* ===================================================== */}
                {/* ABA 2: CONDOMÍNIO (TAXAS CONDOMINIAIS DAS UNIDADES)   */}
                {/* ===================================================== */}
                {abaAtiva === "condominio" && (
                    <>
                        {erroCondominio ? (
                            <View accessibilityRole="alert" style={styles.erroBanner}>
                                <Ionicons
                                    name="alert-circle-outline"
                                    size={18}
                                    color={cores.erro}
                                />
                                <Text style={styles.erroTexto}>{erroCondominio}</Text>
                            </View>
                        ) : null}

                        {loadingCondominio && !dadosCondominio ? (
                            <View style={styles.carregandoBox}>
                                <ActivityIndicator color={cores.primaria} size="small" />
                                <Text style={styles.carregandoTexto}>Consultando cobranças…</Text>
                            </View>
                        ) : (
                            dadosCondominio && (
                                <>
                                    <View style={styles.cardSaldo}>
                                        <Text style={styles.cardSaldoLabel}>
                                            Total do Condomínio (Em aberto)
                                        </Text>
                                        <Text style={styles.cardSaldoValor}>
                                            {formatarMoeda(totalEmAbertoCondo)}
                                        </Text>

                                        <View style={styles.saldoDivisor} />

                                        <View style={styles.resumoLinha}>
                                            <View style={styles.resumoColuna}>
                                                <View style={styles.iconeRotulo}>
                                                    <View
                                                        style={[
                                                            styles.miniBadgeIcon,
                                                            {
                                                                backgroundColor: adaptarCorTema(
                                                                    "#FFF6DF",
                                                                    ehEscuro,
                                                                ),
                                                            },
                                                        ]}
                                                    >
                                                        <Ionicons
                                                            name="time-outline"
                                                            size={12}
                                                            color={cores.aviso}
                                                        />
                                                    </View>
                                                    <Text style={styles.resumoRotulo}>
                                                        A Vencer
                                                    </Text>
                                                </View>
                                                <Text
                                                    style={[
                                                        styles.resumoValor,
                                                        { color: cores.aviso },
                                                    ]}
                                                >
                                                    {formatarMoeda(
                                                        dadosCondominio.resumo.pendente.valor,
                                                    )}
                                                </Text>
                                            </View>

                                            <View style={styles.divisorVertical} />

                                            <View style={styles.resumoColuna}>
                                                <View style={styles.iconeRotulo}>
                                                    <View
                                                        style={[
                                                            styles.miniBadgeIcon,
                                                            { backgroundColor: cores.erroFundo },
                                                        ]}
                                                    >
                                                        <Ionicons
                                                            name="alert"
                                                            size={12}
                                                            color={cores.erro}
                                                        />
                                                    </View>
                                                    <Text style={styles.resumoRotulo}>
                                                        Em Atraso
                                                    </Text>
                                                </View>
                                                <Text
                                                    style={[
                                                        styles.resumoValor,
                                                        { color: cores.erro },
                                                    ]}
                                                >
                                                    {formatarMoeda(
                                                        dadosCondominio.resumo.atrasado.valor,
                                                    )}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>

                                    <View style={styles.kpiLinha}>
                                        <View style={styles.kpiCard}>
                                            <Text style={styles.kpiLabel}>Pagas</Text>
                                            <Text
                                                style={[
                                                    styles.kpiValor,
                                                    { color: cores.sucesso },
                                                ]}
                                                numberOfLines={1}
                                                adjustsFontSizeToFit
                                            >
                                                {formatarMoeda(dadosCondominio.resumo.pago.valor)}
                                            </Text>
                                            <Text style={styles.kpiSub}>
                                                {dadosCondominio.resumo.pago.quantidade} quitada(s)
                                            </Text>
                                        </View>

                                        <View style={styles.kpiCard}>
                                            <Text style={styles.kpiLabel}>Lançamentos</Text>
                                            <Text
                                                style={[
                                                    styles.kpiValor,
                                                    { color: cores.primaria },
                                                ]}
                                            >
                                                {dadosCondominio.total}
                                            </Text>
                                            <Text style={styles.kpiSub}>
                                                {periodoMes
                                                    ? `${NOMES_MESES[periodoMes.mes - 1].slice(0, 3)}/${periodoMes.ano}`
                                                    : "todo o histórico"}
                                            </Text>
                                        </View>
                                    </View>
                                </>
                            )
                        )}

                        {/* Filtros de Unidade */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.filtrosScroll}
                        >
                            <View style={styles.filtrosLinhaScroll}>
                                <TouchableOpacity
                                    style={[styles.chip, !unidade && styles.chipAtivo]}
                                    onPress={() => {
                                        setUnidade(undefined);
                                        setPagina(1);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.chipTexto,
                                            !unidade && styles.chipTextoAtivo,
                                        ]}
                                    >
                                        Todas as minhas unidades
                                    </Text>
                                </TouchableOpacity>

                                {unidadesFiltro.map((u) => (
                                    <TouchableOpacity
                                        key={u.id}
                                        style={[
                                            styles.chip,
                                            unidade === u.id && styles.chipAtivo,
                                        ]}
                                        onPress={() => {
                                            setUnidade(u.id);
                                            setPagina(1);
                                        }}
                                    >
                                        <Text
                                            style={[
                                                styles.chipTexto,
                                                unidade === u.id && styles.chipTextoAtivo,
                                            ]}
                                        >
                                            {u.bloco} · {u.numero}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>

                        {/* Filtros de Situação */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.filtrosScrollGrande}
                        >
                            <View style={styles.filtrosLinhaScroll}>
                                {(
                                    [
                                        { valor: "todos", texto: "Todas" },
                                        { valor: "pendente", texto: "A vencer" },
                                        { valor: "atrasado", texto: "Em atraso" },
                                        { valor: "pago", texto: "Pagas" },
                                        { valor: "cancelado", texto: "Canceladas" },
                                    ] as const
                                ).map((opcao) => (
                                    <TouchableOpacity
                                        key={opcao.valor}
                                        style={[
                                            styles.chip,
                                            statusCondo === opcao.valor && styles.chipAtivo,
                                        ]}
                                        onPress={() => {
                                            setStatusCondo(opcao.valor);
                                            setPagina(1);
                                        }}
                                    >
                                        <Text
                                            style={[
                                                styles.chipTexto,
                                                statusCondo === opcao.valor &&
                                                    styles.chipTextoAtivo,
                                            ]}
                                        >
                                            {opcao.texto}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>

                        {!loadingCondominio && dadosCondominio && (
                            <>
                                <View style={styles.cardLista}>
                                    <View style={styles.listaHeader}>
                                        <Text style={styles.listaTitulo}>
                                            Taxas do Condomínio
                                        </Text>
                                        <Text style={styles.listaSub}>
                                            {dadosCondominio.total} resultado(s)
                                        </Text>
                                    </View>

                                    {dadosCondominio.itens.length === 0 ? (
                                        <View style={styles.estadoVazio}>
                                            <Ionicons
                                                name="receipt-outline"
                                                size={36}
                                                color={cores.borda}
                                            />
                                            <Text style={styles.estadoVazioTitulo}>
                                                Nenhuma cobrança encontrada
                                            </Text>
                                            <Text style={styles.estadoVazioSub}>
                                                Não há cobranças para os filtros selecionados.
                                                Você pode consultar outro período ou situação.
                                            </Text>
                                        </View>
                                    ) : (
                                        dadosCondominio.itens.map((item, index) => {
                                            const badge = statusCondominioVisual(
                                                item.status,
                                                cores,
                                                ehEscuro,
                                            );
                                            return (
                                                <TouchableOpacity
                                                    key={item.id}
                                                    style={[
                                                        styles.itemLinha,
                                                        index === 0 && { borderTopWidth: 0 },
                                                    ]}
                                                    activeOpacity={0.7}
                                                    onPress={() =>
                                                        setCobrancaCondoSelecionada(item)
                                                    }
                                                >
                                                    <View style={styles.itemIconeContainer}>
                                                        <Ionicons
                                                            name="home-outline"
                                                            size={18}
                                                            color={cores.primaria}
                                                        />
                                                    </View>

                                                    <View style={styles.itemInfo}>
                                                        <Text
                                                            style={styles.itemTitulo}
                                                            numberOfLines={1}
                                                        >
                                                            {item.categoria}
                                                        </Text>
                                                        <Text
                                                            style={styles.itemSubtitulo}
                                                            numberOfLines={1}
                                                        >
                                                            Bloco {item.bloco} · Unid.{" "}
                                                            {item.unidade} • Vence{" "}
                                                            {formatarDataIso(item.data_vencimento)}
                                                        </Text>
                                                    </View>

                                                    <View style={styles.itemValorContainer}>
                                                        <Text style={styles.itemValor}>
                                                            {formatarMoeda(item.valor)}
                                                        </Text>
                                                        <View
                                                            style={[
                                                                styles.statusBadge,
                                                                { backgroundColor: badge.fundo },
                                                            ]}
                                                        >
                                                            <Text
                                                                style={[
                                                                    styles.statusBadgeTexto,
                                                                    { color: badge.cor },
                                                                ]}
                                                            >
                                                                {badge.texto}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                </TouchableOpacity>
                                            );
                                        })
                                    )}
                                </View>

                                {dadosCondominio.paginas > 1 && (
                                    <View style={styles.paginacao}>
                                        <TouchableOpacity
                                            disabled={pagina === 1}
                                            style={[
                                                styles.botaoPaginacao,
                                                pagina === 1 && { opacity: 0.4 },
                                            ]}
                                            onPress={() => setPagina(pagina - 1)}
                                        >
                                            <Text style={styles.botaoPaginacaoTexto}>
                                                Anterior
                                            </Text>
                                        </TouchableOpacity>

                                        <Text style={styles.paginacaoTexto}>
                                            Página {pagina} de {dadosCondominio.paginas}
                                        </Text>

                                        <TouchableOpacity
                                            disabled={pagina >= dadosCondominio.paginas}
                                            style={[
                                                styles.botaoPaginacao,
                                                pagina >= dadosCondominio.paginas && {
                                                    opacity: 0.4,
                                                },
                                            ]}
                                            onPress={() => setPagina(pagina + 1)}
                                        >
                                            <Text style={styles.botaoPaginacaoTexto}>Próxima</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}

                                <Text style={styles.notaRodape}>
                                    As taxas do condomínio são apenas para consulta. O pagamento
                                    das cobranças particulares ao morador pode ser registrado na
                                    aba A Receber.
                                </Text>
                            </>
                        )}
                    </>
                )}
            </ScrollView>

            {/* Modal de Detalhes — Cobrança Particular */}
            <ModalBase
                visivel={particularSelecionada !== null}
                onFechar={() => setParticularSelecionada(null)}
                titulo={particularSelecionada?.descricao ?? "Detalhes da Cobrança"}
                subtitulo={particularSelecionada?.unidade}
                icone={
                    particularSelecionada?.emitida
                        ? "arrow-up-circle-outline"
                        : "receipt-outline"
                }
                corDestaque={particularSelecionada?.emitida ? cores.primaria : cores.aviso}
                corIconeFundo={
                    particularSelecionada?.emitida
                        ? cores.primariaFundo
                        : cores.avisoFundoClaro
                }
                rodapeCustomizado={
                    <View style={styles.modalRodape}>
                        <TouchableOpacity
                            accessibilityRole="button"
                            style={styles.botaoModalSecundario}
                            onPress={() => setParticularSelecionada(null)}
                        >
                            <Text style={styles.botaoModalSecundarioTexto}>Fechar</Text>
                        </TouchableOpacity>

                        {podeAgirParticular && particularSelecionada && (
                            <>
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    style={styles.botaoModalCancelar}
                                    onPress={() => {
                                        const item = particularSelecionada;
                                        setParticularSelecionada(null);
                                        setAcaoParticular({ tipo: "cancelamento", item });
                                    }}
                                >
                                    <Ionicons
                                        name="close-circle-outline"
                                        size={16}
                                        color={cores.erro}
                                    />
                                    <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    accessibilityRole="button"
                                    style={styles.botaoModalConfirmar}
                                    onPress={() => {
                                        const item = particularSelecionada;
                                        setParticularSelecionada(null);
                                        setAcaoParticular({ tipo: "baixa", item });
                                    }}
                                >
                                    <Ionicons
                                        name="checkmark-circle-outline"
                                        size={16}
                                        color={cores.branco}
                                    />
                                    <Text style={styles.botaoModalConfirmarTexto}>Recebido</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                }
            >
                {particularSelecionada && badgeParticularModal && (
                    <View style={styles.modalConteudo}>
                        <View style={styles.modalValorCard}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.modalRotulo}>Valor da cobrança</Text>
                                <Text style={styles.modalValor}>
                                    {formatarMoeda(Number(particularSelecionada.valor))}
                                </Text>
                            </View>
                            <View
                                style={[
                                    styles.statusBadge,
                                    { backgroundColor: badgeParticularModal.fundo },
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.statusBadgeTexto,
                                        { color: badgeParticularModal.cor },
                                    ]}
                                >
                                    {badgeParticularModal.texto}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.modalLinha}>
                            <Text style={styles.modalRotulo}>
                                {particularSelecionada.emitida ? "Responsável" : "Emitida por"}
                            </Text>
                            <Text style={styles.modalDado}>
                                {particularSelecionada.emitida
                                    ? particularSelecionada.responsavel
                                    : particularSelecionada.emissor}
                            </Text>
                        </View>

                        <View style={styles.modalLinha}>
                            <Text style={styles.modalRotulo}>Vencimento</Text>
                            <Text style={styles.modalDado}>
                                {formatarDataIso(particularSelecionada.data_vencimento)}
                            </Text>
                        </View>

                        {particularSelecionada.referencia ? (
                            <View style={styles.modalLinha}>
                                <Text style={styles.modalRotulo}>Referência</Text>
                                <Text style={styles.modalDado}>
                                    {particularSelecionada.referencia}
                                </Text>
                            </View>
                        ) : null}

                        {particularSelecionada.data_pagamento ? (
                            <View style={styles.modalLinha}>
                                <Text style={styles.modalRotulo}>Pagamento</Text>
                                <Text style={[styles.modalDado, { color: cores.sucesso }]}>
                                    {formatarDataIso(particularSelecionada.data_pagamento)}
                                    {particularSelecionada.forma_pagamento
                                        ? ` · ${FORMAS_PAGAMENTO[particularSelecionada.forma_pagamento as keyof typeof FORMAS_PAGAMENTO] ?? particularSelecionada.forma_pagamento}`
                                        : ""}
                                </Text>
                            </View>
                        ) : null}

                        {particularSelecionada.motivo_cancelamento ? (
                            <View style={styles.modalBloco}>
                                <Text style={styles.modalRotulo}>Motivo do cancelamento</Text>
                                <Text style={styles.modalTextoBloco}>
                                    {particularSelecionada.motivo_cancelamento}
                                </Text>
                            </View>
                        ) : null}

                        {particularSelecionada.observacao ? (
                            <View style={styles.modalBloco}>
                                <Text style={styles.modalRotulo}>Observação</Text>
                                <Text style={styles.modalTextoBloco}>
                                    {particularSelecionada.observacao}
                                </Text>
                            </View>
                        ) : null}
                    </View>
                )}
            </ModalBase>

            {/* Modal de Ação (Nova Cobrança / Baixa / Cancelamento) */}
            {acaoParticular && (
                <ModalFormularioParticular
                    acao={acaoParticular}
                    vinculo={usuario.vinculoId}
                    onFechar={() => setAcaoParticular(null)}
                    onSalvo={() => {
                        setAcaoParticular(null);
                        void carregarParticulares(true);
                    }}
                />
            )}

            {/* Modal de Detalhes — Taxa do Condomínio */}
            <ModalBase
                visivel={cobrancaCondoSelecionada !== null}
                onFechar={() => setCobrancaCondoSelecionada(null)}
                titulo="Detalhes da Cobrança"
                subtitulo={
                    cobrancaCondoSelecionada
                        ? `Bloco ${cobrancaCondoSelecionada.bloco} · Unidade ${cobrancaCondoSelecionada.unidade}`
                        : undefined
                }
                icone="receipt-outline"
                textoCancelar="Fechar"
            >
                {cobrancaCondoSelecionada && badgeCondoModal && (
                    <View style={styles.modalConteudo}>
                        <View style={styles.modalValorCard}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.modalRotulo}>
                                    {cobrancaCondoSelecionada.categoria}
                                </Text>
                                <Text style={styles.modalValor}>
                                    {formatarMoeda(cobrancaCondoSelecionada.valor)}
                                </Text>
                            </View>
                            <View
                                style={[
                                    styles.statusBadge,
                                    { backgroundColor: badgeCondoModal.fundo },
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.statusBadgeTexto,
                                        { color: badgeCondoModal.cor },
                                    ]}
                                >
                                    {badgeCondoModal.texto}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.modalLinha}>
                            <Text style={styles.modalRotulo}>Unidade</Text>
                            <Text style={styles.modalDado}>
                                Bloco {cobrancaCondoSelecionada.bloco} · Unid.{" "}
                                {cobrancaCondoSelecionada.unidade}
                            </Text>
                        </View>

                        <View style={styles.modalLinha}>
                            <Text style={styles.modalRotulo}>Vencimento</Text>
                            <Text style={styles.modalDado}>
                                {formatarDataIso(cobrancaCondoSelecionada.data_vencimento)}
                            </Text>
                        </View>

                        <View style={styles.modalLinha}>
                            <Text style={styles.modalRotulo}>Pagamento registrado</Text>
                            <Text style={styles.modalDado}>
                                {formatarDataIso(cobrancaCondoSelecionada.data_pagamento)}
                            </Text>
                        </View>

                        <Text style={styles.notaRodape}>
                            Os pagamentos são registrados pela gestão do condomínio. Esta tela é
                            de consulta.
                        </Text>
                    </View>
                )}
            </ModalBase>
        </>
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
        },
        header: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
            marginBottom: 16,
        },
        headerAcoes: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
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
        seletorMes: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 10,
            paddingVertical: 6,
            gap: 6,
        },
        mesTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.texto,
        },
        containerAbas: {
            flexDirection: "row",
            backgroundColor: cores.abasFundo,
            borderRadius: 12,
            padding: 4,
            marginBottom: 14,
            gap: 4,
        },
        abaItem: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 10,
            paddingHorizontal: 8,
            borderRadius: 8,
            gap: 6,
        },
        abaItemAtiva: {
            backgroundColor: cores.superficie,
            elevation: 1,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.08,
            shadowRadius: 2,
        },
        abaTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSuave,
        },
        abaTextoAtivo: {
            fontFamily: "Inter_700Bold",
            color: cores.primaria,
        },
        cardSaldo: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 18,
            marginBottom: 12,
            elevation: 2,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
        },
        cardSaldoLabel: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSuave,
            marginBottom: 4,
        },
        cardSaldoValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 28,
            color: cores.primaria,
        },
        saldoDivisor: {
            height: 1,
            backgroundColor: cores.bordaSutil,
            marginVertical: 14,
        },
        resumoLinha: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
        },
        resumoColuna: {
            flex: 1,
        },
        divisorVertical: {
            width: 1,
            height: 36,
            backgroundColor: cores.bordaSutil,
            marginHorizontal: 12,
        },
        iconeRotulo: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginBottom: 4,
        },
        miniBadgeIcon: {
            width: 18,
            height: 18,
            borderRadius: 9,
            justifyContent: "center",
            alignItems: "center",
        },
        resumoRotulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
        },
        resumoValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 14.5,
        },
        kpiLinha: {
            flexDirection: "row",
            gap: 10,
            marginBottom: 14,
        },
        kpiCard: {
            flex: 1,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 16,
            padding: 12,
            elevation: 1,
        },
        kpiLabel: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.textoSuave,
            marginBottom: 2,
        },
        kpiValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 18,
            color: cores.texto,
        },
        kpiSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 10.5,
            color: cores.textoSuave,
            marginTop: 2,
        },
        botaoPrincipal: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.primaria,
            borderRadius: 12,
            paddingVertical: 12,
            paddingHorizontal: 16,
            gap: 6,
            marginBottom: 14,
            elevation: 1,
        },
        botaoPrincipalTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
            color: cores.branco,
        },
        filtrosScroll: {
            marginBottom: 8,
        },
        filtrosScrollGrande: {
            marginBottom: 14,
        },
        filtrosLinhaScroll: {
            flexDirection: "row",
            gap: 8,
        },
        chip: {
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: cores.superficie,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: cores.borda,
        },
        chipAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        chipTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.textoSuave,
        },
        chipTextoAtivo: {
            color: cores.branco,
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
        carregandoBox: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingVertical: 28,
        },
        carregandoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.textoSuave,
        },
        cardLista: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 16,
            marginBottom: 12,
            elevation: 2,
        },
        listaHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
        },
        listaTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
            color: cores.texto,
        },
        listaSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
        },
        itemLinha: {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 12,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },
        itemIconeContainer: {
            width: 38,
            height: 38,
            borderRadius: 10,
            backgroundColor: cores.primariaFundo,
            justifyContent: "center",
            alignItems: "center",
            marginRight: 10,
        },
        itemInfo: {
            flex: 1,
            marginRight: 8,
        },
        itemTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
            marginBottom: 2,
        },
        itemSubtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
        },
        itemValorContainer: {
            alignItems: "flex-end",
        },
        itemValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
            color: cores.texto,
            marginBottom: 4,
        },
        statusBadge: {
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 6,
        },
        statusBadgeTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 10.5,
        },
        estadoVazio: {
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 30,
            gap: 8,
        },
        estadoVazioTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 14,
            color: cores.texto,
        },
        estadoVazioSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            textAlign: "center",
            paddingHorizontal: 20,
        },
        paginacao: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
        },
        botaoPaginacao: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 14,
            paddingVertical: 8,
        },
        botaoPaginacaoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.primaria,
        },
        paginacaoTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.textoSuave,
        },
        notaRodape: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            lineHeight: 18,
        },
        modalConteudo: {
            gap: 10,
        },
        modalValorCard: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.bordaSutil,
            borderRadius: 12,
            padding: 14,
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
        modalBloco: {
            paddingTop: 6,
            gap: 4,
        },
        modalTextoBloco: {
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.texto,
            lineHeight: 19,
        },
        modalRodape: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
        },
        botaoModalSecundario: {
            flex: 1,
            minWidth: 80,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingVertical: 11,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.superficie,
        },
        botaoModalSecundarioTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.textoSecundario,
        },
        botaoModalCancelar: {
            flex: 1,
            minWidth: 100,
            flexDirection: "row",
            gap: 5,
            borderWidth: 1,
            borderColor: cores.erroBorda,
            borderRadius: 10,
            paddingVertical: 11,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.erroFundo,
        },
        botaoModalCancelarTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.erro,
        },
        botaoModalConfirmar: {
            flex: 1.3,
            minWidth: 110,
            flexDirection: "row",
            gap: 5,
            borderRadius: 10,
            paddingVertical: 11,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: ehEscuro ? "#16A34A" : cores.sucesso,
        },
        botaoModalConfirmarTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.branco,
        },
    });
