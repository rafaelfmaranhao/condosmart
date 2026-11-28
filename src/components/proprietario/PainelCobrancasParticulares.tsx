import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { isAxiosError } from "axios";
import type { UserData } from "@/utils/contextoAtivo";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { useConsultaProprietario } from "@/hooks/use-consulta-proprietario";
import {
    CardLista,
    CardResumoFinanceiro,
    ChipFiltro,
    LinhaKpis,
    Vazio,
    dataCurta,
    moeda,
    useEstilosProprietario,
} from "@/components/proprietario/ElementosProprietario";
import { ModalBase } from "@/components/ModalBase";
import {
    buscarResponsaveis,
    cancelarParticular,
    confirmarRecebimento,
    lancarParticular,
    listarParticulares,
    type OpcoesLancamento,
    type Particular,
} from "@/services/cobrancaParticularService";

type Acao =
    | { tipo: "nova"; opcoes: OpcoesLancamento }
    | { tipo: "baixa" | "cancelamento"; item: Particular };

type FiltroStatusParticular = "todos" | "abertas" | "atrasada" | "paga" | "cancelada";

const formas = {
    pix: "Pix",
    transferencia: "Transferência",
    dinheiro: "Dinheiro",
    outro: "Outro",
} as const;

function obterStatusVisual(
    status: Particular["status"],
    cores: PaletaTema,
): { texto: string; cor: string; fundo: string } {
    switch (status) {
        case "pendente":
            return { texto: "Em aberto", cor: cores.aviso, fundo: cores.avisoFundo };
        case "atrasada":
            return { texto: "Em atraso", cor: cores.erro, fundo: cores.erroFundo };
        case "paga":
            return { texto: "Paga", cor: cores.sucesso, fundo: cores.sucessoFundo };
        case "cancelada":
            return {
                texto: "Cancelada",
                cor: cores.neutroBadge,
                fundo: cores.neutroBadgeFundo,
            };
    }
}

function mensagem(e: unknown) {
    return isAxiosError(e) && typeof e.response?.data?.erro === "string"
        ? e.response.data.erro
        : "Não foi possível concluir. Confira sua conexão e tente novamente.";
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

function ModalDetalhesParticular({
    item,
    onFechar,
    onBaixar,
    onCancelar,
}: {
    item: Particular | null;
    onFechar: () => void;
    onBaixar: (item: Particular) => void;
    onCancelar: (item: Particular) => void;
}) {
    const p = useEstilosProprietario();
    const s = useEstilos(criarEstilos);
    const { cores } = useTema();

    if (!item) return null;

    const badge = obterStatusVisual(item.status, cores);
    const podeAgir = item.emitida && (item.status === "pendente" || item.status === "atrasada");

    return (
        <ModalBase
            visivel
            onFechar={onFechar}
            titulo={item.descricao}
            subtitulo={item.unidade}
            icone={item.emitida ? "arrow-up-circle-outline" : "receipt-outline"}
            corDestaque={item.emitida ? cores.primaria : cores.aviso}
            corIconeFundo={item.emitida ? cores.primariaFundo : cores.avisoFundoClaro}
            rodapeCustomizado={
                <View style={s.modalRodape}>
                    <TouchableOpacity
                        accessibilityRole="button"
                        style={s.botaoModalSecundario}
                        onPress={onFechar}
                    >
                        <Text style={s.botaoModalSecundarioTexto}>Fechar</Text>
                    </TouchableOpacity>

                    {podeAgir && (
                        <>
                            <TouchableOpacity
                                accessibilityRole="button"
                                style={s.botaoModalCancelarCobranca}
                                onPress={() => onCancelar(item)}
                            >
                                <Ionicons
                                    name="close-circle-outline"
                                    size={16}
                                    color={cores.erro}
                                />
                                <Text style={s.botaoModalCancelarCobrancaTexto}>Cancelar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                accessibilityRole="button"
                                style={s.botaoModalConfirmar}
                                onPress={() => onBaixar(item)}
                            >
                                <Ionicons
                                    name="checkmark-circle-outline"
                                    size={16}
                                    color={cores.branco}
                                />
                                <Text style={s.botaoModalConfirmarTexto}>Recebido</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            }
        >
            <View style={s.valorCard}>
                <View>
                    <Text style={s.valorLabel}>Valor da cobrança</Text>
                    <Text style={s.valorDestaque}>{moeda(Number(item.valor))}</Text>
                </View>

                <View style={[p.badge, { backgroundColor: badge.fundo }]}>
                    <Text style={[p.badgeTexto, { color: badge.cor }]}>{badge.texto}</Text>
                </View>
            </View>

            <View style={s.infoTabela}>
                <View style={s.infoLinha}>
                    <Text style={s.infoChave}>
                        {item.emitida ? "Responsável:" : "Emitida por:"}
                    </Text>
                    <Text style={s.infoValor}>
                        {item.emitida ? item.responsavel : item.emissor}
                    </Text>
                </View>

                <View style={s.infoLinha}>
                    <Text style={s.infoChave}>Vencimento:</Text>
                    <Text style={s.infoValor}>{dataCurta(item.data_vencimento)}</Text>
                </View>

                {item.referencia ? (
                    <View style={s.infoLinha}>
                        <Text style={s.infoChave}>Referência:</Text>
                        <Text style={s.infoValor}>{item.referencia}</Text>
                    </View>
                ) : null}

                {item.data_pagamento ? (
                    <View style={s.infoLinha}>
                        <Text style={s.infoChave}>Pagamento:</Text>
                        <Text style={[s.infoValor, { color: cores.sucesso }]}>
                            {dataCurta(item.data_pagamento)}
                            {item.forma_pagamento
                                ? ` · ${formas[item.forma_pagamento as keyof typeof formas] ?? item.forma_pagamento}`
                                : ""}
                        </Text>
                    </View>
                ) : null}

                {item.motivo_cancelamento ? (
                    <View style={s.infoBloco}>
                        <Text style={s.infoChave}>Motivo do cancelamento:</Text>
                        <Text style={s.infoTextoBloco}>{item.motivo_cancelamento}</Text>
                    </View>
                ) : null}

                {item.observacao ? (
                    <View style={s.infoBloco}>
                        <Text style={s.infoChave}>Observação:</Text>
                        <Text style={s.infoTextoBloco}>{item.observacao}</Text>
                    </View>
                ) : null}
            </View>
        </ModalBase>
    );
}

function Formulario({
    acao,
    vinculo,
    fechar,
    salvo,
}: {
    acao: Acao;
    vinculo?: string;
    fechar: () => void;
    salvo: () => void;
}) {
    const p = useEstilosProprietario();
    const s = useEstilos(criarEstilos);
    const { cores, ehEscuro } = useTema();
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
            salvo();
        } catch (e) {
            setErro(mensagem(e));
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
            ? ehEscuro
                ? "#238636"
                : cores.sucesso
            : acao.tipo === "cancelamento"
              ? ehEscuro
                  ? "#C94A4A"
                  : cores.erro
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
                if (!ocupado.current) fechar();
            }}
            salvando={salvando}
            erro={erro}
            onSalvar={salvar}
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
                    <View style={[s.valorCard, { marginBottom: 14 }]}>
                        <View style={p.flex}>
                            <Text style={s.valorLabel}>{acao.item.descricao}</Text>
                            <Text style={s.valorDestaque}>{moeda(Number(acao.item.valor))}</Text>
                        </View>
                    </View>
                )}

                {acao.tipo === "nova" && (
                    <>
                        <Text style={s.label}>Responsável pelo pagamento *</Text>
                        {acao.opcoes.moradores.length === 0 ? (
                            <Text style={[p.descricao, { marginBottom: 14 }]}>
                                Nenhum morador ativo disponível nesta unidade.
                            </Text>
                        ) : (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={s.chipsScroll}
                            >
                                {acao.opcoes.moradores.map((m) => {
                                    const ativo = escolha === m.id;
                                    return (
                                        <TouchableOpacity
                                            key={m.id}
                                            accessibilityRole="button"
                                            accessibilityState={{ selected: ativo }}
                                            style={[s.chipItem, ativo && s.chipItemAtivo]}
                                            onPress={() => setEscolha(m.id)}
                                        >
                                            <Text
                                                style={[
                                                    s.chipTexto,
                                                    ativo && s.chipTextoAtivo,
                                                ]}
                                            >
                                                {m.nome}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        )}

                        <Text style={s.label}>Descrição *</Text>
                        <TextInput
                            accessibilityLabel="Descrição"
                            placeholder="Ex: Aluguel mensal, rateio de água..."
                            placeholderTextColor={cores.placeholder}
                            value={descricao}
                            onChangeText={setDescricao}
                            style={s.input}
                        />

                        <View style={s.linhaInputs}>
                            <View style={{ flex: 1 }}>
                                <Text style={s.label}>Valor (R$) *</Text>
                                <TextInput
                                    accessibilityLabel="Valor (R$)"
                                    placeholder="0,00"
                                    placeholderTextColor={cores.placeholder}
                                    keyboardType="decimal-pad"
                                    value={valor}
                                    onChangeText={setValor}
                                    style={s.input}
                                />
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={s.label}>Vencimento *</Text>
                                <TextInput
                                    accessibilityLabel="Vencimento (DD/MM/AAAA)"
                                    placeholder="DD/MM/AAAA"
                                    placeholderTextColor={cores.placeholder}
                                    keyboardType="number-pad"
                                    maxLength={10}
                                    value={dia}
                                    onChangeText={(t) => setDia(formatarDataBrInput(t))}
                                    style={s.input}
                                />
                            </View>
                        </View>

                        <Text style={s.label}>Referência (opcional)</Text>
                        <TextInput
                            accessibilityLabel="Referência (opcional)"
                            placeholder="Ex: Novembro/2026"
                            placeholderTextColor={cores.placeholder}
                            value={referencia}
                            onChangeText={setReferencia}
                            style={s.input}
                        />

                        <Text style={s.label}>Observação (opcional)</Text>
                        <TextInput
                            accessibilityLabel="Observação (opcional)"
                            placeholder="Informações adicionais para o morador"
                            placeholderTextColor={cores.placeholder}
                            value={observacao}
                            onChangeText={setObservacao}
                            multiline
                            style={[s.input, { minHeight: 68, textAlignVertical: "top" }]}
                        />
                    </>
                )}

                {acao.tipo === "baixa" && (
                    <>
                        <Text style={s.label}>Data do pagamento *</Text>
                        <TextInput
                            accessibilityLabel="Data do pagamento (DD/MM/AAAA)"
                            placeholder="DD/MM/AAAA"
                            placeholderTextColor={cores.placeholder}
                            keyboardType="number-pad"
                            maxLength={10}
                            value={dia}
                            onChangeText={(t) => setDia(formatarDataBrInput(t))}
                            style={s.input}
                        />

                        <Text style={s.label}>Forma de pagamento *</Text>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={s.chipsScroll}
                        >
                            {Object.entries(formas).map(([id, nome]) => {
                                const ativo = escolha === id;
                                return (
                                    <TouchableOpacity
                                        key={id}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected: ativo }}
                                        style={[s.chipItem, ativo && s.chipItemAtivo]}
                                        onPress={() => setEscolha(id)}
                                    >
                                        <Text
                                            style={[
                                                s.chipTexto,
                                                ativo && s.chipTextoAtivo,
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
                        <Text style={s.label}>Motivo do cancelamento *</Text>
                        <TextInput
                            accessibilityLabel="Motivo do cancelamento"
                            placeholder="Descreva o motivo do cancelamento"
                            placeholderTextColor={cores.placeholder}
                            value={descricao}
                            onChangeText={setDescricao}
                            multiline
                            style={[s.input, { minHeight: 76, textAlignVertical: "top" }]}
                        />
                    </>
                )}
            </View>
        </ModalBase>
    );
}

export function PainelCobrancasParticulares({
    usuario,
    historico,
    permitirAlternarEscopo = false,
    filtroMes = null,
    aoAtualizarContagem,
    gatilhoAtualizacao = 0,
}: {
    usuario: UserData;
    historico: boolean;
    permitirAlternarEscopo?: boolean;
    filtroMes?: { mes: number; ano: number } | null;
    aoAtualizarContagem?: (qtd: number) => void;
    gatilhoAtualizacao?: number;
}) {
    const p = useEstilosProprietario();
    const s = useEstilos(criarEstilos);
    const { cores } = useTema();
    const [escopo, setEscopo] = useState<"unidade" | "todos">(historico ? "todos" : "unidade");
    const [filtroStatus, setFiltroStatus] = useState<FiltroStatusParticular>("todos");
    const [detalhe, setDetalhe] = useState<Particular | null>(null);
    const [acao, setAcao] = useState<Acao | null>(null);
    const [erro, setErro] = useState("");
    const [buscando, setBuscando] = useState(false);

    const vinculoConsulta =
        historico || (permitirAlternarEscopo && escopo === "todos")
            ? undefined
            : usuario.vinculoId;
    const podeEmitir = usuario.papel === "proprietario" && !!usuario.vinculoId;
    const papelEmissor = usuario.papel === "proprietario";

    const consulta = useConsultaProprietario(
        vinculoConsulta ?? "historico",
        useCallback(() => listarParticulares(vinculoConsulta), [vinculoConsulta]),
    );

    const ultimoGatilho = useRef(gatilhoAtualizacao);
    const atualizarRef = useRef(consulta.atualizar);
    atualizarRef.current = consulta.atualizar;
    useEffect(() => {
        if (gatilhoAtualizacao !== ultimoGatilho.current) {
            ultimoGatilho.current = gatilhoAtualizacao;
            void atualizarRef.current();
        }
    }, [gatilhoAtualizacao]);

    const itensPeriodo = useMemo(() => {
        const lista = consulta.dados ?? [];
        if (!filtroMes) return lista;
        const prefixo = `${filtroMes.ano}-${String(filtroMes.mes).padStart(2, "0")}`;
        return lista.filter((item) => item.data_vencimento.startsWith(prefixo));
    }, [consulta.dados, filtroMes]);

    useEffect(() => {
        aoAtualizarContagem?.(itensPeriodo.length);
    }, [itensPeriodo.length, aoAtualizarContagem]);

    const totais = useMemo(() => {
        const resumo = {
            aberto: 0,
            pago: 0,
            atrasado: 0,
            qtdAberto: 0,
            qtdAtrasado: 0,
            qtdPaga: 0,
        };
        for (const item of itensPeriodo) {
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
    }, [itensPeriodo]);

    const itensFiltrados = useMemo(() => {
        return itensPeriodo.filter((item) => {
            if (filtroStatus === "abertas") {
                return item.status === "pendente" || item.status === "atrasada";
            }
            if (filtroStatus === "atrasada") return item.status === "atrasada";
            if (filtroStatus === "paga") return item.status === "paga";
            if (filtroStatus === "cancelada") return item.status === "cancelada";
            return true;
        });
    }, [itensPeriodo, filtroStatus]);

    async function nova() {
        if (!usuario.vinculoId || buscando) return;
        setBuscando(true);
        setErro("");
        try {
            setAcao({ tipo: "nova", opcoes: await buscarResponsaveis(usuario.vinculoId) });
        } catch (e) {
            setErro(mensagem(e));
        } finally {
            setBuscando(false);
        }
    }

    return (
        <View style={s.container}>
            {consulta.dados && (
                <>
                    <CardResumoFinanceiro
                        rotulo={
                            papelEmissor
                                ? "Total a Receber do Morador (Em aberto)"
                                : "Total a Pagar ao Proprietário (Em aberto)"
                        }
                        valorPrincipal={moeda(totais.aberto / 100)}
                        esquerda={{
                            rotulo: papelEmissor ? "Recebido" : "Pago",
                            valor: `+ ${moeda(totais.pago / 100)}`,
                            cor: cores.sucesso,
                            fundoIcone: cores.sucessoFundo,
                            icone: "arrow-up",
                        }}
                        direita={{
                            rotulo: "Em Atraso",
                            valor: moeda(totais.atrasado / 100),
                            cor: cores.erro,
                            fundoIcone: cores.erroFundo,
                            icone: "alert",
                        }}
                    />

                    <LinhaKpis
                        itens={[
                            {
                                rotulo: "Em Aberto",
                                valor: totais.qtdAberto,
                                subtitulo:
                                    totais.qtdAberto === 1
                                        ? "cobrança pendente"
                                        : "cobranças pendentes",
                                cor: cores.primaria,
                            },
                            {
                                rotulo: "Vencidas / Pagas",
                                valor:
                                    totais.qtdAtrasado > 0 ? totais.qtdAtrasado : totais.qtdPaga,
                                subtitulo:
                                    totais.qtdAtrasado > 0
                                        ? totais.qtdAtrasado === 1
                                            ? "cobrança em atraso"
                                            : "cobranças em atraso"
                                        : `${totais.qtdPaga} quitada(s)`,
                                cor: totais.qtdAtrasado > 0 ? cores.erro : cores.sucesso,
                            },
                        ]}
                    />
                </>
            )}

            {/* Botão de Ação */}
            {podeEmitir && (
                <TouchableOpacity
                    accessibilityRole="button"
                    style={p.primario}
                    activeOpacity={0.8}
                    disabled={buscando}
                    onPress={nova}
                >
                    {buscando ? (
                        <ActivityIndicator size="small" color={cores.branco} />
                    ) : (
                        <Ionicons name="add" size={18} color={cores.branco} />
                    )}
                    <Text style={p.primarioTexto}>
                        {buscando ? "Buscando moradores…" : "Nova Cobrança ao Morador"}
                    </Text>
                </TouchableOpacity>
            )}

            {/* Filtros de Escopo (na mesma tela) e Situação */}
            {permitirAlternarEscopo && usuario.vinculoId && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={p.linha}>
                        <ChipFiltro
                            ativo={escopo === "unidade"}
                            texto="Unidade atual"
                            onPress={() => setEscopo("unidade")}
                        />
                        <ChipFiltro
                            ativo={escopo === "todos"}
                            texto="Todos os meus vínculos"
                            onPress={() => setEscopo("todos")}
                        />
                    </View>
                </ScrollView>
            )}

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={p.linha}>
                    {(
                        [
                            { id: "todos", titulo: "Todas" },
                            { id: "abertas", titulo: "Em aberto" },
                            { id: "atrasada", titulo: "Em atraso" },
                            { id: "paga", titulo: "Pagas" },
                            { id: "cancelada", titulo: "Canceladas" },
                        ] as const
                    ).map((opcao) => (
                        <ChipFiltro
                            key={opcao.id}
                            ativo={filtroStatus === opcao.id}
                            texto={opcao.titulo}
                            onPress={() => setFiltroStatus(opcao.id)}
                        />
                    ))}
                </View>
            </ScrollView>

            {(erro || consulta.erro) && (
                <View accessibilityRole="alert" style={p.erro}>
                    <View style={p.erroTopo}>
                        <Ionicons name="alert-circle-outline" size={18} color={cores.erro} />
                        <Text style={[p.erroTexto, p.flex]}>{erro || consulta.erro}</Text>
                    </View>
                </View>
            )}

            {consulta.carregando ? (
                <View style={p.carregando}>
                    <ActivityIndicator color={cores.primaria} size="small" />
                    <Text style={p.carregandoTexto}>Carregando cobranças particulares…</Text>
                </View>
            ) : (
                <CardLista
                    titulo="Cobranças Particulares"
                    subtitulo={`${itensFiltrados.length} lançamento(s)`}
                >
                    {itensFiltrados.length === 0 ? (
                        <Vazio
                            emCard={false}
                            icone="receipt-outline"
                            titulo="Nenhuma cobrança particular"
                            descricao={
                                podeEmitir
                                    ? "Toque em \"Nova Cobrança ao Morador\" acima para registrar aluguel ou despesas da unidade."
                                    : "Nenhuma cobrança particular registrada para os filtros selecionados."
                            }
                        />
                    ) : (
                        itensFiltrados.map((item, indice) => {
                            const badge = obterStatusVisual(item.status, cores);
                            return (
                                <TouchableOpacity
                                    key={item.id}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Ver detalhes: ${item.descricao}, ${moeda(Number(item.valor))}`}
                                    activeOpacity={0.7}
                                    style={[p.itemLinha, indice === 0 && p.itemLinhaPrimeiro]}
                                    onPress={() => setDetalhe(item)}
                                >
                                    <View style={p.itemIcone}>
                                        <Ionicons
                                            name={item.emitida ? "arrow-up-outline" : "receipt-outline"}
                                            size={19}
                                            color={cores.primaria}
                                        />
                                    </View>

                                    <View style={p.itemInfo}>
                                        <Text style={p.itemTitulo} numberOfLines={1}>
                                            {item.descricao}
                                        </Text>
                                        <Text style={p.itemSubtitulo} numberOfLines={1}>
                                            {item.emitida
                                                ? item.responsavel
                                                : `Por ${item.emissor}`}{" "}
                                            • Vence {dataCurta(item.data_vencimento)}
                                        </Text>
                                        {(escopo === "todos" || historico) && (
                                            <Text style={p.itemSubtitulo} numberOfLines={1}>
                                                {item.unidade}
                                            </Text>
                                        )}
                                    </View>

                                    <View style={p.itemDireita}>
                                        <Text style={p.itemValor}>{moeda(Number(item.valor))}</Text>
                                        <View style={[p.badge, { backgroundColor: badge.fundo }]}>
                                            <Text style={[p.badgeTexto, { color: badge.cor }]}>
                                                {badge.texto}
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            );
                        })
                    )}
                </CardLista>
            )}

            <ModalDetalhesParticular
                item={detalhe}
                onFechar={() => setDetalhe(null)}
                onBaixar={(item) => {
                    setDetalhe(null);
                    setAcao({ tipo: "baixa", item });
                }}
                onCancelar={(item) => {
                    setDetalhe(null);
                    setAcao({ tipo: "cancelamento", item });
                }}
            />

            {acao && (
                <Formulario
                    acao={acao}
                    vinculo={usuario.vinculoId}
                    fechar={() => setAcao(null)}
                    salvo={() => {
                        setAcao(null);
                        void consulta.atualizar();
                    }}
                />
            )}
        </View>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        container: { gap: 14 },

        label: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.texto,
            marginBottom: 6,
        },

        input: {
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 14,
            paddingVertical: 11,
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            color: cores.texto,
            marginBottom: 14,
        },

        linhaInputs: {
            flexDirection: "row",
            gap: 10,
        },

        chipsScroll: {
            marginBottom: 14,
            maxHeight: 40,
        },

        chipItem: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 7,
            borderRadius: 8,
            backgroundColor: cores.chipFundo,
            borderWidth: 1,
            borderColor: cores.bordaForte,
            marginRight: 8,
        },

        chipItemAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },

        chipTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: ehEscuro ? cores.textoSecundario : "#334155",
        },

        chipTextoAtivo: {
            color: cores.branco,
        },

        valorCard: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: cores.fundo,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.borda : "#E2E8F0",
            borderRadius: 12,
            padding: 14,
            marginBottom: 16,
            gap: 10,
        },

        valorLabel: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            marginBottom: 2,
        },

        valorDestaque: {
            fontFamily: "Inter_700Bold",
            fontSize: 22,
            color: cores.texto,
        },

        infoTabela: {
            gap: 10,
            marginBottom: 8,
            paddingHorizontal: 4,
        },

        infoLinha: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
        },

        infoChave: {
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.textoSuave,
        },

        infoValor: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
            flexShrink: 1,
            textAlign: "right",
        },

        infoBloco: {
            gap: 4,
            paddingTop: 6,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },

        infoTextoBloco: {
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
            color: ehEscuro ? cores.textoSecundario : "#5C5A56",
        },

        botaoModalCancelarCobranca: {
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
            backgroundColor: ehEscuro ? cores.erroFundo : "#FCEEEE",
        },

        botaoModalCancelarCobrancaTexto: {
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
            backgroundColor: ehEscuro ? "#238636" : cores.sucesso,
        },

        botaoModalConfirmarTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.branco,
        },
    });
