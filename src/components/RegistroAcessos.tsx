import { 
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,

} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AcessoItem } from "@/services/portariaOperacaoService";
interface RegistroAcessComponentProps{
    acessos: AcessoItem[];
    carregando?: boolean
}
export function RegistroAcessComponent({acessos, carregando}: RegistroAcessComponentProps){
    return(
        <View style={styles.card}>
            <View style={styles.headerCard}>
                <Text style={styles.cardTitulo}>
                    Registro de Acessos
                </Text>
                <TouchableOpacity>
                    <Text style={styles.subtitulo}>
                        Ver mais
                    </Text>
                </TouchableOpacity>
            </View>
            {carregando ? (
                <ActivityIndicator color="#1769A9" style={{ marginVertical: 16 }} />
            ) : acessos.length === 0 ? (
                <Text style={styles.textoVazio}>Nenhum acesso registrado hoje.</Text>
            ) : (
                acessos.map((visitante) => (
                <TouchableOpacity key={visitante.id} style={styles.linhaComBorda} activeOpacity={0.7}>
                    <View style={styles.textBox}>
                    <Ionicons name="person" size={18} style={styles.icono} />
                    <View>
                        <Text style={styles.nomeVisitante}>{visitante.nome_visitante}</Text>
                        <Text style={styles.subtitulo}>
                        Apto {visitante.unidade_numero} • {visitante.tipo}
                        </Text>
                    </View>
                    </View>
                    <Text style={styles.horaTexto}>{visitante.data_entrada}</Text>
                </TouchableOpacity>
                ))
            )}
            
        </View>
    )
}
const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#cadcec',
        borderRadius: 18,
        padding: 14,
        marginBottom: 14,
        elevation: 2,
    },
    headerCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    cardTitulo: {
        fontFamily: 'Inter_700Bold',
        fontSize: 14,
        fontWeight: '700',
        color: '#2B2B29',
    },
    subtituloAction: {
        fontFamily: 'Inter',
        fontSize: 12.5,
        color: '#1769A9',
        fontWeight: '600',
    },
    linhaComBorda: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: '#EFEEEA',
    },
    textBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    icono: {
        borderColor: '#d1e6f7',
        borderWidth: 1,
        borderRadius: 11,
        backgroundColor: '#d1e6f7',
        color: '#1769A9',
        padding: 8,
    },
    nomeVisitante: {
        fontSize: 13.5,
        fontWeight: '600',
        color: '#2B2B29',
    },
    subtitulo: {
        fontSize: 12,
        color: '#8D8B84',
        marginTop: 2,
    },
    horaTexto: {
        fontSize: 12.5,
        color: '#2B2B29',
        fontWeight: '500',
    },
    textoVazio: {
        fontSize: 13,
        color: '#8D8B84',
        textAlign: 'center',
        marginVertical: 14,
    },
});