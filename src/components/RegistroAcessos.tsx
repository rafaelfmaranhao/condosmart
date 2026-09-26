import { 
    View,
    Text,
    TouchableOpacity,
    StyleSheet,

} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const exmpVisitante = [
    {id: 1,nome: 'João' , apto: 201, tipo: 'Entregador', hora: '03:00',},
    {id: 2,nome: 'Alice' , apto: 202, tipo: 'Visitante', hora: '03:00'},
    {id: 3,nome: 'Pedro' , apto: 204, tipo: 'Visitante', hora: '03:00'},
    {id: 4,nome: 'Rafael' , apto: 205, tipo: 'Entregador', hora: '03:00'},
]
export function RegistroAcessComponent(){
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
            {exmpVisitante.map((visitante)=>{
                return(
                    <TouchableOpacity key={visitante.id} style={styles.linhaComBorda}>        
                        <View style={styles.textBox}>
                            <Ionicons name='person' size={20} style={styles.icono}/>
                            <View>
                                <Text>
                                    {visitante.nome}
                                </Text>
                                <Text style={styles.subtitulo}>
                                    {visitante.apto}-{visitante.tipo}
                                </Text>
                            </View>
                        </View>
                        <Text>
                            {visitante.hora}
                        </Text>
                        
                    </TouchableOpacity>
                )
            })}
        </View>
    )
}
const styles = StyleSheet.create({
    textBox:{
        flexDirection: 'row',
        justifyContent: 'space-around',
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