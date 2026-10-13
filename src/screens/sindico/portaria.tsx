import { 
    View,
    Text,
    ScrollView,
    Touchable,
    StyleSheet
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { RegistroAcessComponent } from "@/components/RegistroAcessos";
const pendencias =[
    {id: 1, apto: 201, data: '20/03'},
    {id: 2, apto: 202, data: '10/03'},
    {id: 3, apto: 203, data: '2/03'},
]
export function PortariaSindicoScreen(){
    const insets = useSafeAreaInsets()
    return(
        <ScrollView style={styles.container} contentContainerStyle={[styles.conteudo,{paddingTop:insets.top + 12 }]}>
            <View style={styles.header}>
                <Text>
                    Portaria agora
                </Text>
                <Text style={styles.titulo}>
                    Controle de Acessos
                </Text>
                <Text style={styles.subtitulo}>
                    Acessos,encomenda e ocorrencias
                </Text>
            </View>
            <View style={styles.boxColaborador}>
                <View style={styles.iconeColaboradorContainer}>
                    <Ionicons name='home' size={20} color="#FFF" />
                </View>
                <View>
                    <Text style={styles.colaboradorLabel}>Colaborador Ativo</Text>
                    <Text style={styles.boxFontColaborador}>Carlos Souza</Text>
                </View>
                    
                
            </View>
            <RegistroAcessComponent />
            <View style={[styles.boxPendencias, styles.sombra]}>
                <View style={styles.pendenciasHeader}>
                    <View style={styles.iconePendenciasContainer}>
                        <Ionicons name="cube-outline" size={20} color="#d39f3e" />
                    </View>
                    <Text style={styles.tituloEncomendas}>Encomendas Pendentes</Text>
                </View>
                <View style={styles.pendenciasLista}>
                    {pendencias.map((p)=>{
                        return(
                            <View key={p.id} >
                                <Text style={styles.aptoEncomendas}>
                                   Apto {p.apto}
                                </Text>
                                <Text style={styles.dataEncomendas}>
                                   Aguardando retirada desde {p.data}
                                </Text>
                            </View>
                        )
                    })}
                </View>     
            </View>
        </ScrollView>
        
    )
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F9FC',
    },
    conteudo: {
        padding: 16,
        paddingBottom: 40,
    },
    
    // Sombra reutilizável (iOS e Android)
    sombra: {
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3.5,
    },

    // --- HEADER ---
    header: {
        flexDirection: 'column', 
        marginBottom: 20,
    },
    preTitulo: {
        fontSize: 13,
        color: '#1769A9',
        fontFamily: 'Inter_700Bold',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    titulo: {
        fontFamily: 'Inter_700Bold',
        fontSize: 24,
        color: '#2B2B29',
    },
    subtitulo: {
        fontSize: 13,
        color: '#8D8B84',
        marginTop: 2,
    },

    // --- CARD COLABORADOR ---
    boxColaborador: {
        alignItems: 'center',
        backgroundColor: '#1769A9',
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        flexDirection: 'row',
        gap: 14,
    },
    iconeColaboradorContainer: {
        backgroundColor: '#227dc3',
        padding: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#3a8ecc',
    },
    colaboradorLabel: {
        color: '#9cc7e7', // Azul clarinho para contraste
        fontSize: 12,
    },
    boxFontColaborador: {
        color: '#FFFF',
        fontSize: 16,
        fontFamily: 'Inter_700Bold'
    },

    // --- CARD PENDÊNCIAS ---
    boxPendencias: {
        backgroundColor: '#ffefd1',
        borderWidth: 1,
        borderColor: '#f5d38c', // Borda ligeiramente mais suave que o dourado escuro
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
    },
    pendenciasHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    iconePendenciasContainer: {
        backgroundColor: '#ffdb98',
        padding: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#d39f3e',
    },
    tituloEncomendas: {
        fontFamily: 'Inter_700Bold',
        color: '#d39f3e',
        fontSize: 16,
    },
    pendenciasLista: {
        backgroundColor: 'rgba(255, 255, 255, 0.4)', // Fundo subtil para a lista de itens
        borderRadius: 12,
        padding: 12,
    },
    itemEncomenda: {
        paddingVertical: 10,
    },
    itemDivisor: {
        borderBottomWidth: 1,
        borderBottomColor: '#f5d38c',
    },
    aptoEncomendas: {
        fontSize: 15,
        fontWeight: '600',
        color: '#2B2B29',
    },
    dataEncomendas: {
        fontSize: 13,
        color: '#8D8B84',
        marginTop: 4,
    },
});