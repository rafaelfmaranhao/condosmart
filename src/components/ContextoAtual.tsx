import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/screens/auth/AuthContext";
import { nomePapel } from "@/utils/contextoAtivo";
import { TrocaCondominio } from "./TrocaCondominio";
import { PaletaTema } from "@/constants/theme";
import { useEstilos } from "@/contexts/ThemeContext";

export function ContextoAtual({ exibirTrocaCondominio = true }: { exibirTrocaCondominio?: boolean }) {
    const { usuario } = useAuth();
    const router = useRouter();
    const s = useEstilos(criarEstilos);

    if (!usuario?.vinculoId) return null;

    return <View style={s.barra}>
        <View style={{ flex: 1 }}>
            <Text style={s.nome}>{usuario.condominioNome}</Text>

            <Text style={s.detalhe}>
                {nomePapel(usuario.papel ?? "")}
                {usuario.unidadeId ? ` · ${usuario.bloco} · ${usuario.unidadeNome}` : ""}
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

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) => StyleSheet.create({
    barra: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 10,
        padding: 16,
        marginVertical: 16,
        borderRadius: 14,
        backgroundColor: cores.superficie,
        borderWidth: 1,
        borderColor: ehEscuro ? cores.borda : "#DDE6EF"
    },

    nome: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
        color: ehEscuro ? cores.texto : "#24374B"
    },

    detalhe: {
        fontSize: 12,
        color: cores.neutroBadge,
        marginTop: 3
    },

    botao: {
        minHeight: 44,
        padding: 10,
        justifyContent: "center"
    },

    acao: {
        fontFamily: "Inter_500Medium",
        color: cores.primaria,
        fontSize: 12
    }
});
