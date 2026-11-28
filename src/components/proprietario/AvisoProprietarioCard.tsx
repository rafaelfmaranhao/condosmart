import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Aviso } from "@/services/avisoService";
import { useTema } from "@/contexts/ThemeContext";
import { useEstilosProprietario } from "./ElementosProprietario";

export function AvisoProprietarioCard({ aviso, onPress }: { aviso: Aviso; onPress: () => void }) {
    const p = useEstilosProprietario();
    const { cores, ehEscuro } = useTema();

    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Ler aviso: ${aviso.titulo}`}
            activeOpacity={0.75}
            style={p.card}
            onPress={onPress}
        >
            <View style={p.linha}>
                <View style={p.icone}>
                    <Ionicons name="megaphone-outline" size={21} color={cores.primaria} />
                </View>

                <View style={p.flex}>
                    <Text style={p.nome}>{aviso.titulo}</Text>

                    <Text style={p.descricao}>
                        {aviso.criado_em
                            ? new Date(aviso.criado_em).toLocaleDateString("pt-BR")
                            : "Data não informada"}
                    </Text>
                </View>

                <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={ehEscuro ? cores.textoSuave : "#94AEC5"}
                />
            </View>

            <Text numberOfLines={2} style={p.descricao}>
                {aviso.conteudo}
            </Text>

            {aviso.prioridade && aviso.prioridade !== "normal" && (
                <Text style={[p.link, { color: cores.aviso }]}>
                    Prioridade: {aviso.prioridade}
                </Text>
            )}
        </TouchableOpacity>
    );
}
