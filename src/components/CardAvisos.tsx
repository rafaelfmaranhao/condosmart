import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { useAuth } from "@/screens/auth/AuthContext";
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
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const { usuario } = useAuth();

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
                        <Ionicons name="chevron-forward" size={14} color={cores.primaria} />
                    </TouchableOpacity>
                ) : null}
            </View>

            {!avisos || avisos.length === 0 ? (
                <Text style={styles.subtitulo}>Nenhum aviso publicado até o momento.</Text>
            ) : (
                avisos.map((aviso, indice) => {
                    const ehParticular = Boolean(aviso.destinatario_id);
                    const paraVoce =
                        ehParticular &&
                        Boolean(usuario?.usuarioId) &&
                        String(aviso.destinatario_id) === String(usuario?.usuarioId);

                    return (
                        <TouchableOpacity
                            key={aviso.id}
                            style={[styles.linhaComBorda, indice === 0 && styles.primeiraLinha]}
                            activeOpacity={0.7}
                            onPress={() => onSelecionarAviso?.(aviso)}
                        >
                            <View style={styles.textBox}>
                                <View
                                    style={[
                                        styles.iconeBox,
                                        ehParticular && styles.iconeBoxParticular,
                                    ]}
                                >
                                    <Ionicons
                                        name={ehParticular ? "lock-closed-outline" : "chatbox-outline"}
                                        size={19}
                                        color={
                                            ehParticular
                                                ? cores.roxo
                                                : ehEscuro
                                                  ? cores.primaria
                                                  : cores.primariaEscura
                                        }
                                    />
                                </View>

                                <View style={styles.infoAviso}>
                                    <View style={styles.tituloLinha}>
                                        <Text style={styles.avisoTitulo} numberOfLines={1}>
                                            {aviso.titulo}
                                        </Text>
                                        {ehParticular && (
                                            <View style={styles.badgeParticular}>
                                                <Text style={styles.badgeParticularTexto}>
                                                    Particular
                                                </Text>
                                            </View>
                                        )}
                                    </View>

                                    <Text style={styles.subtitulo} numberOfLines={1}>
                                        {ehParticular
                                            ? `${paraVoce ? "Para você" : `Para ${aviso.destinatario_nome || "usuário"}`} • ${formatarData(aviso.criado_em)}`
                                            : formatarData(aviso.criado_em)}
                                    </Text>
                                </View>
                            </View>

                            <Ionicons name="chevron-forward" size={18} color={cores.textoSuave} />
                        </TouchableOpacity>
                    );
                })
            )}
        </View>
    );
}

const criarEstilos = (cores: PaletaTema) =>
    StyleSheet.create({
        card: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 16,
            marginBottom: 14,
            elevation: 2,
            shadowColor: cores.sombra,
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
            color: cores.texto,
        },

        botaoVerMais: {
            flexDirection: "row",
            alignItems: "center",
            gap: 2,
        },

        verMaisTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.primaria,
        },

        linhaComBorda: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 10,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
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
            backgroundColor: cores.primariaFundo,
            justifyContent: "center",
            alignItems: "center",
        },

        iconeBoxParticular: {
            backgroundColor: cores.roxoFundo,
        },

        infoAviso: {
            flex: 1,
            minWidth: 0,
        },

        tituloLinha: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginBottom: 2,
        },

        avisoTitulo: {
            flexShrink: 1,
            fontFamily: "Inter_600SemiBold",
            fontSize: 13.5,
            color: cores.texto,
        },

        badgeParticular: {
            backgroundColor: cores.roxoFundo,
            borderWidth: 1,
            borderColor: cores.roxoBorda,
            paddingHorizontal: 6,
            paddingVertical: 1,
            borderRadius: 6,
        },

        badgeParticularTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 10,
            color: cores.roxo,
        },

        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
        },
    });
