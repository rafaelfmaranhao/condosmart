import { 
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from "react-native"
import { Ionicons } from "@expo/vector-icons"

const documents = [
    {id: 1, nome: 'Regras da área gourmet'},
    {id: 2, nome: 'Convenção do Condominio'},
    {id: 3, nome: 'Araiá do Condominio'},
]
export function DocumentCard(){
    return(

        <View style={styles.card}>
            <View style={styles.headerCard}>
                <Text style={styles.cardTitulo}>
                    Documentos
                </Text>
                <TouchableOpacity style={styles.inserir} >
                    <Ionicons name="add" style={styles.subtitulo}/>
                    <Text style={styles.subtitulo}>
                        Inserir
                    </Text>
                </TouchableOpacity>
                
            </View>
            {documents.map((doc)=>{
                return(
                    <View key={doc.id} style={styles.linhaComBorda} >
                        <Ionicons name="document-outline" size={20} style={styles.icono} />
                        <Text>
                            {doc.nome}
                        </Text>
                        <TouchableOpacity>
                            <Ionicons name="download-outline" size={20} color='#1769A'/>
                        </TouchableOpacity>
                        
                    </View>
                )
            })}
        </View>
    )
}
const styles = StyleSheet.create({
    inserir:{
        flexDirection: 'row',
        justifyContent: 'center'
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