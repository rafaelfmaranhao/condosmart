import React from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/screens/auth/AuthContext";
import type { CobrancaProprietario, SituacaoCobranca } from "@/services/proprietarioService";

export const moeda = (valor: number) =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const dataCurta = (valor?: string | null) =>
    valor ? valor.slice(0, 10).split("-").reverse().join("/") : "Não informado";

const situacoes: Record<SituacaoCobranca, { texto: string; cor: string; fundo: string }> = {
    pendente: { texto: "A vencer", cor: "#A97A2A", fundo: "#FFF6DF" },
    atrasado: { texto: "Em atraso", cor: "#B44D4D", fundo: "#FCEEEE" },
    pago: { texto: "Pago", cor: "#2E7D32", fundo: "#EAF5EC" },
    cancelado: { texto: "Cancelado", cor: "#62788C", fundo: "#EEF2F6" },
};

export function Situacao({ status }: { status: SituacaoCobranca }) {
    const info = situacoes[status];

    return (
        <View style={[p.badge, { backgroundColor: info.fundo }]}>
            <Text style={[p.badgeTexto, { color: info.cor }]}>{info.texto}</Text>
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
    const { usuario } = useAuth();

    return (
        <ScrollView
            style={p.fundo}
            contentContainerStyle={[
                p.pagina,
                { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40 },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={
                atualizar ? (
                    <RefreshControl
                        refreshing={atualizando}
                        onRefresh={() => void atualizar()}
                        colors={["#227dc3"]}
                        tintColor="#227dc3"
                    />
                ) : undefined
            }
        >
            <View style={p.cabecalho}>
                <View style={p.cabecalhoTextos}>
                    <Text style={p.titulo}>{titulo}</Text>

                    <Text style={p.descricao}>{descricao}</Text>

                    {exibirContexto && usuario?.condominioNome ? (
                        <View style={p.contexto}>
                            <Ionicons name="business-outline" size={13} color="#227dc3" />

                            <Text style={p.contextoTexto} numberOfLines={1}>
                                {usuario.condominioNome}
                                {usuario.unidadeId
                                    ? ` · Bloco ${usuario.bloco} · Un. ${usuario.unidadeNome}`
                                    : ""}
                            </Text>
                        </View>
                    ) : null}
                </View>

                {acaoCabecalho}
            </View>

            {erro && (
                <View accessibilityRole="alert" style={p.erro}>
                    <View style={p.erroTopo}>
                        <Ionicons name="alert-circle-outline" size={18} color="#B44D4D" />
                        <Text style={[p.erroTexto, p.flex]}>{erro}</Text>
                    </View>

                    {atualizar && (
                        <TouchableOpacity style={p.botao} onPress={() => void atualizar()}>
                            <Text style={p.link}>Tentar novamente</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}

            {carregando ? (
                <View style={p.carregando}>
                    <ActivityIndicator color="#227dc3" size="large" />

                    <Text style={p.carregandoTexto}>Carregando informações…</Text>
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
    return (
        <View style={p.containerAbas} accessibilityRole="tablist">
            {abas.map(({ id, titulo, icone }) => {
                const selecionada = id === ativa;

                return (
                    <TouchableOpacity
                        key={id}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: selecionada }}
                        activeOpacity={0.7}
                        style={[p.abaItem, selecionada && p.abaItemAtiva]}
                        onPress={() => aoSelecionar(id)}
                    >
                        {icone && (
                            <Ionicons
                                name={icone}
                                size={16}
                                color={selecionada ? "#227dc3" : "#8D8B84"}
                            />
                        )}
                        <Text style={[p.abaTexto, selecionada && p.abaTextoAtiva]}>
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
    return (
        <TouchableOpacity
            accessibilityRole={role}
            accessibilityState={{ selected: ativo }}
            activeOpacity={0.7}
            style={[p.chip, ativo && p.chipAtivo]}
            onPress={onPress}
        >
            <Text style={[p.chipTexto, ativo && p.chipTextoAtivo]}>{texto}</Text>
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
    return (
        <View style={p.cardLista}>
            {(titulo || acao) && (
                <View style={p.cardListaHeader}>
                    <View style={p.flex}>
                        {titulo ? <Text style={p.listaTitulo}>{titulo}</Text> : null}
                        {subtitulo ? <Text style={p.descricao}>{subtitulo}</Text> : null}
                    </View>

                    {acao && onAcao ? (
                        <TouchableOpacity
                            accessibilityRole="button"
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            onPress={onAcao}
                        >
                            <Text style={p.link}>{acao}</Text>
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
    return (
        <View style={p.secao}>
            <Text style={p.secaoTitulo}>{titulo}</Text>

            {acao && (
                <TouchableOpacity accessibilityRole="button" style={p.botao} onPress={onPress}>
                    <Text style={p.link}>{acao}</Text>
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
    return (
        <View style={p.cardSaldo}>
            <Text style={p.cardSaldoLabel}>{rotulo}</Text>
            <Text style={p.cardSaldoValor}>{valorPrincipal}</Text>

            <View style={p.saldoDivisor} />

            <View style={p.resumoLinha}>
                <View style={p.resumoColuna}>
                    <View style={p.iconeRotulo}>
                        <View style={[p.miniBadgeIcon, { backgroundColor: esquerda.fundoIcone }]}>
                            <Ionicons name={esquerda.icone} size={12} color={esquerda.cor} />
                        </View>
                        <Text style={p.resumoRotulo}>{esquerda.rotulo}</Text>
                    </View>
                    <Text style={[p.resumoValor, { color: esquerda.cor }]}>{esquerda.valor}</Text>
                </View>

                <View style={p.divisorVertical} />

                <View style={p.resumoColuna}>
                    <View style={p.iconeRotulo}>
                        <View style={[p.miniBadgeIcon, { backgroundColor: direita.fundoIcone }]}>
                            <Ionicons name={direita.icone} size={12} color={direita.cor} />
                        </View>
                        <Text style={p.resumoRotulo}>{direita.rotulo}</Text>
                    </View>
                    <Text style={[p.resumoValor, { color: direita.cor }]}>{direita.valor}</Text>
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
    return (
        <View style={p.kpiLinha}>
            {itens.map((item) => (
                <View key={item.rotulo} style={p.kpiCard}>
                    <Text style={p.kpiLabel}>{item.rotulo}</Text>
                    <Text style={[p.kpiValor, { color: item.cor }]}>{item.valor}</Text>
                    <Text style={p.kpiSub}>{item.subtitulo}</Text>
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
    return (
        <View style={[emCard && p.card, p.vazio]}>
            <View style={p.vazioIcone}>
                <Ionicons name={icone} size={28} color="#227dc3" />
            </View>

            <Text style={p.vazioTitulo}>{titulo}</Text>

            <Text style={p.vazioSub}>{descricao}</Text>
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
    if (emLista) {
        return (
            <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={`Ver detalhes: ${item.categoria}, ${moeda(item.valor)}, unidade ${item.unidade}`}
                activeOpacity={0.7}
                style={[p.itemLinha, primeira && p.itemLinhaPrimeiro]}
                onPress={onPress}
            >
                <View style={p.itemIcone}>
                    <Ionicons name="receipt-outline" size={20} color="#227dc3" />
                </View>

                <View style={p.itemInfo}>
                    <Text style={p.itemTitulo} numberOfLines={1}>
                        {item.categoria}
                    </Text>

                    <Text style={p.itemSubtitulo} numberOfLines={1}>
                        Bl. {item.bloco} · Un. {item.unidade} • Vence {dataCurta(item.data_vencimento)}
                    </Text>
                </View>

                <View style={p.itemDireita}>
                    <Text style={p.itemValor}>{moeda(item.valor)}</Text>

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
            style={p.card}
            onPress={onPress}
        >
            <View style={p.linha}>
                <View style={p.icone}>
                    <Ionicons name="receipt-outline" size={20} color="#227dc3" />
                </View>

                <View style={p.flex}>
                    <Text style={p.nome}>{item.categoria}</Text>

                    <Text style={p.descricao}>
                        Bloco {item.bloco} · Unidade {item.unidade}
                    </Text>
                </View>

                <Ionicons name="chevron-forward" size={18} color="#8D8B84" />
            </View>

            <View style={p.linha}>
                <Text style={[p.valor, p.flex]}>{moeda(item.valor)}</Text>

                <Situacao status={item.status} />
            </View>

            <Text style={p.descricao}>Vencimento: {dataCurta(item.data_vencimento)}</Text>
        </TouchableOpacity>
    );
}

export const p = StyleSheet.create({
    fundo: { flex: 1, backgroundColor: "#F7F9FC" },

    pagina: { paddingHorizontal: 16, gap: 14 },

    cabecalho: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        marginBottom: 4,
    },

    cabecalhoTextos: { flex: 1, minWidth: 0 },

    titulo: { fontFamily: "Inter_700Bold", fontSize: 24, color: "#2B2B29" },

    descricao: { fontFamily: "Inter_400Regular", fontSize: 12.5, lineHeight: 18, color: "#8D8B84", marginTop: 2 },

    contexto: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        backgroundColor: "#EBF3FA",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        gap: 5,
        marginTop: 8,
    },

    contextoTexto: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: "#227dc3", flexShrink: 1 },

    secao: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 10,
        marginTop: 4,
    },

    secaoTitulo: { fontFamily: "Inter_700Bold", fontSize: 14, color: "#2B2B29" },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#CADCEC",
        padding: 16,
        gap: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
        elevation: 1,
    },

    cardSaldo: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 18,
        padding: 18,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
    },

    cardSaldoLabel: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#8D8B84",
        marginBottom: 4,
    },

    cardSaldoValor: {
        fontFamily: "Inter_700Bold",
        fontSize: 30,
        color: "#227dc3",
    },

    saldoDivisor: {
        height: 1,
        backgroundColor: "#EFEEEA",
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
        backgroundColor: "#EFEEEA",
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
        color: "#8D8B84",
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
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 16,
        padding: 12,
        elevation: 1,
    },

    kpiLabel: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: "#8D8B84",
        marginBottom: 2,
    },

    kpiValor: {
        fontFamily: "Inter_700Bold",
        fontSize: 19,
    },

    kpiSub: {
        fontFamily: "Inter_400Regular",
        fontSize: 10.5,
        color: "#8D8B84",
        marginTop: 2,
    },

    cardLista: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 18,
        padding: 16,
        elevation: 2,
        shadowColor: "#000",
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
        color: "#2B2B29",
    },

    itemLinha: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: "#EFEEEA",
    },

    itemLinhaPrimeiro: {
        borderTopWidth: 0,
    },

    itemIcone: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#F0F5FA",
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
        color: "#2B2B29",
        marginBottom: 2,
    },

    itemSubtitulo: {
        fontFamily: "Inter_400Regular",
        fontSize: 11,
        color: "#8D8B84",
    },

    itemDireita: {
        alignItems: "flex-end",
        gap: 4,
    },

    itemValor: {
        fontFamily: "Inter_700Bold",
        fontSize: 13.5,
        color: "#2B2B29",
    },

    containerAbas: {
        flexDirection: "row",
        backgroundColor: "#EBF1F7",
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
        backgroundColor: "#FFFFFF",
        elevation: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
    },

    abaTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#8D8B84",
    },

    abaTextoAtiva: {
        fontFamily: "Inter_700Bold",
        color: "#227dc3",
    },

    linha: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 },

    flex: { flex: 1, minWidth: 0, gap: 4 },

    nome: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: "#2B2B29" },

    valor: { fontFamily: "Inter_700Bold", fontSize: 21, color: "#227dc3" },

    icone: {
        width: 40,
        height: 40,
        borderRadius: 11,
        backgroundColor: "#EBF3FA",
        justifyContent: "center",
        alignItems: "center",
    },

    badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: "flex-start" },

    badgeTexto: { fontFamily: "Inter_600SemiBold", fontSize: 10.5 },

    botao: { paddingVertical: 8, paddingHorizontal: 4, minHeight: 40, justifyContent: "center" },

    link: { color: "#227dc3", fontFamily: "Inter_600SemiBold", fontSize: 12.5 },

    primario: {
        flexDirection: "row",
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 11,
        borderRadius: 10,
        minHeight: 44,
        backgroundColor: "#227dc3",
        justifyContent: "center",
        alignItems: "center",
        elevation: 2,
    },

    primarioTexto: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 12.5 },

    vazio: { alignItems: "center", gap: 8, paddingVertical: 28, paddingHorizontal: 20 },

    vazioIcone: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#EBF3FA",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 4,
    },

    vazioTitulo: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 14,
        color: "#2B2B29",
        textAlign: "center",
    },

    vazioSub: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#8D8B84",
        textAlign: "center",
        lineHeight: 18,
    },

    carregando: { alignItems: "center", gap: 12, paddingVertical: 40 },

    carregandoTexto: { fontFamily: "Inter_400Regular", fontSize: 13, color: "#8D8B84" },

    erro: {
        padding: 14,
        backgroundColor: "#FCEEEE",
        borderWidth: 1,
        borderColor: "#F5C2C2",
        borderRadius: 12,
        gap: 6,
    },

    erroTopo: { flexDirection: "row", alignItems: "center", gap: 8 },

    erroTexto: { fontFamily: "Inter_500Medium", fontSize: 12.5, color: "#B44D4D", lineHeight: 18 },

    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#CADCEC",
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
    },

    chipAtivo: { borderColor: "#227dc3", backgroundColor: "#227dc3" },

    chipTexto: { fontFamily: "Inter_600SemiBold", fontSize: 11.5, color: "#8D8B84" },

    chipTextoAtivo: { color: "#FFFFFF" },

    input: {
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        minHeight: 44,
        backgroundColor: "#FFFFFF",
        fontFamily: "Inter_400Regular",
        fontSize: 13,
        color: "#2B2B29",
    },
});
