import { useCallback, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTema } from "@/contexts/ThemeContext";
import { useAuth } from "@/screens/auth/AuthContext";
import { useConsultaProprietario } from "@/hooks/use-consulta-proprietario";
import {
    getAvisosProprietario,
    getPainelProprietario,
    CobrancaProprietario,
} from "@/services/proprietarioService";
import type { Aviso } from "@/services/avisoService";
import {
    PaginaProprietario,
    Secao,
    Vazio,
    CardLista,
    CobrancaCard,
    moeda,
    useEstilosProprietario,
} from "@/components/proprietario/ElementosProprietario";
import { DetalhesCobranca } from "@/components/proprietario/DetalhesCobranca";
import { AvisoProprietarioCard } from "@/components/proprietario/AvisoProprietarioCard";
import { ModalDetalhesAviso } from "@/components/ModalDetalhesAviso";


export default function InicioProprietario() {
    const { usuario } = useAuth();
    const router = useRouter();
    const p = useEstilosProprietario();
    const { cores, ehEscuro } = useTema();

    const condominio = usuario!.condominioId;
    const unidade = usuario!.unidadeId;
    const painel = useConsultaProprietario(
        `${condominio}:${unidade}`,
        useCallback(
            () => getPainelProprietario(condominio, { unidade_id: unidade }),
            [condominio, unidade],
        ),
    );
    const avisos = useConsultaProprietario(
        condominio,
        useCallback(() => getAvisosProprietario(condominio), [condominio]),
    );

    const [cobranca, setCobranca] = useState<CobrancaProprietario | null>(null);
    const [aviso, setAviso] = useState<Aviso | null>(null);

    const dados = painel.dados;

    async function atualizar() {
        await Promise.all([painel.atualizar(), avisos.atualizar()]);
    }

    return (
        <PaginaProprietario
            titulo={`Olá, ${usuario?.nome.split(" ")[0]}`}
            descricao="Sua unidade, suas cobranças e as novidades do condomínio em um só lugar."
            carregando={painel.carregando}
            erro={painel.erro}
            atualizar={atualizar}
            atualizando={painel.atualizando || avisos.atualizando}
        >
            {dados && (
                <>
                    <View
                        style={[
                            p.card,
                            {
                                backgroundColor: ehEscuro ? cores.primariaEscura : cores.primaria,
                                borderColor: ehEscuro ? cores.primariaBorda : cores.primaria,
                                gap: 14,
                            },
                        ]}
                    >
                        <View style={p.linha}>
                            <Ionicons name="key-outline" size={26} color={cores.branco} />

                            <Text style={[p.nome, { color: cores.branco }]}>
                                Visão da sua unidade
                            </Text>
                        </View>

                        <Text style={[p.descricao, { color: "#DEEEFB" }]}>
                            Valor em aberto · inclui cobranças a vencer e em atraso
                        </Text>

                        <Text style={[p.valor, { color: cores.branco, fontSize: 30 }]}>
                            {moeda(dados.resumo.pendente.valor + dados.resumo.atrasado.valor)}
                        </Text>

                        <TouchableOpacity
                            style={[
                                p.primario,
                                {
                                    backgroundColor: ehEscuro ? cores.fundo : cores.branco,
                                    alignSelf: "flex-start",
                                },
                            ]}
                            onPress={() => router.push("/proprietario/financeiro?aba=condominio")}
                        >
                            <Text style={[p.primarioTexto, { color: cores.primaria }]}>
                                Consultar cobranças
                            </Text>

                            <Ionicons name="arrow-forward" size={16} color={cores.primaria} />
                        </TouchableOpacity>
                    </View>

                    <View style={p.linha}>
                        <View style={[p.card, { flex: 1, minWidth: 140 }]}>
                            <Text style={p.descricao}>Em atraso</Text>

                            <Text style={[p.valor, { color: cores.erro, fontSize: 19 }]}>
                                {moeda(dados.resumo.atrasado.valor)}
                            </Text>

                            <Text style={p.descricao}>
                                {dados.resumo.atrasado.quantidade} cobrança(s)
                            </Text>
                        </View>

                        <View style={[p.card, { flex: 1, minWidth: 140 }]}>
                            <Text style={p.descricao}>A vencer</Text>

                            <Text style={[p.valor, { fontSize: 19 }]}>
                                {moeda(dados.resumo.pendente.valor)}
                            </Text>

                            <Text style={p.descricao}>
                                {dados.resumo.pendente.quantidade} cobrança(s)
                            </Text>
                        </View>
                    </View>

                    <Secao titulo="Acesso rápido" />

                    <View style={p.linha}>
                        {(
                            [
                                {
                                    titulo: "Minhas unidades",
                                    icone: "home-outline",
                                    rota: "/proprietario/unidades",
                                    detalhe: `${dados.unidades.length} neste condomínio`,
                                },
                                {
                                    titulo: "Comunicação",
                                    icone: "megaphone-outline",
                                    rota: "/proprietario/comunicacao",
                                    detalhe: "Avisos e enquetes",
                                },
                            ] as const
                        ).map((atalho) => (
                            <TouchableOpacity
                                key={atalho.rota}
                                style={[p.card, { flex: 1, minWidth: 140 }]}
                                onPress={() => router.push(atalho.rota)}
                            >
                                <Ionicons name={atalho.icone} size={25} color={cores.primaria} />

                                <Text style={p.nome}>{atalho.titulo}</Text>

                                <Text style={p.descricao}>{atalho.detalhe}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <CardLista
                        titulo="Cobranças em aberto"
                        acao="Ver todas"
                        onAcao={() => router.push("/proprietario/financeiro?aba=condominio")}
                    >
                        {dados.proximas.length === 0 ? (
                            <Vazio
                                emCard={false}
                                titulo="Nenhuma cobrança em aberto"
                                descricao="Não há cobranças pendentes ou atrasadas para a unidade selecionada."
                                icone="checkmark-circle-outline"
                            />
                        ) : (
                            dados.proximas.map((item, indice) => (
                                <CobrancaCard
                                    key={item.id}
                                    item={item}
                                    emLista
                                    primeira={indice === 0}
                                    onPress={() => setCobranca(item)}
                                />
                            ))
                        )}
                    </CardLista>
                </>
            )}

            <Secao
                titulo="Últimos avisos"
                acao="Ver mural"
                onPress={() => router.push("/proprietario/comunicacao")}
            />

            {avisos.erro ? (
                <View style={p.erro}>
                    <Text style={p.erroTexto}>{avisos.erro}</Text>

                    <TouchableOpacity style={p.botao} onPress={() => void avisos.atualizar()}>
                        <Text style={p.link}>Tentar novamente</Text>
                    </TouchableOpacity>
                </View>
            ) : avisos.carregando ? (
                <Text style={p.descricao}>Carregando avisos…</Text>
            ) : avisos.dados?.length === 0 ? (
                <Vazio
                    titulo="Nenhum aviso publicado"
                    descricao="As próximas publicações da gestão aparecerão aqui."
                    icone="megaphone-outline"
                />
            ) : (
                avisos.dados
                    ?.slice(0, 3)
                    .map((item) => (
                        <AvisoProprietarioCard
                            key={item.id}
                            aviso={item}
                            onPress={() => setAviso(item)}
                        />
                    ))
            )}

            <DetalhesCobranca item={cobranca} onFechar={() => setCobranca(null)} />

            <ModalDetalhesAviso
                aviso={aviso}
                visivel={aviso !== null}
                onFechar={() => setAviso(null)}
            />
        </PaginaProprietario>
    );
}
