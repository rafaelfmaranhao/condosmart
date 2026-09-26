import { 
    View,
    Text,
    TouchableOpacity
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { StyleSheet } from "react-native"
const avisosPublicados = [
    {id: 1, titulo : 'Manutenção da caixa d1água dia 10', leram:  '28/50'},
    {id: 2, titulo : 'Manutenção da caixa d1água dia 10', leram:  '28/50'},
]


export function AvisosCard(){
    return(
        <View style={styles.card}>
                <View style={styles.headerCard}>
                    <Text style={styles.cardTitulo}>
                        Avisos Publicados
                    </Text>
                    <TouchableOpacity>
                        <Text style={styles.subtitulo}>
                            ver mais
                        </Text>
                    </TouchableOpacity>
                </View>
                
                {avisosPublicados.map((aviso)=>{
                    return(
                        <TouchableOpacity key={aviso.id} style={styles.linhaComBorda}>
                            <View style={styles.textBox}>
                                <Ionicons name="chatbox-outline" size={20} style={styles.icono}/>
                                <Text>
    
                                    {aviso.titulo}
                                </Text>
                                
                            </View>
                            <Ionicons name="chevron-forward" />

                        </TouchableOpacity>
                    )
                })}
            </View>
    )
}
const styles = StyleSheet.create({
    textBox:{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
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
    },
    subtitulo: {
        fontFamily: 'Inter',
        fontSize: 12.5,
        color: '#8D8B84',
        marginTop: 2,
    },
})