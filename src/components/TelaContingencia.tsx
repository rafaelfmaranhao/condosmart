import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface TelaContingenciaProps {
    titulo: string;
    descricao: string;
    mensagemErro?: string;
    testando?: boolean;
    onTentarNovamente: () => void;
    onSair?: () => void;
}

export default function TelaContingencia({
    titulo,
    descricao,
    mensagemErro,
    testando = false,
    onTentarNovamente,
    onSair
}: TelaContingenciaProps) {
    const insets = useSafeAreaInsets();

    return (
        <View
            style={[styles.container, {
                paddingTop: insets.top + 24,
                paddingBottom: insets.bottom + 24
            }]}
        >
            <View style={styles.conteudo}>
                <View style={styles.circuloIcone}>
                    <Ionicons
                        name="cloud-offline-outline"
                        size={56}
                        color="#B44D4D"
                    />
                </View>

                <Text style={styles.titulo}>{titulo}</Text>

                <Text accessibilityRole="alert" style={styles.subtitulo}>
                    {descricao}
                </Text>

                <View style={styles.cardAviso}>
                    <Ionicons
                        name="information-circle-outline"
                        size={20}
                        color="#8D8B84"
                    />

                    <Text style={styles.textoAviso}>
                        Tente novamente ou entre em contato com o suporte técnico.
                    </Text>
                </View>

                {mensagemErro ? (
                    <Text style={styles.textoErroFeedback}>{mensagemErro}</Text>
                ) : null}
            </View>

            <View style={styles.rodape}>
                <TouchableOpacity
                    style={[styles.botaoRecarregar, testando && styles.botaoDesabilitado]}
                    accessibilityRole="button"
                    accessibilityLabel="Tentar novamente"
                    onPress={onTentarNovamente}
                    disabled={testando}
                    activeOpacity={0.8}
                >
                    {testando ? (
                        <ActivityIndicator
                            size="small"
                            color="#FFFFFF"
                        />
                    ) : (
                        <>
                            <Ionicons
                                name="reload"
                                size={18}
                                color="#FFFFFF"
                            />
                            <Text style={styles.botaoTexto}>Tentar novamente</Text>
                        </>
                    )}
                </TouchableOpacity>

                {onSair && (
                    <TouchableOpacity
                        accessibilityRole="button"
                        style={styles.botaoSair}
                        onPress={onSair}
                    >
                        <Text style={styles.textoSair}>Sair da conta</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F9FC",
        justifyContent: "space-between",
        paddingHorizontal: 24,
    },

    conteudo: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    circuloIcone: {
        width: 110,
        height: 110,
        borderRadius: 55,
        backgroundColor: "#FCE8E8",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 24,
        borderWidth: 1,
        borderColor: "#FAD2D2",
    },

    titulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 22,
        fontWeight: "800",
        color: "#2B2B29",
        textAlign: "center",
        marginBottom: 8,
    },

    subtitulo: {
        fontFamily: "Inter_400Regular",
        fontSize: 14,
        color: "#8D8B84",
        textAlign: "center",
        lineHeight: 20,
        marginBottom: 24,
        paddingHorizontal: 12,
    },

    cardAviso: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CADCEC",
        borderRadius: 14,
        padding: 14,
        maxWidth: 340,
    },

    textoAviso: {
        flex: 1,
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        color: "#6E7E9A",
        lineHeight: 18,
    },

    textoErroFeedback: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12.5,
        color: "#B44D4D",
        textAlign: "center",
        marginTop: 16,
        paddingHorizontal: 16,
    },

    rodape: {
        width: "100%",
        maxWidth: 480,
        alignSelf: "center",
    },

    botaoRecarregar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#227dc3",
        borderRadius: 12,
        paddingVertical: 14,
        gap: 8,
        elevation: 2,
    },

    botaoSair: {
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 8,
    },

    textoSair: {
        fontFamily: "Inter_600SemiBold",
        color: "#19659E",
        fontSize: 14,
    },

    botaoDesabilitado: {
        opacity: 0.7,
    },

    botaoTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 14,
        fontWeight: "700",
        color: "#FFFFFF",
    },
});
