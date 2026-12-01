import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    TextInput,
    Platform,
    Alert,
    useWindowDimensions
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../auth/AuthContext";
import { BotaoTema } from "@/components/SeletorTema";
import { CampoData } from "@/components/CampoData";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import {
    getRelatorioFluxo,
    getRelatorioCategorias,
    getRelatorioInadimplencia,
    RelatorioFluxoResponse,
    RelatorioCategoriasResponse,
    RelatorioInadimplenciaResponse,
    FiltroPeriodoRelatorio,
    UnidadeInadimplenteItem
} from "@/services/financeiroService";
import {
    dataBrParaIso,
    formatarDataIso,
    formatarMoeda,
    normalizarTexto,
    validarDataBr
} from "@/utils/formatadores";

type TipoAba = "fluxo" | "categorias" | "inadimplencia";
type PresetPeriodo = "tudo" | "mes_atual" | "30_dias" | "90_dias" | "ano_atual" | "personalizado";
type OrdemInadimplencia = "valor" | "atraso" | "unidade";

function calcularDatasPreset(preset: PresetPeriodo): FiltroPeriodoRelatorio {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth() + 1;
    const pad = (n: number) => n.toString().padStart(2, "0");

    const hojeStr = `${ano}-${pad(mes)}-${pad(hoje.getDate())}`;

    if (preset === "tudo") {
        return { data_inicio: undefined, data_fim: undefined };
    }

    if (preset === "mes_atual") {
        const primeiroDia = `${ano}-${pad(mes)}-01`;
        const ultimoDiaNum = new Date(ano, mes, 0).getDate();
        const ultimoDia = `${ano}-${pad(mes)}-${pad(ultimoDiaNum)}`;
        return { data_inicio: primeiroDia, data_fim: ultimoDia };
    }

    if (preset === "30_dias") {
        const d30 = new Date();
        d30.setDate(d30.getDate() - 30);
        const inicio = `${d30.getFullYear()}-${pad(d30.getMonth() + 1)}-${pad(d30.getDate())}`;
        return { data_inicio: inicio, data_fim: hojeStr };
    }

    if (preset === "90_dias") {
        const d90 = new Date();
        d90.setDate(d90.getDate() - 90);
        const inicio = `${d90.getFullYear()}-${pad(d90.getMonth() + 1)}-${pad(d90.getDate())}`;
        return { data_inicio: inicio, data_fim: hojeStr };
    }

    if (preset === "ano_atual") {
        return { data_inicio: `${ano}-01-01`, data_fim: `${ano}-12-31` };
    }

    return {};
}

export function RelatoriosFinanceirosScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { usuario, loadingAuth } = useAuth();
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
    const { width } = useWindowDimensions();
    const telaCompacta = width < 768;
    const ehDesktop = Platform.OS === "web" && width >= 768;

    useEffect(() => {
        if (!loadingAuth) {
            if (!usuario) {
                router.replace('/auth/login');
            } else if (!usuario.condominioId) {
                router.replace('/auth/condominio');
            } else if (usuario.papel === 'morador') {
                router.replace('/morador/inicio');
            }
        }
    }, [usuario, loadingAuth]);

    // Abas e Filtros
    const [abaAtiva, setAbaAtiva] = useState<TipoAba>("fluxo");
    const [presetSelecionado, setPresetSelecionado] = useState<PresetPeriodo>("mes_atual");
    const [dataInicioInput, setDataInicioInput] = useState<string>("");
    const [dataFimInput, setDataFimInput] = useState<string>("");
    const [filtroAtivo, setFiltroAtivo] = useState<FiltroPeriodoRelatorio>(() => calcularDatasPreset("mes_atual"));

    // Dados dos Relatórios
    const chaveConsulta = JSON.stringify([usuario?.condominioId, filtroAtivo.data_inicio, filtroAtivo.data_fim]);
    const [relatorios, setRelatorios] = useState<{
        chave: string;
        fluxo: RelatorioFluxoResponse;
        categorias: RelatorioCategoriasResponse;
        inadimplencia: RelatorioInadimplenciaResponse;
    } | null>(null);
    // A chave impede exibir dados de outro período já no primeiro render do filtro.
    const dadosAtuais = relatorios?.chave === chaveConsulta ? relatorios : null;
    const relFluxo = dadosAtuais?.fluxo;
    const relCategorias = dadosAtuais?.categorias;
    const relInadimplencia = dadosAtuais?.inadimplencia;
    const requisicaoAtual = useRef(0);
    const [falhaConsulta, setFalhaConsulta] = useState<{ chave: string; mensagem: string } | null>(null);
    const erroAtual = falhaConsulta?.chave === chaveConsulta ? falhaConsulta.mensagem : null;
    const [buscaUnidade, setBuscaUnidade] = useState("");
    const [blocoSelecionado, setBlocoSelecionado] = useState<string | null>(null);
    const [ordemInadimplencia, setOrdemInadimplencia] = useState<OrdemInadimplencia>("valor");

    // Estados de UI
    const [carregando, setCarregando] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [unidadesExpandidas, setUnidadesExpandidas] = useState<{ [id: string]: boolean }>({});

    // Carregamento dos dados
    const carregarRelatorios = useCallback(async (isRefresh = false) => {
        if (!usuario?.condominioId) return;
        const numeroRequisicao = ++requisicaoAtual.current;
        setFalhaConsulta(null);

        if (isRefresh) {
            setRefreshing(true);
        } else {
            setCarregando(true);
        }

        try {
            const params: FiltroPeriodoRelatorio = {};
            if (filtroAtivo.data_inicio) params.data_inicio = filtroAtivo.data_inicio;
            if (filtroAtivo.data_fim) params.data_fim = filtroAtivo.data_fim;

            const [fluxoRes, categoriasRes, inadRes] = await Promise.all([
                getRelatorioFluxo(usuario.condominioId, params),
                getRelatorioCategorias(usuario.condominioId, params),
                getRelatorioInadimplencia(usuario.condominioId, params)
            ]);

            if (numeroRequisicao !== requisicaoAtual.current) return;
            setRelatorios({ chave: chaveConsulta, fluxo: fluxoRes, categorias: categoriasRes, inadimplencia: inadRes });
        } catch (error: any) {
            if (numeroRequisicao !== requisicaoAtual.current) return;
            console.error("Erro ao carregar relatórios financeiros:", error);
            const msg = error?.response?.data?.erro || "Erro ao gerar os relatórios financeiros.";
            setFalhaConsulta({ chave: chaveConsulta, mensagem: msg });
        } finally {
            if (numeroRequisicao === requisicaoAtual.current) {
                setCarregando(false);
                setRefreshing(false);
            }
        }
    }, [usuario?.condominioId, filtroAtivo, chaveConsulta]);

    useEffect(() => {
        carregarRelatorios();
        return () => { requisicaoAtual.current += 1; };
    }, [carregarRelatorios]);

    useEffect(() => {
        setBuscaUnidade("");
        setBlocoSelecionado(null);
        setUnidadesExpandidas({});
    }, [chaveConsulta]);

    const blocosDisponiveis = useMemo(() =>
        [...new Set(relInadimplencia?.unidades.map(unidade => unidade.bloco) ?? [])]
            .sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true })), [relInadimplencia]);
    const blocoAtivo = blocoSelecionado !== null && blocosDisponiveis.includes(blocoSelecionado) ? blocoSelecionado : null;
    const unidadesFiltradas = useMemo(() => {
        const busca = normalizarTexto(buscaUnidade);
        return (relInadimplencia?.unidades ?? [])
            .filter(unidade => (blocoAtivo === null || unidade.bloco === blocoAtivo) &&
                normalizarTexto(`${unidade.unidade} ${unidade.morador} ${unidade.bloco}`).includes(busca))
            .sort((a, b) => {
                const desempate = a.bloco.localeCompare(b.bloco, "pt-BR", { numeric: true }) ||
                    a.unidade.localeCompare(b.unidade, "pt-BR", { numeric: true }) || a.unidade_id.localeCompare(b.unidade_id);
                if (ordemInadimplencia === "valor") return b.valor_total_devido - a.valor_total_devido || desempate;
                if (ordemInadimplencia === "atraso") return b.maior_atraso_dias - a.maior_atraso_dias || desempate;
                return desempate;
            });
    }, [relInadimplencia, buscaUnidade, blocoAtivo, ordemInadimplencia]);

    // Aplicação de presets de período
    function handleSelecionarPreset(preset: PresetPeriodo) {
        setPresetSelecionado(preset);
        if (preset !== "personalizado") {
            const novasDatas = calcularDatasPreset(preset);
            setDataInicioInput(novasDatas.data_inicio ? formatarDataIso(novasDatas.data_inicio) : "");
            setDataFimInput(novasDatas.data_fim ? formatarDataIso(novasDatas.data_fim) : "");
            setFiltroAtivo(novasDatas);
        }
    }

    function handleAplicarFiltroPersonalizado() {
        const inicioTexto = dataInicioInput.trim();
        const fimTexto = dataFimInput.trim();

        if (inicioTexto && !validarDataBr(inicioTexto)) {
            const msg = "Informe a data inicial no formato DD/MM/AAAA.";
            if (Platform.OS === "web") window.alert(msg);
            else Alert.alert("Atenção", msg);
            return;
        }

        if (fimTexto && !validarDataBr(fimTexto)) {
            const msg = "Informe a data final no formato DD/MM/AAAA.";
            if (Platform.OS === "web") window.alert(msg);
            else Alert.alert("Atenção", msg);
            return;
        }

        const dataInicioIso = inicioTexto ? dataBrParaIso(inicioTexto) : undefined;
        const dataFimIso = fimTexto ? dataBrParaIso(fimTexto) : undefined;

        if (dataInicioIso && dataFimIso && dataInicioIso > dataFimIso) {
            const msg = "A data inicial não pode ser posterior à data final.";
            if (Platform.OS === "web") window.alert(msg);
            else Alert.alert("Atenção", msg);
            return;
        }

        setFiltroAtivo({
            data_inicio: dataInicioIso,
            data_fim: dataFimIso
        });
    }

    function handleLimparFiltros() {
        setPresetSelecionado("tudo");
        setDataInicioInput("");
        setDataFimInput("");
        setFiltroAtivo({});
    }

    function toggleUnidade(unidadeId: string) {
        setUnidadesExpandidas(prev => ({
            ...prev,
            [unidadeId]: !prev[unidadeId]
        }));
    }

    function handleImprimir() {
        if (Platform.OS === "web") {
            window.print();
        } else {
            Alert.alert("Exportar Relatório", "Para salvar em PDF ou imprimir, acesse o CondoSmart pelo navegador.");
        }
    }

    // Totais calculados
    const totalReceitas = relFluxo?.totais?.receitas_total ?? 0;
    const totalDespesasPagas = relFluxo?.totais?.despesas_pagas ?? 0;
    const totalDespesasPendentes = relFluxo?.totais?.despesas_pendentes ?? 0;
    const saldoPeriodo = relFluxo?.totais?.saldo_periodo ?? 0;
    const taxaInadimplencia = relInadimplencia?.resumo?.taxa_inadimplencia_unidades ?? 0;
    const valorInadimplente = relInadimplencia?.resumo?.valor_total_inadimplente ?? 0;

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + 12 }]}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => carregarRelatorios(true)}
                    colors={[cores.primaria]}
                    tintColor={cores.primaria}
                />
            }
        >
            {/* Header com Navegação e Botão de Impressão */}
            <View style={styles.header}>
                <View style={styles.headerEsquerda}>
                    <TouchableOpacity
                        style={styles.botaoVoltar}
                        onPress={() => router.back()}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="chevron-back" size={20} color={cores.texto} />
                    </TouchableOpacity>
                    <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={styles.titulo}>Relatórios Financeiros</Text>
                        <Text style={styles.subtitulo}>Balancete, evolução e inadimplência</Text>
                    </View>
                </View>

                {!ehDesktop && <BotaoTema compacto />}

                {/* Botão de Imprimir (Precisa de ajuste) */}
                {/* <TouchableOpacity
                    style={styles.botaoImprimir}
                    onPress={handleImprimir}
                    activeOpacity={0.8}
                >
                    <Ionicons name="print-outline" size={17} color={cores.primaria} />
                    <Text style={styles.botaoImprimirTexto}>Imprimir / PDF</Text>
                </TouchableOpacity> */}
            </View>

            {/* Seletor de Período Opcional */}
            <View style={styles.cardFiltros}>
                <View style={styles.filtroTopo}>
                    <View style={styles.filtroTituloRow}>
                        <Ionicons name="calendar-outline" size={16} color={cores.primaria} />
                        <Text style={styles.filtroTitulo}>Período de Análise</Text>
                    </View>
                    {(filtroAtivo.data_inicio || filtroAtivo.data_fim) && (
                        <TouchableOpacity onPress={handleLimparFiltros} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Text style={styles.botaoLimparTexto}>Limpar Filtro</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Pílulas de Presets */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsScroll}>
                    <View style={styles.presetsLinha}>
                        <TouchableOpacity
                            style={[styles.pilulaPreset, presetSelecionado === "mes_atual" && styles.pilulaPresetAtiva]}
                            onPress={() => handleSelecionarPreset("mes_atual")}
                        >
                            <Text style={[styles.pilulaPresetTexto, presetSelecionado === "mes_atual" && styles.pilulaPresetTextoAtiva]}>
                                Mês Atual
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.pilulaPreset, presetSelecionado === "30_dias" && styles.pilulaPresetAtiva]}
                            onPress={() => handleSelecionarPreset("30_dias")}
                        >
                            <Text style={[styles.pilulaPresetTexto, presetSelecionado === "30_dias" && styles.pilulaPresetTextoAtiva]}>
                                Últimos 30 dias
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.pilulaPreset, presetSelecionado === "90_dias" && styles.pilulaPresetAtiva]}
                            onPress={() => handleSelecionarPreset("90_dias")}
                        >
                            <Text style={[styles.pilulaPresetTexto, presetSelecionado === "90_dias" && styles.pilulaPresetTextoAtiva]}>
                                Últimos 90 dias
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.pilulaPreset, presetSelecionado === "ano_atual" && styles.pilulaPresetAtiva]}
                            onPress={() => handleSelecionarPreset("ano_atual")}
                        >
                            <Text style={[styles.pilulaPresetTexto, presetSelecionado === "ano_atual" && styles.pilulaPresetTextoAtiva]}>
                                Ano Atual
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.pilulaPreset, presetSelecionado === "tudo" && styles.pilulaPresetAtiva]}
                            onPress={() => handleSelecionarPreset("tudo")}
                        >
                            <Text style={[styles.pilulaPresetTexto, presetSelecionado === "tudo" && styles.pilulaPresetTextoAtiva]}>
                                Todo o Histórico
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.pilulaPreset, presetSelecionado === "personalizado" && styles.pilulaPresetAtiva]}
                            onPress={() => handleSelecionarPreset("personalizado")}
                        >
                            <Text style={[styles.pilulaPresetTexto, presetSelecionado === "personalizado" && styles.pilulaPresetTextoAtiva]}>
                                Personalizado
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>

                {/* Campos de Data Completa quando Personalizado */}
                {presetSelecionado === "personalizado" && (
                    <View style={styles.inputsDataLinha}>
                        <CampoData
                            label="De:"
                            placeholder="DD/MM/AAAA"
                            placeholderTextColor={cores.textoSuave}
                            value={dataInicioInput}
                            onChangeText={setDataInicioInput}
                            containerStyle={styles.campoData}
                            labelStyle={styles.labelData}
                            style={[styles.inputData, { marginBottom: 0, paddingVertical: 0 }]}
                        />

                        <CampoData
                            label="Até:"
                            placeholder="DD/MM/AAAA"
                            placeholderTextColor={cores.textoSuave}
                            value={dataFimInput}
                            onChangeText={setDataFimInput}
                            containerStyle={styles.campoData}
                            labelStyle={styles.labelData}
                            style={[styles.inputData, { marginBottom: 0, paddingVertical: 0 }]}
                        />

                        <TouchableOpacity
                            style={styles.botaoAplicarData}
                            onPress={handleAplicarFiltroPersonalizado}
                        >
                            <Ionicons name="search" size={16} color={cores.branco} />
                            <Text style={styles.botaoAplicarTexto}>Filtrar</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Indicador de período ativo */}
                <View style={styles.periodoAtivoBadge}>
                    <Text style={styles.periodoAtivoTexto}>
                        Período aplicado:{" "}
                        <Text style={{ fontFamily: "Inter_700Bold" }}>
                            {filtroAtivo.data_inicio ? formatarDataIso(filtroAtivo.data_inicio) : "Início"}
                        </Text>
                        {" até "}
                        <Text style={{ fontFamily: "Inter_700Bold" }}>
                            {filtroAtivo.data_fim ? formatarDataIso(filtroAtivo.data_fim) : "Hoje"}
                        </Text>
                    </Text>
                </View>
            </View>

            {/* Cards de Resumo Executivo */}
            {dadosAtuais && <View style={styles.gridResumo}>
                {/* Entradas */}
                <View style={styles.cardResumo}>
                    <View style={styles.cardResumoTopo}>
                        <View style={[styles.miniIcone, { backgroundColor: cores.sucessoFundo }]}>
                            <Ionicons name="arrow-up" size={14} color={cores.sucesso} />
                        </View>
                        <Text style={styles.cardResumoRotulo}>Total de Entradas</Text>
                    </View>
                    <Text style={[styles.cardResumoValor, { color: cores.sucesso }]}>
                        {formatarMoeda(totalReceitas)}
                    </Text>
                    <Text style={styles.cardResumoSub}>Taxas pagas + Aportes</Text>
                </View>

                {/* Saídas */}
                <View style={styles.cardResumo}>
                    <View style={styles.cardResumoTopo}>
                        <View style={[styles.miniIcone, { backgroundColor: cores.erroFundo }]}>
                            <Ionicons name="arrow-down" size={14} color={cores.erro} />
                        </View>
                        <Text style={styles.cardResumoRotulo}>Despesas Pagas</Text>
                    </View>
                    <Text style={[styles.cardResumoValor, { color: cores.erro }]}>
                        {formatarMoeda(totalDespesasPagas)}
                    </Text>
                    <Text style={styles.cardResumoSub}>
                        {totalDespesasPendentes > 0 ? `+ ${formatarMoeda(totalDespesasPendentes)} a pagar` : "Nenhuma pendente"}
                    </Text>
                </View>

                {/* Saldo Líquido */}
                <View style={styles.cardResumo}>
                    <View style={styles.cardResumoTopo}>
                        <View style={[styles.miniIcone, { backgroundColor: saldoPeriodo >= 0 ? cores.primariaFundo : cores.erroFundo }]}>
                            <Ionicons name="wallet-outline" size={14} color={saldoPeriodo >= 0 ? cores.primaria : cores.erro} />
                        </View>
                        <Text style={styles.cardResumoRotulo}>Resultado / Saldo</Text>
                    </View>
                    <Text style={[styles.cardResumoValor, { color: saldoPeriodo >= 0 ? cores.primaria : cores.erro }]}>
                        {formatarMoeda(saldoPeriodo)}
                    </Text>
                    <Text style={styles.cardResumoSub}>
                        {saldoPeriodo >= 0 ? "Superávit do período" : "Déficit do período"}
                    </Text>
                </View>

                {/* Inadimplência */}
                <View style={styles.cardResumo}>
                    <View style={styles.cardResumoTopo}>
                        <View style={[styles.miniIcone, { backgroundColor: cores.avisoFundoClaro }]}>
                            <Ionicons name="alert-circle-outline" size={14} color={cores.aviso} />
                        </View>
                        <Text style={styles.cardResumoRotulo}>Inadimplência</Text>
                    </View>
                    <Text style={[styles.cardResumoValor, { color: cores.aviso }]}>
                        {taxaInadimplencia.toFixed(1)}%
                    </Text>
                    <Text style={styles.cardResumoSub}>
                        Total devido: {formatarMoeda(valorInadimplente)}
                    </Text>
                </View>
            </View>}

            {/* Seletor de Abas do Relatório */}
            <View style={styles.containerAbas}>
                <TouchableOpacity
                    style={[styles.abaItem, abaAtiva === "fluxo" && styles.abaItemAtiva]}
                    onPress={() => setAbaAtiva("fluxo")}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name="trending-up-outline"
                        size={17}
                        color={abaAtiva === "fluxo" ? cores.primaria : cores.textoSuave}
                    />
                    <Text style={[styles.abaTexto, abaAtiva === "fluxo" && styles.abaTextoAtiva]}>
                        Fluxo Diário
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.abaItem, abaAtiva === "categorias" && styles.abaItemAtiva]}
                    onPress={() => setAbaAtiva("categorias")}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name="pie-chart-outline"
                        size={17}
                        color={abaAtiva === "categorias" ? cores.primaria : cores.textoSuave}
                    />
                    <Text style={[styles.abaTexto, abaAtiva === "categorias" && styles.abaTextoAtiva]}>
                        Por Categoria
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.abaItem, abaAtiva === "inadimplencia" && styles.abaItemAtiva]}
                    onPress={() => setAbaAtiva("inadimplencia")}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name="people-outline"
                        size={17}
                        color={abaAtiva === "inadimplencia" ? cores.primaria : cores.textoSuave}
                    />
                    <Text style={[styles.abaTexto, abaAtiva === "inadimplencia" && styles.abaTextoAtiva]}>
                        Inadimplência ({relInadimplencia?.unidades?.length ?? 0})
                    </Text>
                </TouchableOpacity>
            </View>

            {erroAtual && (
                <View style={styles.cardVazio} accessibilityRole="alert">
                    <Text style={styles.cardVazioTitulo}>Não foi possível atualizar os relatórios</Text>
                    <Text style={styles.cardVazioSub}>{erroAtual}</Text>
                    <TouchableOpacity style={styles.botaoAplicarData} onPress={() => carregarRelatorios()} accessibilityRole="button">
                        <Text style={styles.botaoAplicarTexto}>Tentar novamente</Text>
                    </TouchableOpacity>
                </View>
            )}
            {(carregando && !refreshing) || (!dadosAtuais && !erroAtual) ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={cores.primaria} />
                    <Text style={styles.loadingTexto}>Consolidando dados financeiros...</Text>
                </View>
            ) : dadosAtuais ? (
                <>
                    {/* ==================================================== */}
                    {/* ABA 1: FLUXO DE CAIXA (DIÁRIO POR DATA COMPLETA)     */}
                    {/* ==================================================== */}
                    {abaAtiva === "fluxo" && (
                        <View style={styles.secaoConteudo}>
                            <View style={styles.secaoHeaderLinha}>
                                <Text style={styles.secaoTitulo}>Evolução Cronológica por Data</Text>
                                <Text style={styles.secaoSubtitulo}>
                                    {relFluxo?.itens?.length ?? 0} data(s) com movimentação
                                </Text>
                            </View>

                            {!relFluxo || relFluxo.itens.length === 0 ? (
                                <View style={styles.cardVazio}>
                                    <Ionicons name="calendar-outline" size={38} color={cores.borda} />
                                    <Text style={styles.cardVazioTitulo}>Nenhuma movimentação no período</Text>
                                    <Text style={styles.cardVazioSub}>
                                        Tente selecionar outro intervalo ou limpar o filtro de período.
                                    </Text>
                                </View>
                            ) : telaCompacta ? (
                                <View style={styles.listaFluxoMobile}>
                                    {relFluxo.itens.map(item => (
                                        <View key={item.data} style={styles.cardFluxoMobile}>
                                            <View style={styles.fluxoMobileTopo}>
                                                <Text style={styles.fluxoMobileData}>{formatarDataIso(item.data)}</Text>
                                                <Ionicons name="calendar-outline" size={18} color={cores.primaria} />
                                            </View>
                                            <View style={styles.fluxoMobileValores}>
                                                <View style={styles.fluxoMobileColuna}>
                                                    <Text style={styles.fluxoMobileRotulo}>Entradas</Text>
                                                    <Text style={[styles.fluxoMobileValor, { color: cores.sucesso }]}>{formatarMoeda(item.receitas)}</Text>
                                                </View>
                                                <View style={styles.fluxoMobileColuna}>
                                                    <Text style={styles.fluxoMobileRotulo}>Saídas pagas</Text>
                                                    <Text style={[styles.fluxoMobileValor, { color: cores.erro }]}>{formatarMoeda(item.despesas_pagas)}</Text>
                                                </View>
                                            </View>
                                            <View style={styles.fluxoMobileValores}>
                                                <View style={styles.fluxoMobileColuna}>
                                                    <Text style={styles.fluxoMobileRotulo}>Saldo do dia</Text>
                                                    <Text style={[styles.fluxoMobileValor, { color: item.saldo >= 0 ? cores.sucesso : cores.erro }]}>{formatarMoeda(item.saldo)}</Text>
                                                </View>
                                                <View style={styles.fluxoMobileColuna}>
                                                    <Text style={styles.fluxoMobileRotulo}>Acumulado no período</Text>
                                                    <Text style={[styles.fluxoMobileValor, { color: item.saldo_acumulado >= 0 ? cores.primaria : cores.erro }]}>{formatarMoeda(item.saldo_acumulado)}</Text>
                                                </View>
                                            </View>
                                        </View>
                                    ))}
                                    <View style={styles.cardFluxoMobile}>
                                        <Text style={styles.fluxoMobileData}>Totais do período</Text>
                                        <Text style={styles.fluxoMobileRotulo}>Entradas: {formatarMoeda(relFluxo.totais.receitas_total)}</Text>
                                        <Text style={styles.fluxoMobileRotulo}>Saídas pagas: {formatarMoeda(relFluxo.totais.despesas_pagas)}</Text>
                                        <Text style={[styles.fluxoMobileValor, { color: saldoPeriodo >= 0 ? cores.primaria : cores.erro }]}>Saldo: {formatarMoeda(saldoPeriodo)}</Text>
                                    </View>
                                </View>
                            ) : (
                                <View style={styles.tabelaContainer}>
                                    {/* Cabeçalho da Tabela */}
                                    <View style={styles.tabelaCabecalho}>
                                        <Text style={[styles.tabelaTh, { flex: 1.2 }]}>Data</Text>
                                        <Text style={[styles.tabelaTh, { flex: 1.2, textAlign: "right" }]}>Entradas</Text>
                                        <Text style={[styles.tabelaTh, { flex: 1.2, textAlign: "right" }]}>Saídas</Text>
                                        <Text style={[styles.tabelaTh, { flex: 1.2, textAlign: "right" }]}>Saldo Dia</Text>
                                        <Text style={[styles.tabelaTh, { flex: 1.3, textAlign: "right" }]}>Acumulado</Text>
                                    </View>

                                    {/* Linhas da Tabela */}
                                    {relFluxo.itens.map((item, index) => {
                                        const saldoPositivo = item.saldo >= 0;
                                        return (
                                            <View
                                                key={item.data}
                                                style={[
                                                    styles.tabelaLinha,
                                                    index % 2 === 1 && styles.tabelaLinhaPar
                                                ]}
                                            >
                                                <View style={{ flex: 1.2 }}>
                                                    <Text style={styles.tabelaTdData}>
                                                        {formatarDataIso(item.data)}
                                                    </Text>
                                                </View>

                                                <View style={{ flex: 1.2, alignItems: "flex-end" }}>
                                                    <Text style={[styles.tabelaTdValor, { color: item.receitas > 0 ? cores.sucesso : cores.textoSuave }]}>
                                                        {item.receitas > 0 ? `+${formatarMoeda(item.receitas)}` : "-"}
                                                    </Text>
                                                </View>

                                                <View style={{ flex: 1.2, alignItems: "flex-end" }}>
                                                    <Text style={[styles.tabelaTdValor, { color: item.despesas_pagas > 0 ? cores.erro : cores.textoSuave }]}>
                                                        {item.despesas_pagas > 0 ? `-${formatarMoeda(item.despesas_pagas)}` : "-"}
                                                    </Text>
                                                </View>

                                                <View style={{ flex: 1.2, alignItems: "flex-end" }}>
                                                    <Text style={[styles.tabelaTdValor, { color: saldoPositivo ? cores.sucesso : cores.erro, fontFamily: "Inter_600SemiBold" }]}>
                                                        {formatarMoeda(item.saldo)}
                                                    </Text>
                                                </View>

                                                <View style={{ flex: 1.3, alignItems: "flex-end" }}>
                                                    <Text style={[styles.tabelaTdValor, { color: item.saldo_acumulado >= 0 ? cores.primaria : cores.erro, fontFamily: "Inter_700Bold" }]}>
                                                        {formatarMoeda(item.saldo_acumulado)}
                                                    </Text>
                                                </View>
                                            </View>
                                        );
                                    })}

                                    {/* Rodapé de Totais */}
                                    <View style={styles.tabelaRodape}>
                                        <Text style={[styles.tabelaTh, { flex: 1.2, fontFamily: "Inter_700Bold" }]}>TOTAIS</Text>
                                        <Text style={[styles.tabelaTdValor, { flex: 1.2, textAlign: "right", color: cores.sucesso, fontFamily: "Inter_700Bold" }]}>
                                            +{formatarMoeda(relFluxo.totais.receitas_total)}
                                        </Text>
                                        <Text style={[styles.tabelaTdValor, { flex: 1.2, textAlign: "right", color: cores.erro, fontFamily: "Inter_700Bold" }]}>
                                            -{formatarMoeda(relFluxo.totais.despesas_pagas)}
                                        </Text>
                                        <Text style={[styles.tabelaTdValor, { flex: 1.2, textAlign: "right", color: relFluxo.totais.saldo_periodo >= 0 ? cores.sucesso : cores.erro, fontFamily: "Inter_700Bold" }]}>
                                            {formatarMoeda(relFluxo.totais.saldo_periodo)}
                                        </Text>
                                        <Text style={[styles.tabelaTdValor, { flex: 1.3, textAlign: "right", color: relFluxo.totais.saldo_periodo >= 0 ? cores.primaria : cores.erro, fontFamily: "Inter_800ExtraBold" }]}>
                                            {formatarMoeda(relFluxo.totais.saldo_periodo)}
                                        </Text>
                                    </View>
                                </View>
                            )}
                        </View>
                    )}

                    {/* ==================================================== */}
                    {/* ABA 2: DISTRIBUIÇÃO POR CATEGORIA (DRE)               */}
                    {/* ==================================================== */}
                    {abaAtiva === "categorias" && (
                        <View style={styles.secaoConteudo}>
                            {/* Despesas por Categoria */}
                            <View style={styles.blocoCategorias}>
                                <View style={styles.blocoHeader}>
                                    <View style={[styles.miniIcone, { backgroundColor: cores.erroFundo }]}>
                                        <Ionicons name="arrow-down" size={14} color={cores.erro} />
                                    </View>
                                    <Text style={styles.blocoTitulo}>Despesas por Categoria</Text>
                                    <Text style={styles.blocoTotal}>
                                        {formatarMoeda(relCategorias?.total_despesas)}
                                    </Text>
                                </View>

                                {!relCategorias || relCategorias.despesas_por_categoria.length === 0 ? (
                                    <View style={styles.cardVazioMini}>
                                        <Text style={styles.cardVazioSub}>Nenhuma despesa registrada no período.</Text>
                                    </View>
                                ) : (
                                    relCategorias.despesas_por_categoria.map(cat => (
                                        <View key={cat.categoria_id || cat.categoria_nome} style={styles.categoriaCard}>
                                            <View style={styles.categoriaLinhaSuperior}>
                                                <Text style={styles.categoriaNome}>{cat.categoria_nome}</Text>
                                                <Text style={styles.categoriaValorTotal}>
                                                    {formatarMoeda(cat.valor_total)}
                                                </Text>
                                            </View>

                                            {/* Barra de Progresso Proporcional */}
                                            <View style={styles.barraFundo}>
                                                <View
                                                    style={[
                                                        styles.barraPreenchimento,
                                                        { width: `${Math.min(cat.percentual, 100)}%`, backgroundColor: cores.erro }
                                                    ]}
                                                />
                                            </View>

                                            <View style={styles.categoriaDetalhesLinha}>
                                                <Text style={styles.categoriaDetalheTexto}>
                                                    {cat.percentual.toFixed(1)}% do total • {cat.quantidade} lançamento(s)
                                                </Text>
                                                {cat.valor_pendente && cat.valor_pendente > 0 ? (
                                                    <Text style={[styles.categoriaDetalheTexto, { color: cores.aviso }]}>
                                                        Pendente: {formatarMoeda(cat.valor_pendente)}
                                                    </Text>
                                                ) : null}
                                            </View>
                                        </View>
                                    ))
                                )}
                            </View>

                            {/* Receitas por Categoria */}
                            <View style={[styles.blocoCategorias, { marginTop: 24 }]}>
                                <View style={styles.blocoHeader}>
                                    <View style={[styles.miniIcone, { backgroundColor: cores.sucessoFundo }]}>
                                        <Ionicons name="arrow-up" size={14} color={cores.sucesso} />
                                    </View>
                                    <Text style={styles.blocoTitulo}>Entradas por Categoria</Text>
                                    <Text style={[styles.blocoTotal, { color: cores.sucesso }]}>
                                        {formatarMoeda(relCategorias?.total_receitas)}
                                    </Text>
                                </View>

                                {!relCategorias || relCategorias.receitas_por_categoria.length === 0 ? (
                                    <View style={styles.cardVazioMini}>
                                        <Text style={styles.cardVazioSub}>Nenhuma entrada registrada no período.</Text>
                                    </View>
                                ) : (
                                    relCategorias.receitas_por_categoria.map(cat => (
                                        <View key={cat.categoria_id || cat.categoria_nome} style={styles.categoriaCard}>
                                            <View style={styles.categoriaLinhaSuperior}>
                                                <Text style={styles.categoriaNome}>{cat.categoria_nome}</Text>
                                                <Text style={[styles.categoriaValorTotal, { color: cores.sucesso }]}>
                                                    {formatarMoeda(cat.valor_total)}
                                                </Text>
                                            </View>

                                            <View style={styles.barraFundo}>
                                                <View
                                                    style={[
                                                        styles.barraPreenchimento,
                                                        { width: `${Math.min(cat.percentual, 100)}%`, backgroundColor: cores.sucesso }
                                                    ]}
                                                />
                                            </View>

                                            <View style={styles.categoriaDetalhesLinha}>
                                                <Text style={styles.categoriaDetalheTexto}>
                                                    {cat.percentual.toFixed(1)}% das entradas • {cat.quantidade} recebimento(s)
                                                </Text>
                                            </View>
                                        </View>
                                    ))
                                )}
                            </View>
                        </View>
                    )}

                    {/* ==================================================== */}
                    {/* ABA 3: INADIMPLÊNCIA DETALHADA                       */}
                    {/* ==================================================== */}
                    {abaAtiva === "inadimplencia" && (
                        <View style={styles.secaoConteudo}>
                            {/* Resumo de Inadimplência */}
                            <View style={styles.blocoInadimplenciaResumo}>
                                <View style={styles.inadResumoItem}>
                                    <Text style={styles.inadResumoValor}>
                                        {relInadimplencia?.resumo?.unidades_inadimplentes ?? 0} / {relInadimplencia?.resumo?.total_unidades ?? 0}
                                    </Text>
                                    <Text style={styles.inadResumoLabel}>Unidades em Atraso</Text>
                                </View>

                                <View style={styles.divisorVertical} />

                                <View style={styles.inadResumoItem}>
                                    <Text style={[styles.inadResumoValor, { color: cores.erro }]}>
                                        {formatarMoeda(relInadimplencia?.resumo?.valor_total_inadimplente)}
                                    </Text>
                                    <Text style={styles.inadResumoLabel}>Valor Total em Atraso</Text>
                                </View>

                                <View style={styles.divisorVertical} />

                                <View style={styles.inadResumoItem}>
                                    <Text style={[styles.inadResumoValor, { color: cores.aviso }]}>
                                        {relInadimplencia?.resumo?.total_cobrancas_vencidas ?? 0}
                                    </Text>
                                    <Text style={styles.inadResumoLabel}>Cobranças Vencidas</Text>
                                </View>
                            </View>

                            {/* Lista de Unidades Inadimplentes */}
                            <Text style={[styles.secaoTitulo, { marginTop: 16, marginBottom: 12 }]}>
                                Unidades com Débitos Pendentes
                            </Text>

                            <View style={styles.filtrosInadimplencia}>
                                <Text style={styles.labelData}>Buscar unidade ou morador</Text>
                                <TextInput
                                    style={styles.inputBusca}
                                    value={buscaUnidade}
                                    onChangeText={setBuscaUnidade}
                                    placeholder="Ex.: 101 ou nome do morador"
                                    placeholderTextColor={cores.textoSuave}
                                    accessibilityLabel="Buscar unidade ou morador"
                                    autoCorrect={false}
                                />
                                <Text style={styles.labelData}>Bloco</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                    <View style={styles.presetsLinha}>
                                        {[null, ...blocosDisponiveis].map(bloco => (
                                            <TouchableOpacity
                                                key={bloco === null ? "todos" : `bloco:${bloco}`}
                                                style={[styles.pilulaPreset, blocoAtivo === bloco && styles.pilulaPresetAtiva]}
                                                onPress={() => setBlocoSelecionado(bloco)}
                                                accessibilityRole="button"
                                                accessibilityState={{ selected: blocoAtivo === bloco }}
                                            >
                                                <Text style={[styles.pilulaPresetTexto, blocoAtivo === bloco && styles.pilulaPresetTextoAtiva]}>{bloco === null ? "Todos os blocos" : bloco}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </ScrollView>
                                <Text style={styles.labelData}>Ordenar por</Text>
                                <View style={styles.ordenacaoLinha}>
                                    {([{ valor: "valor", texto: "Maior dívida" }, { valor: "atraso", texto: "Maior atraso" }, { valor: "unidade", texto: "Unidade" }] as const).map(opcao => (
                                        <TouchableOpacity
                                            key={opcao.valor}
                                            style={[styles.pilulaPreset, ordemInadimplencia === opcao.valor && styles.pilulaPresetAtiva]}
                                            onPress={() => setOrdemInadimplencia(opcao.valor)}
                                            accessibilityRole="button"
                                            accessibilityState={{ selected: ordemInadimplencia === opcao.valor }}
                                        >
                                            <Text style={[styles.pilulaPresetTexto, ordemInadimplencia === opcao.valor && styles.pilulaPresetTextoAtiva]}>{opcao.texto}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                                <Text style={styles.cardVazioSub}>
                                    {unidadesFiltradas.length} de {relInadimplencia?.unidades.length ?? 0} unidades • Resumo acima referente a todo o período
                                </Text>
                            </View>

                            {!relInadimplencia || relInadimplencia.unidades.length === 0 ? (
                                <View style={styles.cardVazio}>
                                    <Ionicons name="checkmark-circle-outline" size={42} color={cores.sucesso} />
                                    <Text style={[styles.cardVazioTitulo, { color: cores.sucesso }]}>
                                        Parabéns! Nenhuma inadimplência
                                    </Text>
                                    <Text style={styles.cardVazioSub}>
                                        Todas as unidades do condomínio estão com seus pagamentos em dia no período.
                                    </Text>
                                </View>
                            ) : unidadesFiltradas.length === 0 ? (
                                <View style={styles.cardVazio}>
                                    <Ionicons name="search-outline" size={32} color={cores.primaria} />
                                    <Text style={styles.cardVazioTitulo}>Nenhuma unidade encontrada</Text>
                                    <Text style={styles.cardVazioSub}>Tente outro nome, unidade ou bloco.</Text>
                                    <TouchableOpacity onPress={() => { setBuscaUnidade(""); setBlocoSelecionado(null); }} accessibilityRole="button">
                                        <Text style={styles.botaoLimparTexto}>Limpar busca e bloco</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                unidadesFiltradas.map((unid: UnidadeInadimplenteItem) => {
                                    const expandido = !!unidadesExpandidas[unid.unidade_id];
                                    return (
                                        <View key={unid.unidade_id} style={styles.cardUnidadeInad}>
                                            <TouchableOpacity
                                                style={styles.cardUnidadeInadTopo}
                                                onPress={() => toggleUnidade(unid.unidade_id)}
                                                activeOpacity={0.7}
                                                accessibilityRole="button"
                                                accessibilityState={{ expanded: expandido }}
                                                accessibilityLabel={`Unidade ${unid.unidade}, bloco ${unid.bloco}, ${formatarMoeda(unid.valor_total_devido)} em atraso. ${expandido ? "Ocultar" : "Ver"} cobranças`}
                                            >
                                                <View style={styles.unidadeBadgeBox}>
                                                    <Text style={styles.unidadeNumero}>{unid.unidade}</Text>
                                                    <Text style={styles.unidadeBloco}>{unid.bloco}</Text>
                                                </View>

                                                <View style={{ flex: 1, marginHorizontal: 12 }}>
                                                    <Text style={styles.unidadeMorador} numberOfLines={1}>
                                                        {unid.morador}
                                                    </Text>
                                                    <Text style={styles.unidadeDiasAtraso}>
                                                        {unid.quantidade_cobrancas} conta(s) • Atraso até {unid.maior_atraso_dias} dia(s)
                                                    </Text>
                                                </View>

                                                <View style={{ alignItems: "flex-end" }}>
                                                    <Text style={styles.unidadeValorTotal}>
                                                        {formatarMoeda(unid.valor_total_devido)}
                                                    </Text>
                                                    <View style={styles.setaRow}>
                                                        <Text style={styles.verDetalhesTexto}>
                                                            {expandido ? "Ocultar" : "Detalhes"}
                                                        </Text>
                                                        <Ionicons
                                                            name={expandido ? "chevron-up" : "chevron-down"}
                                                            size={14}
                                                            color={cores.primaria}
                                                        />
                                                    </View>
                                                </View>
                                            </TouchableOpacity>

                                            {/* Cobranças detalhadas da unidade (Acordeão) */}
                                            {expandido && (
                                                <View style={styles.detalhesCobrancasContainer}>
                                                    <Text style={styles.detalhesCobrancasTitulo}>
                                                        Cobranças Pendentes da Unidade:
                                                    </Text>
                                                    {unid.cobrancas.map((cob) => (
                                                        <View key={cob.id} style={styles.itemCobrancaLinha}>
                                                            <View style={{ flex: 1 }}>
                                                                <Text style={styles.itemCobrancaCat}>{cob.categoria_nome}</Text>
                                                                <Text style={styles.itemCobrancaVenc}>
                                                                    Venceu em: {formatarDataIso(cob.data_vencimento)} ({cob.dias_atraso} dias atrás)
                                                                </Text>
                                                            </View>
                                                            <Text style={styles.itemCobrancaValor}>
                                                                {formatarMoeda(cob.valor)}
                                                            </Text>
                                                        </View>
                                                    ))}
                                                </View>
                                            )}
                                        </View>
                                    );
                                })
                            )}
                        </View>
                    )}
                </>
            ) : null}

            <View style={styles.rodapeEspaco} />
        </ScrollView>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        listaFluxoMobile: { gap: 12 },
        cardFluxoMobile: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 14,
            padding: 16,
            gap: 12,
        },
        fluxoMobileTopo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
        fluxoMobileData: { fontFamily: "Inter_700Bold", fontSize: 15, color: cores.texto },
        fluxoMobileValores: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
        fluxoMobileColuna: { flex: 1, minWidth: 120, gap: 4 },
        fluxoMobileRotulo: { fontFamily: "Inter_400Regular", fontSize: 12, color: ehEscuro ? cores.textoSecundario : "#626262" },
        fluxoMobileValor: { fontFamily: "Inter_600SemiBold", fontSize: 15, flexShrink: 1 },
        filtrosInadimplencia: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 14,
            padding: 14,
            gap: 12,
            marginBottom: 16,
        },
        inputBusca: {
            backgroundColor: ehEscuro ? cores.superficieSecundaria : cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 8,
            minHeight: 44,
            paddingHorizontal: 12,
            paddingVertical: 10,
            color: cores.texto,
            fontFamily: "Inter_400Regular",
            fontSize: 14,
        },
        ordenacaoLinha: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
        },
        conteudo: {
            paddingHorizontal: 16,
            paddingBottom: 48,
        },
        header: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
            gap: 12,
        },
        headerEsquerda: {
            flex: 1,
            minWidth: 0,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
        },
        botaoVoltar: {
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            justifyContent: "center",
            alignItems: "center",
            ...(Platform.OS === "web" ? { cursor: "pointer" as any } : {}),
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 18,
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
        },
        botaoImprimir: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.primaria,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            gap: 6,
            ...(Platform.OS === "web" ? { cursor: "pointer" as any } : {}),
        },
        botaoImprimirTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.primaria,
        },
        cardFiltros: {
            backgroundColor: cores.superficie,
            borderRadius: 14,
            padding: 14,
            borderWidth: 1,
            borderColor: cores.borda,
            marginBottom: 16,
        },
        filtroTopo: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
        },
        filtroTituloRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
        },
        filtroTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
        },
        botaoLimparTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
            color: cores.primaria,
            ...(Platform.OS === "web" ? { cursor: "pointer" as any } : {}),
        },
        presetsScroll: {
            marginBottom: 8,
        },
        presetsLinha: {
            flexDirection: "row",
            gap: 8,
        },
        pilulaPreset: {
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
            backgroundColor: ehEscuro ? cores.chipFundo : "#F0F4F8",
            borderWidth: 1,
            borderColor: ehEscuro ? cores.borda : "#E2E8F0",
            ...(Platform.OS === "web" ? { cursor: "pointer" as any } : {}),
        },
        pilulaPresetAtiva: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        pilulaPresetTexto: {
            fontFamily: "Inter_500Medium",
            fontSize: 12,
            color: ehEscuro ? cores.textoSecundario : "#4A5568",
        },
        pilulaPresetTextoAtiva: {
            fontFamily: "Inter_600SemiBold",
            color: cores.branco,
        },
        inputsDataLinha: {
            flexDirection: "row",
            alignItems: "flex-end",
            gap: 10,
            marginTop: 8,
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: ehEscuro ? cores.bordaSutil : "#EDF2F7",
        },
        campoData: {
            flex: 1,
        },
        labelData: {
            fontFamily: "Inter_500Medium",
            fontSize: 11,
            color: cores.textoSuave,
            marginBottom: 4,
        },
        inputData: {
            height: 38,
            backgroundColor: ehEscuro ? cores.superficieSecundaria : cores.fundo,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 8,
            paddingHorizontal: 10,
            fontSize: 12,
            color: cores.texto,
        },
        botaoAplicarData: {
            height: 38,
            backgroundColor: cores.primaria,
            paddingHorizontal: 14,
            borderRadius: 8,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            ...(Platform.OS === "web" ? { cursor: "pointer" as any } : {}),
        },
        botaoAplicarTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.branco,
        },
        periodoAtivoBadge: {
            marginTop: 6,
            paddingVertical: 4,
        },
        periodoAtivoTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
        },
        gridResumo: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16,
        },
        cardResumo: {
            flex: 1,
            minWidth: 150,
            backgroundColor: cores.superficie,
            borderRadius: 14,
            padding: 12,
            borderWidth: 1,
            borderColor: cores.borda,
        },
        cardResumoTopo: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginBottom: 6,
        },
        miniIcone: {
            width: 24,
            height: 24,
            borderRadius: 6,
            justifyContent: "center",
            alignItems: "center",
        },
        cardResumoRotulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
            color: ehEscuro ? cores.textoSecundario : "#4e4d4aff",
        },
        cardResumoValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 16,
            marginBottom: 2,
        },
        cardResumoSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 10,
            color: cores.textoSuave,
        },
        containerAbas: {
            flexDirection: "row",
            backgroundColor: ehEscuro ? cores.abasFundo : "#EDF2F7",
            borderRadius: 10,
            padding: 3,
            marginBottom: 16,
            gap: 4,
        },
        abaItem: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 9,
            borderRadius: 8,
            gap: 6,
            ...(Platform.OS === "web" ? { cursor: "pointer" as any } : {}),
        },
        abaItemAtiva: {
            backgroundColor: cores.superficie,
            elevation: 1,
        },
        abaTexto: {
            fontFamily: "Inter_500Medium",
            fontSize: 12,
            color: cores.textoSuave,
        },
        abaTextoAtiva: {
            color: cores.primaria,
            fontFamily: "Inter_700Bold",
        },
        loadingContainer: {
            paddingVertical: 40,
            alignItems: "center",
            gap: 10,
        },
        loadingTexto: {
            fontFamily: "Inter_500Medium",
            fontSize: 13,
            color: cores.textoSuave,
        },
        secaoConteudo: {
            marginTop: 4,
        },
        secaoHeaderLinha: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
        },
        secaoTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 14,
            color: cores.texto,
        },
        secaoSubtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
        },
        cardVazio: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 14,
            padding: 24,
            alignItems: "center",
            gap: 8,
        },
        cardVazioTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 14,
            color: cores.texto,
            marginTop: 4,
        },
        cardVazioSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            textAlign: "center",
        },
        cardVazioMini: {
            paddingVertical: 14,
            alignItems: "center",
        },
        tabelaContainer: {
            backgroundColor: cores.superficie,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: cores.borda,
            overflow: "hidden",
        },
        tabelaCabecalho: {
            flexDirection: "row",
            backgroundColor: cores.chipFundo,
            paddingVertical: 10,
            paddingHorizontal: 12,
            borderBottomWidth: 1,
            borderBottomColor: ehEscuro ? cores.borda : "#E2E8F0",
        },
        tabelaTh: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
            color: ehEscuro ? cores.textoSecundario : "#4A5568",
            textTransform: "uppercase",
        },
        tabelaLinha: {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 10,
            paddingHorizontal: 12,
            borderBottomWidth: 1,
            borderBottomColor: ehEscuro ? cores.bordaSutil : "#EDF2F7",
        },
        tabelaLinhaPar: {
            backgroundColor: cores.superficieSecundaria,
        },
        tabelaTdData: {
            fontFamily: "Inter_500Medium",
            fontSize: 11,
            color: cores.texto,
        },
        tabelaTdValor: {
            fontFamily: "Inter_500Medium",
            fontSize: 11,
        },
        tabelaRodape: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.chipFundo,
            paddingVertical: 12,
            paddingHorizontal: 12,
            borderTopWidth: 2,
            borderTopColor: cores.borda,
        },
        blocoCategorias: {
            backgroundColor: cores.superficie,
            borderRadius: 14,
            padding: 14,
            borderWidth: 1,
            borderColor: cores.borda,
        },
        blocoHeader: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
            paddingBottom: 8,
            borderBottomWidth: 1,
            borderBottomColor: ehEscuro ? cores.bordaSutil : "#EDF2F7",
        },
        blocoTitulo: {
            flex: 1,
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.texto,
        },
        blocoTotal: {
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.erro,
        },
        categoriaCard: {
            paddingVertical: 8,
            borderBottomWidth: 1,
            borderBottomColor: ehEscuro ? cores.bordaSutil : "#F1F5F9",
        },
        categoriaLinhaSuperior: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 4,
        },
        categoriaNome: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.texto,
        },
        categoriaValorTotal: {
            fontFamily: "Inter_700Bold",
            fontSize: 12,
            color: cores.texto,
        },
        barraFundo: {
            height: 6,
            backgroundColor: ehEscuro ? cores.borda : "#EDF2F7",
            borderRadius: 3,
            overflow: "hidden",
            marginBottom: 4,
        },
        barraPreenchimento: {
            height: "100%",
            borderRadius: 3,
        },
        categoriaDetalhesLinha: {
            flexDirection: "row",
            justifyContent: "space-between",
        },
        categoriaDetalheTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 10,
            color: cores.textoSuave,
        },
        blocoInadimplenciaResumo: {
            flexDirection: "row",
            backgroundColor: cores.superficie,
            borderRadius: 14,
            padding: 14,
            borderWidth: 1,
            borderColor: cores.borda,
            justifyContent: "space-around",
            alignItems: "center",
            marginBottom: 12,
        },
        inadResumoItem: {
            flex: 1,
            alignItems: "center",
        },
        inadResumoValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 15,
            color: cores.texto,
            marginBottom: 2,
        },
        inadResumoLabel: {
            fontFamily: "Inter_400Regular",
            fontSize: 10,
            color: cores.textoSuave,
            textAlign: "center",
        },
        divisorVertical: {
            width: 1,
            height: 32,
            backgroundColor: ehEscuro ? cores.bordaSutil : "#EDF2F7",
        },
        cardUnidadeInad: {
            backgroundColor: cores.superficie,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: cores.borda,
            marginBottom: 10,
            overflow: "hidden",
        },
        cardUnidadeInadTopo: {
            flexDirection: "row",
            alignItems: "center",
            padding: 12,
            ...(Platform.OS === "web" ? { cursor: "pointer" as any } : {}),
        },
        unidadeBadgeBox: {
            backgroundColor: cores.primariaFundo,
            borderRadius: 8,
            paddingHorizontal: 8,
            paddingVertical: 6,
            alignItems: "center",
            minWidth: 55,
        },
        unidadeNumero: {
            fontFamily: "Inter_700Bold",
            fontSize: 12,
            color: cores.primaria,
        },
        unidadeBloco: {
            fontFamily: "Inter_400Regular",
            fontSize: 10,
            color: cores.textoSuave,
        },
        unidadeMorador: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.texto,
        },
        unidadeDiasAtraso: {
            fontFamily: "Inter_400Regular",
            fontSize: 10,
            color: cores.erro,
            marginTop: 2,
        },
        unidadeValorTotal: {
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.erro,
        },
        setaRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 2,
            marginTop: 2,
        },
        verDetalhesTexto: {
            fontFamily: "Inter_500Medium",
            fontSize: 10,
            color: cores.primaria,
        },
        detalhesCobrancasContainer: {
            backgroundColor: cores.superficieSecundaria,
            borderTopWidth: 1,
            borderTopColor: ehEscuro ? cores.bordaSutil : "#EDF2F7",
            padding: 12,
        },
        detalhesCobrancasTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
            color: ehEscuro ? cores.textoSecundario : "#4A5568",
            marginBottom: 8,
        },
        itemCobrancaLinha: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: 6,
            borderBottomWidth: 1,
            borderBottomColor: ehEscuro ? cores.bordaSutil : "#EDF2F7",
        },
        itemCobrancaCat: {
            fontFamily: "Inter_500Medium",
            fontSize: 11,
            color: cores.texto,
        },
        itemCobrancaVenc: {
            fontFamily: "Inter_400Regular",
            fontSize: 10,
            color: cores.textoSuave,
        },
        itemCobrancaValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 11,
            color: cores.erro,
        },
        rodapeEspaco: {
            height: 24,
        },
    });
