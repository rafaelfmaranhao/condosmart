import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import MenuPerfil from "@/screens/morador/menu";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export default function MenuProprietario() {
    const router = useRouter();
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);

    return (
        <MenuPerfil>
            <View style={styles.secao}>
                <View style={styles.secaoHeader}>
                    <Text style={styles.secaoTitulo}>Minha área</Text>
                    <Text style={styles.secaoSubtitulo}>
                        Acesso rápido às suas unidades e finanças
                    </Text>
                </View>

                {(
                    [
                        {
                            rota: "/proprietario/unidades",
                            titulo: "Minhas unidades",
                            descricao: "Consulte e selecione um imóvel",
                            icone: "key-outline",
                        },
                        {
                            rota: "/proprietario/financeiro",
                            titulo: "Financeiro",
                            descricao: "Cobranças e histórico de pagamentos",
                            icone: "receipt-outline",
                        },
                        {
                            rota: "/proprietario/comunicacao",
                            titulo: "Comunicação",
                            descricao: "Avisos e enquetes do condomínio",
                            icone: "megaphone-outline",
                        },
                    ] as const
                ).map((item) => (
                    <TouchableOpacity
                        key={item.rota}
                        accessibilityRole="button"
                        activeOpacity={0.8}
                        style={styles.cardAtalho}
                        onPress={() => router.push(item.rota)}
                    >
                        <View style={styles.cardAtalhoEsquerda}>
                            <View style={styles.cardAtalhoIcone}>
                                <Ionicons name={item.icone} size={22} color={cores.primaria} />
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.cardAtalhoTitulo}>{item.titulo}</Text>
                                <Text style={styles.cardAtalhoDesc}>{item.descricao}</Text>
                            </View>
                        </View>

                        <Ionicons name="chevron-forward" size={18} color={cores.primaria} />
                    </TouchableOpacity>
                ))}
            </View>
        </MenuPerfil>
    );
}

const criarEstilos = (cores: PaletaTema) =>
    StyleSheet.create({
        secao: {
            marginTop: 24,
            gap: 10,
        },
        secaoHeader: {
            marginBottom: 2,
        },
        secaoTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 16,
            color: cores.texto,
        },
        secaoSubtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },
        cardAtalho: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 16,
            padding: 14,
            gap: 10,
            elevation: 1,
        },
        cardAtalhoEsquerda: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
        },
        cardAtalhoIcone: {
            width: 42,
            height: 42,
            borderRadius: 12,
            backgroundColor: cores.primariaFundo,
            alignItems: "center",
            justifyContent: "center",
        },
        cardAtalhoTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 14,
            color: cores.texto,
        },
        cardAtalhoDesc: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },
    });
