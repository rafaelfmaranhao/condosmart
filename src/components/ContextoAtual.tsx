import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/screens/auth/AuthContext";
import { nomePapel } from "@/utils/contextoAtivo";
import { TrocaCondominio } from "./TrocaCondominio";

export function ContextoAtual({ exibirTrocaCondominio = true }: { exibirTrocaCondominio?: boolean }) {
    const { usuario } = useAuth();
    const router = useRouter();

    if (!usuario?.vinculoId) return null;

    return <View style={s.barra}>
        <View style={{ flex: 1 }}>
            <Text style={s.nome}>{usuario.condominioNome}</Text>

            <Text style={s.detalhe}>
                {nomePapel(usuario.papel ?? "")}
                {usuario.unidadeId ? ` · Bloco ${usuario.bloco} · Unidade ${usuario.unidadeNome}` : ""}
            </Text>
        </View>

        <TouchableOpacity
            accessibilityRole="button"
            style={s.botao}
            onPress={() => router.push("/auth/selecionar-contexto")}
        >
            <Text style={s.acao}>Trocar perfil</Text>
        </TouchableOpacity>

        {exibirTrocaCondominio && <TrocaCondominio />}
    </View>;
}

const s = StyleSheet.create({
    barra: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 10,
        padding: 16,
        marginBottom: 16,
        borderRadius: 14,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#DDE6EF"
    },

    nome: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
        color: "#24374B"
    },

    detalhe: {
        fontSize: 12,
        color: "#62788C",
        marginTop: 3
    },

    botao: {
        minHeight: 44,
        padding: 10,
        justifyContent: "center"
    },

    acao: {
        fontFamily: "Inter_500Medium",
        color: "#227dc3",
        fontSize: 12
    }
});
