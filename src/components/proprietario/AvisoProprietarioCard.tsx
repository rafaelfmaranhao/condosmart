import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Aviso } from "@/services/avisoService";
import { p } from "./ElementosProprietario";

export function AvisoProprietarioCard({ aviso, onPress }: { aviso: Aviso; onPress: () => void }) {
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
                    <Ionicons name="megaphone-outline" size={21} color="#227dc3" />
                </View>

                <View style={p.flex}>
                    <Text style={p.nome}>{aviso.titulo}</Text>

                    <Text style={p.descricao}>
                        {aviso.criado_em
                            ? new Date(aviso.criado_em).toLocaleDateString("pt-BR")
                            : "Data não informada"}
                    </Text>
                </View>

                <Ionicons name="chevron-forward" size={18} color="#94AEC5" />
            </View>

            <Text numberOfLines={2} style={p.descricao}>
                {aviso.conteudo}
            </Text>

            {aviso.prioridade && aviso.prioridade !== "normal" && (
                <Text style={[p.link, { color: "#A97A2A" }]}>Prioridade: {aviso.prioridade}</Text>
            )}
        </TouchableOpacity>
    );
}
