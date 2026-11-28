import React from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    Platform,
    useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PaletaTema, TEMA_CLARO, adaptarCorTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { BotaoTema } from "@/components/SeletorTema";
import { useAuth } from "@/screens/auth/AuthContext";
import type { CobrancaProprietario, SituacaoCobranca } from "@/services/proprietarioService";

export const moeda = (valor: number) =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const dataCurta = (valor?: string | null) =>
    valor ? valor.slice(0, 10).split("-").reverse().join("/") : "Não informado";

function obterSituacao(
    status: SituacaoCobranca,
    cores: PaletaTema,
    ehEscuro: boolean,
): { texto: string; cor: string; fundo: string } {
    switch (status) {
        case "pendente":
            return {
                texto: "A vencer",
                cor: cores.aviso,
                fundo: ehEscuro ? cores.avisoFundo : "#FFF6DF",
            };
        case "atrasado":
            return {
                texto: "Em atraso",
                cor: cores.erro,
                fundo: ehEscuro ? cores.erroFundo : "#FCEEEE",
            };
        case "pago":
            return {
                texto: "Pago",
                cor: cores.sucesso,
                fundo: ehEscuro ? cores.sucessoFundo : "#EAF5EC",
            };
        case "cancelado":
            return {
                texto: "Cancelado",
                cor: cores.neutroBadge,
                fundo: cores.neutroBadgeFundo,
            };
    }
}

export function Situacao({ status }: { status: SituacaoCobranca }) {
    const estilos = useEstilosProprietario();
    const { cores, ehEscuro } = useTema();
    const info = obterSituacao(status, cores, ehEscuro);

    return (
        <View style={[estilos.badge, { backgroundColor: info.fundo }]}>
            <Text style={[estilos.badgeTexto, { color: info.cor }]}>{info.texto}</Text>
        </View>
    );
}

export function PaginaProprietario({
    titulo,
    descricao,
    acaoCabecalho,
    exibirContexto = true,
    children,
    carregando = false,
    erro,
    atualizar,
    atualizando = false,
}: {
    titulo: string;
    descricao: string;
    acaoCabecalho?: React.ReactNode;
    exibirContexto?: boolean;
    children: React.ReactNode;
    carregando?: boolean;
    erro?: string | null;
    atualizar?: () => Promise<void>;
    atualizando?: boolean;
}) {
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const { usuario } = useAuth();
    const estilos = useEstilosProprietario();
    const { cores } = useTema();
    const ehDesktop = Platform.OS === "web" && width >= 768;

    return (
        <ScrollView
            style={estilos.fundo}
            contentContainerStyle={[
                estilos.pagina,
                { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40 },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={
                atualizar ? (
                    <RefreshControl
                        refreshing={atualizando}
                        onRefresh={() => void atualizar()}
                        colors={[cores.primaria]}
                        tintColor={cores.primaria}
                        progressBackgroundColor={cores.superficie}
                    />
                ) : undefined
            }
        >
            <View style={estilos.cabecalho}>
                <View style={estilos.cabecalhoTextos}>
                    <Text style={estilos.titulo}>{titulo}</Text>

                    <Text style={estilos.descricao}>{descricao}</Text>

                    {exibirContexto && usuario?.condominioNome ? (
                        <View style={estilos.contexto}>
                            <Ionicons name="business-outline" size={13} color={cores.primaria} />

                            <Text style={estilos.contextoTexto} numberOfLines={1}>
                                {usuario.condominioNome}
                                {usuario.unidadeId
                                    ? ` · Bloco ${usuario.bloco} · Un. ${usuario.unidadeNome}`
                                    : ""}
                            </Text>
                        </View>
                    ) : null}
                </View>

                {(acaoCabecalho || !ehDesktop) && (
                    <View style={estilos.cabecalhoAcoes}>
                        {acaoCabecalho}
                        {!ehDesktop && <BotaoTema compacto />}
                    </View>
                )}
            </View>

            {erro && (
                <View accessibilityRole="alert" style={estilos.erro}>
                    <View style={estilos.erroTopo}>
                        <Ionicons name="alert-circle-outline" size={18} color={cores.erro} />
                        <Text style={[estilos.erroTexto, estilos.flex]}>{erro}</Text>
                    </View>

                    {atualizar && (
                        <TouchableOpacity style={estilos.botao} onPress={() => void atualizar()}>
                            <Text style={estilos.link}>Tentar novamente</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}

            {carregando ? (
                <View style={estilos.carregando}>
                    <ActivityIndicator color={cores.primaria} size="large" />

                    <Text style={estilos.carregandoTexto}>Carregando informações…</Text>
                </View>
            ) : (
                children
            )}
        </ScrollView>
    );
}

export function AbasSegmentadas<T extends string>({
    abas,
    ativa,
    aoSelecionar,
}: {
    abas: readonly { id: T; titulo: string; icone?: keyof typeof Ionicons.glyphMap }[];
    ativa: T;
    aoSelecionar: (id: T) => void;
}) {
    const estilos = useEstilosProprietario();
    const { cores } = useTema();

    return (
        <View style={estilos.containerAbas} accessibilityRole="tablist">
            {abas.map(({ id, titulo, icone }) => {
                const selecionada = id === ativa;

                return (
                    <TouchableOpacity
                        key={id}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: selecionada }}
                        activeOpacity={0.7}
                        style={[estilos.abaItem, selecionada && estilos.abaItemAtiva]}
                        onPress={() => aoSelecionar(id)}
                    >
                        {icone && (
                            <Ionicons
                                name={icone}
                                size={16}
                                color={selecionada ? cores.primaria : cores.textoSuave}
                            />
                        )}
                        <Text style={[estilos.abaTexto, selecionada && estilos.abaTextoAtiva]}>
                            {titulo}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

export function ChipFiltro({
    texto,
    ativo,
    onPress,
    role = "button",
}: {
    texto: string;
    ativo: boolean;
    onPress: () => void;
    role?: "button" | "tab";
}) {
    const estilos = useEstilosProprietario();

    return (
        <TouchableOpacity
            accessibilityRole={role}
            accessibilityState={{ selected: ativo }}
            activeOpacity={0.7}
            style={[estilos.chip, ativo && estilos.chipAtivo]}
            onPress={onPress}
        >
            <Text style={[estilos.chipTexto, ativo && estilos.chipTextoAtivo]}>{texto}</Text>
        </TouchableOpacity>
    );
}

export function CardLista({
    titulo,
    subtitulo,
    acao,
    onAcao,
    children,
}: {
    titulo?: string;
    subtitulo?: string;
    acao?: string;
    onAcao?: () => void;
    children: React.ReactNode;
}) {
    const estilos = useEstilosProprietario();

    return (
        <View style={estilos.cardLista}>
            {(titulo || acao) && (
                <View style={estilos.cardListaHeader}>
                    <View style={estilos.flex}>
                        {titulo ? <Text style={estilos.listaTitulo}>{titulo}</Text> : null}
                        {subtitulo ? <Text style={estilos.descricao}>{subtitulo}</Text> : null}
                    </View>

                    {acao && onAcao ? (
                        <TouchableOpacity
                            accessibilityRole="button"
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            onPress={onAcao}
                        >
                            <Text style={estilos.link}>{acao}</Text>
                        </TouchableOpacity>
                    ) : null}
                </View>
            )}

            {children}
        </View>
    );
}

export function Secao({
    titulo,
    acao,
    onPress,
}: {
    titulo: string;
    acao?: string;
    onPress?: () => void;
}) {
    const estilos = useEstilosProprietario();

    return (
        <View style={estilos.secao}>
            <Text style={estilos.secaoTitulo}>{titulo}</Text>

            {acao && (
                <TouchableOpacity accessibilityRole="button" style={estilos.botao} onPress={onPress}>
                    <Text style={estilos.link}>{acao}</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

export interface ColunaResumo {
    rotulo: string;
    valor: string;
    cor: string;
    fundoIcone: string;
    icone: keyof typeof Ionicons.glyphMap;
}

export function CardResumoFinanceiro({
    rotulo,
    valorPrincipal,
    esquerda,
    direita,
}: {
    rotulo: string;
    valorPrincipal: string;
    esquerda: ColunaResumo;
    direita: ColunaResumo;
}) {
    const estilos = useEstilosProprietario();
    const { ehEscuro } = useTema();
    const corEsquerda = adaptarCorTema(esquerda.cor, ehEscuro);
    const fundoEsquerda = adaptarCorTema(esquerda.fundoIcone, ehEscuro);
    const corDireita = adaptarCorTema(direita.cor, ehEscuro);
    const fundoDireita = adaptarCorTema(direita.fundoIcone, ehEscuro);

    return (
        <View style={estilos.cardSaldo}>
            <Text style={estilos.cardSaldoLabel}>{rotulo}</Text>
            <Text style={estilos.cardSaldoValor}>{valorPrincipal}</Text>

            <View style={estilos.saldoDivisor} />

            <View style={estilos.resumoLinha}>
                <View style={estilos.resumoColuna}>
                    <View style={estilos.iconeRotulo}>
                        <View style={[estilos.miniBadgeIcon, { backgroundColor: fundoEsquerda }]}>
                            <Ionicons name={esquerda.icone} size={12} color={corEsquerda} />
                        </View>
                        <Text style={estilos.resumoRotulo}>{esquerda.rotulo}</Text>
                    </View>
                    <Text style={[estilos.resumoValor, { color: corEsquerda }]}>
                        {esquerda.valor}
                    </Text>
                </View>

                <View style={estilos.divisorVertical} />

                <View style={estilos.resumoColuna}>
                    <View style={estilos.iconeRotulo}>
                        <View style={[estilos.miniBadgeIcon, { backgroundColor: fundoDireita }]}>
                            <Ionicons name={direita.icone} size={12} color={corDireita} />
                        </View>
                        <Text style={estilos.resumoRotulo}>{direita.rotulo}</Text>
                    </View>
                    <Text style={[estilos.resumoValor, { color: corDireita }]}>
                        {direita.valor}
                    </Text>
                </View>
            </View>
        </View>
    );
}

export function LinhaKpis({
    itens,
}: {
    itens: readonly { rotulo: string; valor: string | number; subtitulo: string; cor: string }[];
}) {
    const estilos = useEstilosProprietario();
    const { ehEscuro } = useTema();

    return (
        <View style={estilos.kpiLinha}>
            {itens.map((item) => (
                <View key={item.rotulo} style={estilos.kpiCard}>
                    <Text style={estilos.kpiLabel}>{item.rotulo}</Text>
                    <Text
                        style={[
                            estilos.kpiValor,
                            { color: adaptarCorTema(item.cor, ehEscuro) },
                        ]}
                    >
                        {item.valor}
                    </Text>
                    <Text style={estilos.kpiSub}>{item.subtitulo}</Text>
                </View>
            ))}
        </View>
    );
}

export function Vazio({
    titulo,
    descricao,
    icone = "file-tray-outline",
    emCard = true,
}: {
    titulo: string;
    descricao: string;
    icone?: keyof typeof Ionicons.glyphMap;
    emCard?: boolean;
}) {
    const estilos = useEstilosProprietario();
    const { cores } = useTema();

    return (
        <View style={[emCard && estilos.card, estilos.vazio]}>
            <View style={estilos.vazioIcone}>
                <Ionicons name={icone} size={28} color={cores.primaria} />
            </View>

            <Text style={estilos.vazioTitulo}>{titulo}</Text>

            <Text style={estilos.vazioSub}>{descricao}</Text>
        </View>
    );
}

export function CobrancaCard({
    item,
    onPress,
    emLista = false,
    primeira = false,
}: {
    item: CobrancaProprietario;
    onPress: () => void;
    emLista?: boolean;
    primeira?: boolean;
}) {
    const estilos = useEstilosProprietario();
    const { cores } = useTema();

    if (emLista) {
        return (
            <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={`Ver detalhes: ${item.categoria}, ${moeda(item.valor)}, unidade ${item.unidade}`}
                activeOpacity={0.7}
                style={[estilos.itemLinha, primeira && estilos.itemLinhaPrimeiro]}
                onPress={onPress}
            >
                <View style={estilos.itemIcone}>
                    <Ionicons name="receipt-outline" size={20} color={cores.primaria} />
                </View>

                <View style={estilos.itemInfo}>
                    <Text style={estilos.itemTitulo} numberOfLines={1}>
                        {item.categoria}
                    </Text>

                    <Text style={estilos.itemSubtitulo} numberOfLines={1}>
                        Bl. {item.bloco} · Un. {item.unidade} • Vence {dataCurta(item.data_vencimento)}
                    </Text>
                </View>

                <View style={estilos.itemDireita}>
                    <Text style={estilos.itemValor}>{moeda(item.valor)}</Text>

                    <Situacao status={item.status} />
                </View>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Ver detalhes: ${item.categoria}, ${moeda(item.valor)}, unidade ${item.unidade}`}
            activeOpacity={0.75}
            style={estilos.card}
            onPress={onPress}
        >
            <View style={estilos.linha}>
                <View style={estilos.icone}>
                    <Ionicons name="receipt-outline" size={20} color={cores.primaria} />
                </View>

                <View style={estilos.flex}>
                    <Text style={estilos.nome}>{item.categoria}</Text>

                    <Text style={estilos.descricao}>
                        Bloco {item.bloco} · Unidade {item.unidade}
                    </Text>
                </View>

                <Ionicons name="chevron-forward" size={18} color={cores.textoSuave} />
            </View>

            <View style={estilos.linha}>
                <Text style={[estilos.valor, estilos.flex]}>{moeda(item.valor)}</Text>

                <Situacao status={item.status} />
            </View>

            <Text style={estilos.descricao}>Vencimento: {dataCurta(item.data_vencimento)}</Text>
        </TouchableOpacity>
    );
}

const criarEstilosProprietario = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        fundo: { flex: 1, backgroundColor: cores.fundo },

        pagina: { paddingHorizontal: 16, gap: 14 },

        cabecalho: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 4,
        },

        cabecalhoTextos: { flex: 1, minWidth: 0 },

        cabecalhoAcoes: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
        },

        titulo: { fontFamily: "Inter_700Bold", fontSize: 24, color: cores.texto },

        descricao: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            lineHeight: 18,
            color: cores.textoSuave,
            marginTop: 2,
        },

        contexto: {
            flexDirection: "row",
            alignItems: "center",
            alignSelf: "flex-start",
            backgroundColor: cores.primariaFundo,
            borderRadius: 8,
            paddingHorizontal: 8,
            paddingVertical: 4,
            gap: 5,
            marginTop: 8,
        },

        contextoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11,
            color: cores.primaria,
            flexShrink: 1,
        },

        secao: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
            marginTop: 4,
        },

        secaoTitulo: { fontFamily: "Inter_700Bold", fontSize: 14, color: cores.texto },

        card: {
            backgroundColor: cores.superficie,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: cores.borda,
            padding: 16,
            gap: 12,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.04,
            shadowRadius: 3,
            elevation: 1,
        },

        cardSaldo: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 18,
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
            fontSize: 30,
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

        resumoColuna: { flex: 1 },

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
            fontSize: 19,
        },

        kpiSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 10.5,
            color: cores.textoSuave,
            marginTop: 2,
        },

        cardLista: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 16,
            elevation: 2,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
        },

        cardListaHeader: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            marginBottom: 8,
        },

        listaTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
            color: cores.texto,
        },

        itemLinha: {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 12,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },

        itemLinhaPrimeiro: {
            borderTopWidth: 0,
        },

        itemIcone: {
            width: 38,
            height: 38,
            borderRadius: 10,
            backgroundColor: cores.superficieSutil,
            justifyContent: "center",
            alignItems: "center",
            marginRight: 10,
        },

        itemInfo: {
            flex: 1,
            minWidth: 0,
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

        itemDireita: {
            alignItems: "flex-end",
            gap: 4,
        },

        itemValor: {
            fontFamily: "Inter_700Bold",
            fontSize: 13.5,
            color: cores.texto,
        },

        containerAbas: {
            flexDirection: "row",
            backgroundColor: cores.abasFundo,
            borderRadius: 12,
            padding: 4,
        },

        abaItem: {
            flex: 1,
            minHeight: 40,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 9,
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

        abaTextoAtiva: {
            fontFamily: "Inter_700Bold",
            color: cores.primaria,
        },

        linha: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 },

        flex: { flex: 1, minWidth: 0, gap: 4 },

        nome: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: cores.texto },

        valor: { fontFamily: "Inter_700Bold", fontSize: 21, color: cores.primaria },

        icone: {
            width: 40,
            height: 40,
            borderRadius: 11,
            backgroundColor: cores.primariaFundo,
            justifyContent: "center",
            alignItems: "center",
        },

        badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: "flex-start" },

        badgeTexto: { fontFamily: "Inter_600SemiBold", fontSize: 10.5 },

        botao: { paddingVertical: 8, paddingHorizontal: 4, minHeight: 40, justifyContent: "center" },

        link: { color: cores.primaria, fontFamily: "Inter_600SemiBold", fontSize: 12.5 },

        primario: {
            flexDirection: "row",
            gap: 6,
            paddingHorizontal: 14,
            paddingVertical: 11,
            borderRadius: 10,
            minHeight: 44,
            backgroundColor: cores.primaria,
            justifyContent: "center",
            alignItems: "center",
            elevation: 2,
        },

        primarioTexto: { color: cores.branco, fontFamily: "Inter_700Bold", fontSize: 12.5 },

        vazio: { alignItems: "center", gap: 8, paddingVertical: 28, paddingHorizontal: 20 },

        vazioIcone: {
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: cores.primariaFundo,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 4,
        },

        vazioTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 14,
            color: cores.texto,
            textAlign: "center",
        },

        vazioSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            textAlign: "center",
            lineHeight: 18,
        },

        carregando: { alignItems: "center", gap: 12, paddingVertical: 40 },

        carregandoTexto: { fontFamily: "Inter_400Regular", fontSize: 13, color: cores.textoSuave },

        erro: {
            padding: 14,
            backgroundColor: ehEscuro ? cores.erroFundo : "#FCEEEE",
            borderWidth: 1,
            borderColor: cores.erroBorda,
            borderRadius: 12,
            gap: 6,
        },

        erroTopo: { flexDirection: "row", alignItems: "center", gap: 8 },

        erroTexto: {
            fontFamily: "Inter_500Medium",
            fontSize: 12.5,
            color: cores.erro,
            lineHeight: 18,
        },

        chip: {
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: cores.borda,
            backgroundColor: cores.superficie,
            justifyContent: "center",
            alignItems: "center",
        },

        chipAtivo: { borderColor: cores.primaria, backgroundColor: cores.primaria },

        chipTexto: { fontFamily: "Inter_600SemiBold", fontSize: 11.5, color: cores.textoSuave },

        chipTextoAtivo: { color: cores.branco },

        input: {
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
            minHeight: 44,
            backgroundColor: cores.superficie,
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.texto,
        },
    });

export const p = criarEstilosProprietario(TEMA_CLARO, false);

export function useEstilosProprietario() {
    return useEstilos(criarEstilosProprietario);
}
