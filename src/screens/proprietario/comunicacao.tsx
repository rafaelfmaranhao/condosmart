import { useCallback, useState } from "react";
import { View, Text, TextInput, ActivityIndicator } from "react-native";
import { useTema } from "@/contexts/ThemeContext";
import { useAuth } from "@/screens/auth/AuthContext";
import { useConsultaProprietario } from "@/hooks/use-consulta-proprietario";
import {
    getAvisosProprietario,
    getEnquetesProprietario,
    votarComoProprietario,
} from "@/services/proprietarioService";
import type { Aviso } from "@/services/avisoService";
import { CardEnquetes } from "@/components/CardEnquetes";
import { ModalDetalhesAviso } from "@/components/ModalDetalhesAviso";
import { AvisoProprietarioCard } from "@/components/proprietario/AvisoProprietarioCard";
import {
    PaginaProprietario,
    AbasSegmentadas,
    ChipFiltro,
    Vazio,
    useEstilosProprietario,
} from "@/components/proprietario/ElementosProprietario";

export default function ComunicacaoProprietario() {
    const { usuario } = useAuth();
    const p = useEstilosProprietario();
    const { cores } = useTema();

    const condominio = usuario!.condominioId;

    const avisos = useConsultaProprietario(
        condominio,
        useCallback(() => getAvisosProprietario(condominio), [condominio]),
    );
    const enquetes = useConsultaProprietario(
        condominio,
        useCallback(() => getEnquetesProprietario(condominio), [condominio]),
    );

    const [aba, setAba] = useState<"avisos" | "enquetes">("avisos");
    const [busca, setBusca] = useState("");
    const [situacao, setSituacao] = useState<"todas" | "abertas" | "encerradas">("todas");
    const [selecionado, setSelecionado] = useState<Aviso | null>(null);

    const normalizar = (s: string) =>
        s
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("pt-BR");
    const termo = normalizar(busca.trim());
    const listaAvisos =
        avisos.dados?.filter((a) => normalizar(`${a.titulo} ${a.conteudo}`).includes(termo)) ?? [];
    const listaEnquetes =
        enquetes.dados?.filter(
            (e) =>
                normalizar(e.pergunta).includes(termo) &&
                (situacao === "todas" || (situacao === "encerradas" ? e.encerrada : !e.encerrada)),
        ) ?? [];
    const atual = aba === "avisos" ? avisos : enquetes;

    async function atualizar() {
        await Promise.all([avisos.atualizar(), enquetes.atualizar()]);
    }

    async function votar(enqueteId: string, opcaoId: string) {
        try {
            await votarComoProprietario(enqueteId, opcaoId);
        } catch (e) {
            const erro = e as { response?: { data?: { erro?: string } } };

            throw new Error(erro.response?.data?.erro ?? "Não foi possível registrar seu voto.");
        }

        await enquetes.atualizar();
    }

    return (
        <PaginaProprietario
            titulo="Comunicação"
            descricao="Leia os avisos da gestão e participe das enquetes do seu condomínio."
            erro={atual.erro}
            atualizar={atualizar}
            atualizando={avisos.atualizando || enquetes.atualizando}
        >
            <AbasSegmentadas
                abas={[
                    { id: "avisos", titulo: "Avisos", icone: "megaphone-outline" },
                    { id: "enquetes", titulo: "Enquetes", icone: "stats-chart-outline" },
                ]}
                ativa={aba}
                aoSelecionar={(item) => {
                    setAba(item);
                    setBusca("");
                }}
            />

            <TextInput
                accessibilityLabel="Buscar publicação"
                placeholder={aba === "avisos" ? "Buscar nos avisos" : "Buscar nas enquetes"}
                placeholderTextColor={cores.textoSuave}
                style={p.input}
                value={busca}
                onChangeText={setBusca}
            />

            {aba === "enquetes" && (
                <View style={p.linha}>
                    {(["todas", "abertas", "encerradas"] as const).map((item) => (
                        <ChipFiltro
                            key={item}
                            ativo={situacao === item}
                            texto={
                                item === "todas"
                                    ? "Todas"
                                    : item === "abertas"
                                      ? "Abertas"
                                      : "Encerradas"
                            }
                            onPress={() => setSituacao(item)}
                        />
                    ))}
                </View>
            )}

            {atual.carregando ? (
                <View style={p.carregando}>
                    <ActivityIndicator color={cores.primaria} size="small" />
                    <Text style={p.carregandoTexto}>Carregando publicações…</Text>
                </View>
            ) : (
                atual.dados &&
                (aba === "avisos" ? (
                    listaAvisos.length === 0 ? (
                        <Vazio
                            titulo="Nenhum aviso encontrado"
                            descricao={
                                busca
                                    ? "Tente buscar por outro termo."
                                    : "As publicações da gestão aparecerão aqui."
                            }
                            icone="megaphone-outline"
                        />
                    ) : (
                        listaAvisos.map((a) => (
                            <AvisoProprietarioCard
                                key={a.id}
                                aviso={a}
                                onPress={() => setSelecionado(a)}
                            />
                        ))
                    )
                ) : listaEnquetes.length === 0 ? (
                    <Vazio
                        titulo="Nenhuma enquete encontrada"
                        descricao="Não há enquetes para os filtros selecionados."
                        icone="stats-chart-outline"
                    />
                ) : (
                    <>
                        <Text style={p.descricao}>
                            Cada usuário pode votar uma vez em cada enquete, independentemente do
                            número de unidades.
                        </Text>

                        <CardEnquetes enquetes={listaEnquetes} onVotar={votar} />
                    </>
                ))
            )}

            <ModalDetalhesAviso
                aviso={selecionado}
                visivel={selecionado !== null}
                onFechar={() => setSelecionado(null)}
            />
        </PaginaProprietario>
    );
}
