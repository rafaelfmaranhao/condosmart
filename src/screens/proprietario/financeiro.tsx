import { useCallback, useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { PainelCobrancasParticulares } from "@/components/proprietario/PainelCobrancasParticulares";
import { useAuth } from "@/screens/auth/AuthContext";
import { useConsultaProprietario } from "@/hooks/use-consulta-proprietario";
import {
    getPainelProprietario,
    type CobrancaProprietario,
    type SituacaoCobranca,
} from "@/services/proprietarioService";
import {
    AbasSegmentadas,
    CardLista,
    CardResumoFinanceiro,
    ChipFiltro,
    CobrancaCard,
    LinhaKpis,
    PaginaProprietario,
    Vazio,
    moeda,
    useEstilosProprietario,
} from "@/components/proprietario/ElementosProprietario";
import { DetalhesCobranca } from "@/components/proprietario/DetalhesCobranca";

const NOMES_MESES = [
    "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
    "Jul", "Ago", "Set", "Out", "Nov", "Dez",
];

type AbaFinanceiro = "particulares" | "condominio";

export default function FinanceiroProprietario() {
    const { aba } = useLocalSearchParams<{ aba?: string }>();
    const router = useRouter();
    const { usuario } = useAuth();
    const p = useEstilosProprietario();
    const s = useEstilos(criarEstilos);
    const { cores, ehEscuro } = useTema();

    const [abaAtiva, setAbaAtiva] = useState<AbaFinanceiro>(
        aba === "condominio" ? "condominio" : "particulares",
    );

    useEffect(() => {
        if (aba === "condominio" || aba === "particulares") {
            setAbaAtiva(aba);
        }
    }, [aba]);

    const [periodoMes, setPeriodoMes] = useState<{ mes: number; ano: number } | null>(null);
    const [gatilhoRefresh, setGatilhoRefresh] = useState(0);
    const [qtdParticulares, setQtdParticulares] = useState<number | null>(null);

    // Filtros e estado da aba Condomínio
    const condominio = usuario?.condominioId ?? "";
    const [unidade, setUnidade] = useState<string | undefined>(usuario?.unidadeId);
    const [status, setStatus] = useState<SituacaoCobranca | "todos">("todos");
    const [pagina, setPagina] = useState(1);
    const [selecionada, setSelecionada] = useState<CobrancaProprietario | null>(null);

    useEffect(() => {
        setUnidade(usuario?.unidadeId);
        setPagina(1);
    }, [usuario?.unidadeId]);

    const chaveCondominio = JSON.stringify([
        condominio,
        unidade,
        status,
        pagina,
        periodoMes?.mes,
        periodoMes?.ano,
    ]);

    const consultarCondominio = useCallback(
        () =>
            getPainelProprietario(condominio, {
                unidade_id: unidade,
                status,
                pagina,
                mes: periodoMes?.mes,
                ano: periodoMes?.ano,
            }),
        [condominio, unidade, status, pagina, periodoMes?.mes, periodoMes?.ano],
    );

    const consultaCondominio = useConsultaProprietario(chaveCondominio, consultarCondominio);
    const dadosCondominio = consultaCondominio.dados;

    if (!usuario) return null;

    function mesAnterior() {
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

    function proximoMes() {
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

    async function atualizarTela() {
        if (abaAtiva === "condominio") {
            await consultaCondominio.atualizar();
        } else {
            setGatilhoRefresh((n) => n + 1);
            await consultaCondominio.atualizar();
        }
    }

    const totalEmAbertoCondo =
        (dadosCondominio?.resumo.pendente.valor ?? 0) +
        (dadosCondominio?.resumo.atrasado.valor ?? 0);

    return (
        <PaginaProprietario
            titulo="Finanças"
            descricao="Cobranças ao morador e taxas do condomínio"
            erro={abaAtiva === "condominio" ? consultaCondominio.erro : null}
            atualizar={atualizarTela}
            atualizando={abaAtiva === "condominio" ? consultaCondominio.atualizando : false}
            acaoCabecalho={
                <View style={s.seletorMes}>
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel="Mês anterior"
                        onPress={mesAnterior}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="chevron-back" size={17} color={cores.texto} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={
                            periodoMes
                                ? "Exibir todos os meses"
                                : "Filtrar pelo mês atual"
                        }
                        onPress={alternarPeriodoMes}
                    >
                        <Text style={s.mesTexto}>
                            {periodoMes
                                ? `${NOMES_MESES[periodoMes.mes - 1]}, ${periodoMes.ano}`
                                : "Todos"}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel="Próximo mês"
                        onPress={proximoMes}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="chevron-forward" size={17} color={cores.texto} />
                    </TouchableOpacity>
                </View>
            }
        >
            <AbasSegmentadas
                abas={[
                    {
                        id: "particulares",
                        titulo:
                            qtdParticulares !== null
                                ? `A Receber (${qtdParticulares})`
                                : "A Receber",
                        icone: "arrow-up-circle-outline",
                    },
                    {
                        id: "condominio",
                        titulo: dadosCondominio
                            ? `Condomínio (${dadosCondominio.total})`
                            : "Condomínio",
                        icone: "business-outline",
                    },
                ]}
                ativa={abaAtiva}
                aoSelecionar={selecionarAba}
            />

            {abaAtiva === "particulares" ? (
                <PainelCobrancasParticulares
                    key={usuario.vinculoId}
                    usuario={usuario}
                    historico={false}
                    permitirAlternarEscopo
                    filtroMes={periodoMes}
                    gatilhoAtualizacao={gatilhoRefresh}
                    aoAtualizarContagem={setQtdParticulares}
                />
            ) : (
                <View style={s.conteudoCondominio}>
                    {consultaCondominio.carregando ? (
                        <View style={p.carregando}>
                            <ActivityIndicator color={cores.primaria} size="small" />
                            <Text style={p.carregandoTexto}>Consultando cobranças…</Text>
                        </View>
                    ) : (
                        dadosCondominio && (
                            <>
                                <CardResumoFinanceiro
                                    rotulo="Total do Condomínio (Em aberto)"
                                    valorPrincipal={moeda(totalEmAbertoCondo)}
                                    esquerda={{
                                        rotulo: "A Vencer",
                                        valor: moeda(dadosCondominio.resumo.pendente.valor),
                                        cor: cores.aviso,
                                        fundoIcone: ehEscuro ? cores.avisoFundo : "#FFF6DF",
                                        icone: "time-outline",
                                    }}
                                    direita={{
                                        rotulo: "Em Atraso",
                                        valor: moeda(dadosCondominio.resumo.atrasado.valor),
                                        cor: cores.erro,
                                        fundoIcone: cores.erroFundo,
                                        icone: "alert",
                                    }}
                                />

                                <LinhaKpis
                                    itens={[
                                        {
                                            rotulo: "Pagas",
                                            valor: moeda(dadosCondominio.resumo.pago.valor),
                                            subtitulo: `${dadosCondominio.resumo.pago.quantidade} quitada(s)`,
                                            cor: cores.sucesso,
                                        },
                                        {
                                            rotulo: "Lançamentos",
                                            valor: dadosCondominio.total,
                                            subtitulo: periodoMes
                                                ? `${NOMES_MESES[periodoMes.mes - 1]}/${periodoMes.ano}`
                                                : "todo o histórico",
                                            cor: cores.primaria,
                                        },
                                    ]}
                                />
                            </>
                        )
                    )}

                    {/* Filtros de Unidade e Situação */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View style={p.linha}>
                            <ChipFiltro
                                ativo={!unidade}
                                texto="Todas as minhas unidades"
                                onPress={() => {
                                    setUnidade(undefined);
                                    setPagina(1);
                                }}
                            />

                            {(
                                dadosCondominio?.unidades ??
                                usuario.vinculos
                                    .filter(
                                        (v) =>
                                            v.papel === "proprietario" &&
                                            v.condominio_id === condominio,
                                    )
                                    .map((v) => ({
                                        id: v.unidade_id!,
                                        bloco: v.bloco,
                                        numero: v.unidade,
                                    }))
                            ).map((u) => (
                                <ChipFiltro
                                    key={u.id}
                                    ativo={unidade === u.id}
                                    texto={`${u.bloco} · ${u.numero}`}
                                    onPress={() => {
                                        setUnidade(u.id);
                                        setPagina(1);
                                    }}
                                />
                            ))}
                        </View>
                    </ScrollView>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View style={p.linha}>
                            {(
                                [
                                    { valor: "todos", texto: "Todas" },
                                    { valor: "pendente", texto: "A vencer" },
                                    { valor: "atrasado", texto: "Em atraso" },
                                    { valor: "pago", texto: "Pagas" },
                                    { valor: "cancelado", texto: "Canceladas" },
                                ] as const
                            ).map((opcao) => (
                                <ChipFiltro
                                    key={opcao.valor}
                                    ativo={status === opcao.valor}
                                    texto={opcao.texto}
                                    onPress={() => {
                                        setStatus(opcao.valor);
                                        setPagina(1);
                                    }}
                                />
                            ))}
                        </View>
                    </ScrollView>

                    {!consultaCondominio.carregando && dadosCondominio && (
                        <>
                            <CardLista
                                titulo="Taxas do Condomínio"
                                subtitulo={`${dadosCondominio.total} resultado(s)`}
                            >
                                {dadosCondominio.itens.length === 0 ? (
                                    <Vazio
                                        emCard={false}
                                        titulo="Nenhuma cobrança encontrada"
                                        descricao="Não há cobranças para os filtros selecionados. Você pode consultar outro período ou situação."
                                    />
                                ) : (
                                    dadosCondominio.itens.map((item, indice) => (
                                        <CobrancaCard
                                            key={item.id}
                                            item={item}
                                            emLista
                                            primeira={indice === 0}
                                            onPress={() => setSelecionada(item)}
                                        />
                                    ))
                                )}
                            </CardLista>

                            {dadosCondominio.paginas > 1 && (
                                <View style={[p.linha, { justifyContent: "space-between" }]}>
                                    <TouchableOpacity
                                        disabled={pagina === 1}
                                        style={[p.botao, pagina === 1 && { opacity: 0.4 }]}
                                        onPress={() => setPagina(pagina - 1)}
                                    >
                                        <Text style={p.link}>Anterior</Text>
                                    </TouchableOpacity>

                                    <Text style={p.descricao}>
                                        Página {pagina} de {dadosCondominio.paginas}
                                    </Text>

                                    <TouchableOpacity
                                        disabled={pagina >= dadosCondominio.paginas}
                                        style={[
                                            p.botao,
                                            pagina >= dadosCondominio.paginas && { opacity: 0.4 },
                                        ]}
                                        onPress={() => setPagina(pagina + 1)}
                                    >
                                        <Text style={p.link}>Próxima</Text>
                                    </TouchableOpacity>
                                </View>
                            )}

                            <Text style={p.descricao}>
                                As taxas do condomínio são apenas para consulta. O pagamento das
                                cobranças particulares ao morador pode ser registrado na aba A
                                Receber.
                            </Text>
                        </>
                    )}

                    <DetalhesCobranca item={selecionada} onFechar={() => setSelecionada(null)} />
                </View>
            )}
        </PaginaProprietario>
    );
}

const criarEstilos = (cores: PaletaTema) =>
    StyleSheet.create({
        seletorMes: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 10,
            paddingVertical: 7,
            gap: 6,
        },

        mesTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.texto,
        },

        conteudoCondominio: { gap: 14 },
    });
