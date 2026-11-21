import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Aviso } from "@/services/avisoService";

interface AvisosCardPropos {
    avisos?: Aviso[];
    onVerMais?: () => void;
    textoVerMais?: string;
    onSelecionarAviso?: (aviso: Aviso) => void;
}

function formatarData(dataString?: string) {
    if (!dataString) return "";

    try {
        const data = new Date(dataString);

        return data.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch {
        return dataString;
    }
}

export function AvisosCard({
    avisos = [],
    onVerMais,
    textoVerMais = "Ver todos",
    onSelecionarAviso,
}: AvisosCardPropos) {
    return (
        <View style={styles.card}>
            <View style={styles.headerCard}>
                <Text style={styles.cardTitulo}>Avisos Publicados</Text>

                {onVerMais ? (
                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={onVerMais}
                        style={styles.botaoVerMais}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <Text style={styles.verMaisTexto}>{textoVerMais}</Text>
                        <Ionicons name="chevron-forward" size={14} color="#227dc3" />
                    </TouchableOpacity>
                ) : null}
            </View>

            {!avisos || avisos.length === 0 ? (
                <Text style={styles.subtitulo}>Nenhum aviso publicado até o momento.</Text>
            ) : (
                avisos.map((aviso, indice) => (
                    <TouchableOpacity
                        key={aviso.id}
                        style={[styles.linhaComBorda, indice === 0 && styles.primeiraLinha]}
                        activeOpacity={0.7}
                        onPress={() => onSelecionarAviso?.(aviso)}
                    >
                        <View style={styles.textBox}>
                            <View style={styles.iconeBox}>
                                <Ionicons name="chatbox-outline" size={19} color="#1769A9" />
                            </View>

                            <View style={styles.infoAviso}>
                                <Text style={styles.avisoTitulo} numberOfLines={1}>
                                    {aviso.titulo}
                                </Text>

                                <Text style={styles.subtitulo} numberOfLines={1}>
                                    {formatarData(aviso.criado_em)}
                                </Text>
                            </View>
                        </View>

                        <Ionicons name="chevron-forward" size={18} color="#8D8B84" />
                    </TouchableOpacity>
                ))
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 18,
        padding: 16,
        marginBottom: 14,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
    },

    headerCard: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },

    cardTitulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 14,
        color: "#2B2B29",
    },

    botaoVerMais: {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
    },

    verMaisTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: "#227dc3",
    },

    linhaComBorda: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: "#EFEEEA",
        gap: 10,
    },

    primeiraLinha: {
        borderTopWidth: 0,
        paddingTop: 4,
    },

    textBox: {
        flex: 1,
        minWidth: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },

    iconeBox: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#EBF3FA",
        justifyContent: "center",
        alignItems: "center",
    },

    infoAviso: {
        flex: 1,
        minWidth: 0,
    },

    avisoTitulo: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13.5,
        color: "#2B2B29",
        marginBottom: 2,
    },

    subtitulo: {
        fontFamily: "Inter_400Regular",
        fontSize: 11.5,
        color: "#8D8B84",
    },
});
