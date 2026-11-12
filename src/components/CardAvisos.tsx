import {
    View,
    Text,
    TouchableOpacity
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { StyleSheet } from "react-native"
import { Aviso } from "@/services/avisoService"

interface AvisosCardPropos {
    avisos?: Aviso[];
    onVerMais?: () => void;
    onSelecionarAviso?: (aviso: Aviso) => void;
}

function formatarData(dataString?: string) {
    if (!dataString) return '';

    try {
        const data = new Date(dataString);

        return data.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return dataString;
    }
}

export function AvisosCard({ avisos = [], onVerMais, onSelecionarAviso }: AvisosCardPropos) {
    return (
        <View style={styles.card}>
            <View style={styles.headerCard}>
                <Text style={styles.cardTitulo}>
                    Avisos Publicados
                </Text>

                <TouchableOpacity onPress={onVerMais}>
                    <Text style={styles.subtitulo}>

                    </Text>
                </TouchableOpacity>
            </View>

            {(!avisos || avisos.length === 0) ? (
                <Text style={styles.subtitulo}>Nenhum aviso publicado até o momento.</Text>
            ) : (
                avisos.map((aviso) => (
                    <TouchableOpacity
                        key={aviso.id}
                        style={styles.linhaComBorda}
                        onPress={() => onSelecionarAviso?.(aviso)}
                    >
                        <View style={styles.textBox}>
                            <Ionicons
                                name="chatbox-outline"
                                size={21}
                                style={styles.icono}
                            />

                            <View>
                                <Text
                                    style={styles.cardTitulo}
                                    numberOfLines={1}
                                >
                                    {aviso.titulo}
                                </Text>

                                <Text
                                    style={styles.subtitulo}
                                    numberOfLines={3}
                                    ellipsizeMode="tail"
                                >
                                    {formatarData(aviso.criado_em)}
                                </Text>
                            </View>
                        </View>

                        <Ionicons
                            name="chevron-forward"
                            size={18}
                            color="#8D8B84"
                        />
                    </TouchableOpacity>
                ))
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    textBox: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 20
    },

    card: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#cadcec',
        borderRadius: 18,
        padding: 14,
        marginBottom: 14,
        elevation: 2,
    },

    linhaComBorda: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: '#EFEEEA',
    },

    cardTitulo: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 14,
        color: '#2B2B29',
        marginBottom: 6,
        marginTop: 2,
    },

    icono: {
        borderColor: '#d1e6f7',
        borderWidth: 1,
        borderRadius: 11,
        backgroundColor: '#d1e6f7',
        color: '#1769A9',
        padding: 10
    },

    headerCard: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },

    subtitulo: {
        fontFamily: 'Inter_400Regular',
        fontSize: 12.5,
        color: '#8D8B84',
        marginTop: 2,
    },
})
