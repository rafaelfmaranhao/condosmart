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
    children,
    carregando = false,
    erro,
    atualizar,
    atualizando = false,
}: {
    titulo: string;
    descricao: string;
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
                { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 32 },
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
                <Text style={p.sobretitulo}>ÁREA DO PROPRIETÁRIO</Text>

                <Text style={p.titulo}>{titulo}</Text>

                <Text style={p.descricao}>{descricao}</Text>

                <View style={p.contexto}>
                    <Ionicons name="business-outline" size={15} color="#227dc3" />

                    <Text style={p.contextoTexto}>{usuario?.condominioNome}</Text>

                    {usuario?.unidadeId && (
                        <Text style={p.contextoTexto}>
                            Bloco {usuario.bloco} · Un. {usuario.unidadeNome}
                        </Text>
                    )}
                </View>
            </View>

            {erro && (
                <View accessibilityRole="alert" style={p.erro}>
                    <Text style={p.erroTexto}>{erro}</Text>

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

                    <Text style={p.descricao}>Carregando suas informações…</Text>
                </View>
            ) : (
                children
            )}
        </ScrollView>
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

export function Vazio({
    titulo,
    descricao,
    icone = "file-tray-outline",
}: {
    titulo: string;
    descricao: string;
    icone?: keyof typeof Ionicons.glyphMap;
}) {
    return (
        <View style={[p.card, p.vazio]}>
            <Ionicons name={icone} size={32} color="#94AEC5" />

            <Text style={p.nome}>{titulo}</Text>

            <Text style={[p.descricao, { textAlign: "center" }]}>{descricao}</Text>
        </View>
    );
}

export function CobrancaCard({
    item,
    onPress,
}: {
    item: CobrancaProprietario;
    onPress: () => void;
}) {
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
                    <Ionicons name="receipt-outline" size={22} color="#227dc3" />
                </View>

                <View style={p.flex}>
                    <Text style={p.nome}>{item.categoria}</Text>

                    <Text style={p.descricao}>
                        Bloco {item.bloco} · Unidade {item.unidade}
                    </Text>
                </View>

                <Ionicons name="chevron-forward" size={18} color="#94AEC5" />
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

    cabecalho: { gap: 7, marginBottom: 6 },

    sobretitulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 10,
        letterSpacing: 1.2,
        color: "#227dc3",
    },

    titulo: { fontFamily: "Inter_700Bold", fontSize: 24, color: "#2B2B29" },

    descricao: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 19, color: "#738392" },

    contexto: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 7,
        marginTop: 5,
    },

    contextoTexto: { fontFamily: "Inter_500Medium", fontSize: 11, color: "#496582" },

    secao: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 10,
        marginTop: 6,
    },

    secaoTitulo: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: "#2B2B29" },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#CADCEC",
        padding: 16,
        gap: 12,
        shadowColor: "#24374B",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
        elevation: 1,
    },

    linha: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 },

    flex: { flex: 1, minWidth: 0, gap: 4 },

    nome: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: "#2B2B29" },

    valor: { fontFamily: "Inter_700Bold", fontSize: 21, color: "#227dc3" },

    icone: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "#EBF3FA",
        justifyContent: "center",
        alignItems: "center",
    },

    badge: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 6, alignSelf: "flex-start" },

    badgeTexto: { fontFamily: "Inter_600SemiBold", fontSize: 10 },

    botao: { paddingVertical: 10, paddingHorizontal: 4, minHeight: 44, justifyContent: "center" },

    link: { color: "#227dc3", fontFamily: "Inter_500Medium", fontSize: 12 },

    primario: {
        flexDirection: "row",
        gap: 8,
        padding: 13,
        borderRadius: 9,
        minHeight: 44,
        backgroundColor: "#227dc3",
        justifyContent: "center",
        alignItems: "center",
    },

    primarioTexto: { color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 12 },

    vazio: { alignItems: "center", gap: 12, padding: 26 },

    carregando: { alignItems: "center", gap: 14, padding: 40 },

    erro: { padding: 14, backgroundColor: "#FCEEEE", borderRadius: 10, gap: 5 },

    erroTexto: { fontSize: 13, color: "#B44D4D", lineHeight: 20 },

    chip: {
        paddingHorizontal: 13,
        paddingVertical: 10,
        minHeight: 42,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: "#DCE6EF",
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
    },

    chipAtivo: { borderColor: "#227dc3", backgroundColor: "#EBF3FA" },

    input: {
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 9,
        padding: 12,
        minHeight: 44,
        backgroundColor: "#FFFFFF",
        fontFamily: "Inter_400Regular",
        fontSize: 13,
        color: "#2B2B29",
    },
});
