import { Redirect, useRouter } from "expo-router";
import { View, Text, TouchableOpacity } from "react-native";
import { useAuth } from "@/screens/auth/AuthContext";
import { destinoContexto } from "@/utils/contextoAtivo";

export default function ContextoIndisponivel() {
    const { usuario, logout } = useAuth();
    const router = useRouter();

    if (!usuario || destinoContexto(usuario) !== "/auth/contexto-indisponivel") return <Redirect href={destinoContexto(usuario)} />;

    return <View style={{
        flex: 1,
        backgroundColor: "#F7F9FC"
    }}>
        <View style={{
            padding: 24,
            gap: 20
        }}>
            <Text style={{ fontSize: 20 }}>Acesso identificado</Text>

            <Text>A área deste perfil ainda não está disponível. Você pode escolher outro vínculo ou sair da conta.</Text>

            <TouchableOpacity
                onPress={() => router.push("/auth/menu")}
                style={{ padding: 14 }}
            >
                <Text>Menu</Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => void logout()}
                style={{ padding: 14 }}
            >
                <Text>Sair da conta</Text>
            </TouchableOpacity>
        </View>
    </View>;
}
