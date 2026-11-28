import { useRouter } from "expo-router";
import MenuPerfil from "@/screens/morador/menu";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTema } from "@/contexts/ThemeContext";
import { useEstilosProprietario } from "@/components/proprietario/ElementosProprietario";

export default function MenuProprietario() {
    const router = useRouter();
    const p = useEstilosProprietario();
    const { cores, ehEscuro } = useTema();

    return (
        <MenuPerfil>
            <View style={{ gap: 12, marginTop: 20 }}>
                <Text style={p.secaoTitulo}>Minha área</Text>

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
                        style={[p.card, p.linha]}
                        onPress={() => router.push(item.rota)}
                    >
                        <View style={p.icone}>
                            <Ionicons name={item.icone} size={22} color={cores.primaria} />
                        </View>

                        <View style={p.flex}>
                            <Text style={p.nome}>{item.titulo}</Text>

                            <Text style={p.descricao}>{item.descricao}</Text>
                        </View>

                        <Ionicons
                            name="chevron-forward"
                            size={18}
                            color={ehEscuro ? cores.textoSuave : "#94AEC5"}
                        />
                    </TouchableOpacity>
                ))}
            </View>
        </MenuPerfil>
    );
}
