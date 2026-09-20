import { 
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { ButtonAviso } from "@/components/ButtonAviso"
import { ButtonEnquete } from "@/components/ButtonEnquete"
import { Ionicons } from "@expo/vector-icons"
import { AvisosCard } from "@/components/CardAvisos"
import { DocumentCard } from "@/components/DocumentCard"
const avisosPublicados = [
    {id: 1, titulo : 'Manutenção da caixa d1água dia 10', leram:  '28/50'},
    {id: 2, titulo : 'Manutenção da caixa d1água dia 10', leram:  '28/50'},
]


export default function ComunicacaoScreen(){
    const insets = useSafeAreaInsets()
    return(
        <ScrollView style={styles.container} contentContainerStyle={[styles.conteudo,{paddingTop: insets.top + 12}]}>
            <View>
                <Text style={styles.titulo}>
                    Comunicação
                </Text>
                <Text style={styles.subtitulo}>
                    Avisos, enquetes e documentos
                </Text>
            </View>
            <View style={styles.containerButton}>
                <ButtonAviso/>
                <ButtonEnquete />
            </View>
            <AvisosCard />
            <DocumentCard />
        </ScrollView>
    )
}
const styles = StyleSheet.create({
    containerButton: {
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 5,
        padding: 10,
        
    },
    container: {
        flex: 1,
        backgroundColor: '#F7F9FC',
        
    },
    conteudo: {
        padding: 16,
        paddingBottom: 40,
    },
    titulo: {
        fontFamily: 'Inter_700Bold',
        fontSize: 24,
        fontWeight: '800',
        color: '#2B2B29',
    },
    subtitulo: {
        fontFamily: 'Inter',
        fontSize: 12.5,
        color: '#8D8B84',
        marginTop: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: '#EFEEEA',
    },
    cardTitulo: {
        fontFamily: 'Inter_700Bold',
        fontSize: 14,
        fontWeight: '700',
        color: '#2B2B29',
        marginBottom: 8,
    },
    icono:{
        borderColor: '#d1e6f7',
        borderWidth: 1,
        borderRadius: 11,
        backgroundColor: '#d1e6f7',
        color: '#1769A9',
        padding: 10
    },
    headerCard:{
        flexDirection: 'row',
        justifyContent: 'space-between'
    }
})