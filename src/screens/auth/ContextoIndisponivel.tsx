import { Redirect, useRouter } from "expo-router";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useAuth } from "@/screens/auth/AuthContext";
import { destinoContexto } from "@/utils/contextoAtivo";
import { PaletaTema } from "@/constants/theme";
import { useEstilos } from "@/contexts/ThemeContext";

export default function ContextoIndisponivel() {
    const { usuario, logout } = useAuth();
    const router = useRouter();
    const styles = useEstilos(criarEstilos);

    if (!usuario || destinoContexto(usuario) !== "/auth/contexto-indisponivel") return <Redirect href={destinoContexto(usuario)} />;

    return <View style={styles.container}>
        <View style={styles.conteudo}>
            <Text style={styles.titulo}>Acesso identificado</Text>

            <Text style={styles.texto}>A área deste perfil ainda não está disponível. Você pode escolher outro vínculo ou sair da conta.</Text>

            <TouchableOpacity
                onPress={() => router.push("/auth/menu")}
                style={styles.botao}
            >
                <Text style={styles.texto}>Menu</Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => void logout()}
                style={styles.botao}
            >
                <Text style={styles.texto}>Sair da conta</Text>
            </TouchableOpacity>
        </View>
    </View>;
}

const criarEstilos = (cores: PaletaTema) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: cores.fundo
    },
    conteudo: {
        padding: 24,
        gap: 20
    },
    titulo: {
        fontSize: 20,
        color: cores.texto
    },
    texto: {
        color: cores.texto
    },
    botao: {
        padding: 14
    }
});
