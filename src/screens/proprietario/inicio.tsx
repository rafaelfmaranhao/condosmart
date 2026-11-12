import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/screens/auth/AuthContext";

export default function InicioProprietario() {
    const { usuario, logout } = useAuth();
    const router = useRouter();

    return <View style={{
        padding: 24,
        gap: 18
    }}>
        <Text
            style={{
                fontFamily: "Inter_700Bold",
                fontSize: 24,
                color: "#24374B"
            }}
        >Olá, {usuario?.nome.split(" ")[0]}</Text>

        <Text style={{ fontSize: 16 }}>Seu acesso de proprietário está selecionado.</Text>

        <Text>Condomínio: {usuario?.condominioNome}</Text>

        <Text>Bloco {usuario?.bloco} · Unidade {usuario?.unidadeNome}</Text>

        <Text>As consultas de unidades e cobranças serão disponibilizadas nas próximas etapas.</Text>

        <TouchableOpacity
            style={{ paddingVertical: 14 }}
            onPress={() => router.push("/proprietario/menu")}
        >
            <Text style={{ color: "#227dc3" }}>Menu</Text>
        </TouchableOpacity>

        <TouchableOpacity
            style={{ paddingVertical: 14 }}
            onPress={() => void logout()}
        >
            <Text>Sair da conta</Text>
        </TouchableOpacity>
    </View>;
}
