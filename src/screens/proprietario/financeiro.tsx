import { useCallback, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView } from "react-native";
import { useAuth } from "@/screens/auth/AuthContext";
import { useConsultaProprietario } from "@/hooks/use-consulta-proprietario";
import {
    getPainelProprietario,
    CobrancaProprietario,
    SituacaoCobranca,
} from "@/services/proprietarioService";
import {
    PaginaProprietario,
    Vazio,
    CobrancaCard,
    moeda,
    p,
} from "@/components/proprietario/ElementosProprietario";
import { DetalhesCobranca } from "@/components/proprietario/DetalhesCobranca";

export default function FinanceiroProprietario() {
    const { usuario } = useAuth();

    const condominio = usuario!.condominioId;

    const [unidade, setUnidade] = useState<string | undefined>(usuario?.unidadeId);
    const [status, setStatus] = useState<SituacaoCobranca | "todos">("todos");
    const [pagina, setPagina] = useState(1);
    const [mesInput, setMesInput] = useState("");
    const [anoInput, setAnoInput] = useState("");
    const [periodo, setPeriodo] = useState<{ mes?: number; ano?: number }>({});
    const [erroFiltro, setErroFiltro] = useState("");
    const [selecionada, setSelecionada] = useState<CobrancaProprietario | null>(null);

    const chave = JSON.stringify([condominio, unidade, status, pagina, periodo]);

    const consultar = useCallback(
        () =>
            getPainelProprietario(condominio, { unidade_id: unidade, status, pagina, ...periodo }),
        [condominio, unidade, status, pagina, periodo],
    );
    const consulta = useConsultaProprietario(chave, consultar);

    const dados = consulta.dados;

    function aplicar() {
        const mes = mesInput.trim() ? Number(mesInput) : undefined;
        const ano = anoInput.trim() ? Number(anoInput) : undefined;

        if (
            (mes !== undefined && (!Number.isInteger(mes) || mes < 1 || mes > 12)) ||
            (ano !== undefined && (!Number.isInteger(ano) || ano < 1900 || ano > 9999))
        ) {
            setErroFiltro(
                "Informe mês de 1 a 12 e ano de quatro dígitos, ou deixe os campos vazios.",
            );

            return;
        }

        setErroFiltro("");
        setPagina(1);
        setPeriodo({ mes, ano });
    }

    return (
        <PaginaProprietario
            titulo="Financeiro"
            descricao="Consulte as cobranças das suas unidades, com histórico e situação dos pagamentos."
            erro={consulta.erro}
            atualizar={consulta.atualizar}
            atualizando={consulta.atualizando}
        >
            <View style={p.card}>
                <Text style={p.nome}>Filtros de consulta</Text>

                <Text style={p.descricao}>Unidade · neste condomínio</Text>

                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={p.linha}>
                        <TouchableOpacity
                            style={[p.chip, !unidade && p.chipAtivo]}
                            onPress={() => {
                                setUnidade(undefined);
                                setPagina(1);
                            }}
                        >
                            <Text style={p.link}>Todas as minhas unidades</Text>
                        </TouchableOpacity>

                        {(
                            dados?.unidades ??
                            usuario!.vinculos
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
                            <TouchableOpacity
                                key={u.id}
                                accessibilityState={{ selected: unidade === u.id }}
                                style={[p.chip, unidade === u.id && p.chipAtivo]}
                                onPress={() => {
                                    setUnidade(u.id);
                                    setPagina(1);
                                }}
                            >
                                <Text style={p.link}>
                                    {u.bloco} · {u.numero}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>

                <Text style={p.descricao}>Vencimento · mês e ano opcionais</Text>

                <View style={p.linha}>
                    <TextInput
                        accessibilityLabel="Mês do vencimento"
                        placeholder="Mês"
                        placeholderTextColor="#8D8B84"
                        keyboardType="number-pad"
                        maxLength={2}
                        value={mesInput}
                        onChangeText={setMesInput}
                        style={[p.input, { flex: 1, minWidth: 70 }]}
                    />

                    <TextInput
                        accessibilityLabel="Ano do vencimento"
                        placeholder="Ano"
                        placeholderTextColor="#8D8B84"
                        keyboardType="number-pad"
                        maxLength={4}
                        value={anoInput}
                        onChangeText={setAnoInput}
                        style={[p.input, { flex: 1, minWidth: 90 }]}
                    />

                    <TouchableOpacity style={p.primario} onPress={aplicar}>
                        <Text style={p.primarioTexto}>Aplicar</Text>
                    </TouchableOpacity>
                </View>

                {erroFiltro ? (
                    <Text accessibilityRole="alert" style={p.erroTexto}>
                        {erroFiltro}
                    </Text>
                ) : null}

                {(periodo.mes || periodo.ano) && (
                    <TouchableOpacity
                        style={p.botao}
                        onPress={() => {
                            setMesInput("");
                            setAnoInput("");
                            setPeriodo({});
                            setPagina(1);
                            setErroFiltro("");
                        }}
                    >
                        <Text style={p.link}>Limpar período</Text>
                    </TouchableOpacity>
                )}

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
                            <TouchableOpacity
                                key={opcao.valor}
                                accessibilityRole="button"
                                accessibilityState={{ selected: status === opcao.valor }}
                                style={[p.chip, status === opcao.valor && p.chipAtivo]}
                                onPress={() => {
                                    setStatus(opcao.valor);
                                    setPagina(1);
                                }}
                            >
                                <Text style={p.link}>{opcao.texto}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>
            </View>

            {consulta.carregando ? (
                <Text style={p.descricao}>Consultando cobranças…</Text>
            ) : (
                dados && (
                    <>
                        <View style={p.linha}>
                            {(
                                [
                                    {
                                        rotulo: "A vencer",
                                        valor: dados.resumo.pendente.valor,
                                        cor: "#A97A2A",
                                    },
                                    {
                                        rotulo: "Em atraso",
                                        valor: dados.resumo.atrasado.valor,
                                        cor: "#B44D4D",
                                    },
                                    {
                                        rotulo: "Pagas",
                                        valor: dados.resumo.pago.valor,
                                        cor: "#2E7D32",
                                    },
                                ] as const
                            ).map((r) => (
                                <View key={r.rotulo} style={[p.card, { flex: 1, minWidth: 130 }]}>
                                    <Text style={p.descricao}>{r.rotulo}</Text>

                                    <Text style={[p.valor, { fontSize: 18, color: r.cor }]}>
                                        {moeda(r.valor)}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        <Text style={p.descricao}>
                            Totais da unidade e do período de vencimento selecionados, considerando
                            todas as situações.
                        </Text>

                        <View style={p.linha}>
                            <Text style={[p.nome, p.flex]}>Histórico de cobranças</Text>

                            <Text style={p.descricao}>{dados.total} resultado(s)</Text>
                        </View>

                        {dados.itens.length === 0 ? (
                            <Vazio
                                titulo="Nenhuma cobrança encontrada"
                                descricao="Não há cobranças para os filtros selecionados. Você pode consultar outro período ou situação."
                            />
                        ) : (
                            dados.itens.map((item) => (
                                <CobrancaCard
                                    key={item.id}
                                    item={item}
                                    onPress={() => setSelecionada(item)}
                                />
                            ))
                        )}

                        {dados.paginas > 1 && (
                            <View style={[p.linha, { justifyContent: "space-between" }]}>
                                <TouchableOpacity
                                    disabled={pagina === 1}
                                    style={[p.botao, pagina === 1 && { opacity: 0.4 }]}
                                    onPress={() => setPagina(pagina - 1)}
                                >
                                    <Text style={p.link}>Anterior</Text>
                                </TouchableOpacity>

                                <Text style={p.descricao}>
                                    Página {pagina} de {dados.paginas}
                                </Text>

                                <TouchableOpacity
                                    disabled={pagina >= dados.paginas}
                                    style={[p.botao, pagina >= dados.paginas && { opacity: 0.4 }]}
                                    onPress={() => setPagina(pagina + 1)}
                                >
                                    <Text style={p.link}>Próxima</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        <Text style={p.descricao}>
                            Esta área permite consultar cobranças. A emissão de boletos e o
                            pagamento online não estão disponíveis no aplicativo.
                        </Text>
                    </>
                )
            )}

            <DetalhesCobranca item={selecionada} onFechar={() => setSelecionada(null)} />
        </PaginaProprietario>
    );
}
