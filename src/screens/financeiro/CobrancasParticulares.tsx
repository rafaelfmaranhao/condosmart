import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/screens/auth/AuthContext";
import { destinoContexto } from "@/utils/contextoAtivo";
import { p } from "@/components/proprietario/ElementosProprietario";
import { PainelCobrancasParticulares } from "@/components/proprietario/PainelCobrancasParticulares";

export default function CobrancasParticulares() {
    const { usuario } = useAuth();
    const { historico } = useLocalSearchParams<{ historico?: string }>();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    if (!usuario) return <Redirect href="/auth/login" />;
    const pessoal = historico === "1" || !usuario.vinculoId;
    if (!pessoal && usuario.papel === "proprietario")
        return <Redirect href="/proprietario/financeiro?aba=particulares" />;

    return (
        <ScrollView
            style={p.fundo}
            contentContainerStyle={[
                p.pagina,
                { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 },
            ]}
        >
            <TouchableOpacity
                accessibilityRole="button"
                style={p.botao}
                onPress={() =>
                    router.canGoBack() ? router.back() : router.replace(destinoContexto(usuario))
                }
            >
                <Text style={p.link}>Voltar</Text>
            </TouchableOpacity>
            <Text style={p.titulo}>
                {pessoal ? "Histórico de cobranças particulares" : "Cobranças do proprietário"}
            </Text>
            {!pessoal && (
                <Text style={p.descricao}>
                    {usuario.condominioNome} · Bloco {usuario.bloco} · Unidade {usuario.unidadeNome}
                </Text>
            )}
            <PainelCobrancasParticulares
                key={[usuario.usuarioId, usuario.vinculoId, pessoal].join(":")}
                usuario={usuario}
                historico={pessoal}
            />
        </ScrollView>
    );
}
