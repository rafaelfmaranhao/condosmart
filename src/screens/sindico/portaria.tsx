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
                <Ionicons name='home'size={20} style={styles.icono}/>
                    <Text style={styles.boxFontColaborador}>
                        Carlos Souza
                    </Text>
                
            </View>
            <RegistroAcessComponent />
            <View style={styles.boxPendencias}>
                <Ionicons name="cube-outline" size={20} style={styles.iconePendencias} />
                <View>
                    <Text style={styles.tituloEncomendas}>
                        Encomendas Pendentes
                    </Text>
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
    dataEncomendas: {
        
        fontSize: 12.5,
        color: '#8D8B84',
        marginTop: 2,
    },
    
    aptoEncomendas:{
        fontSize: 14,
        fontWeight: '500',
        
    },
    tituloEncomendas:{
        fontFamily: 'Inter_700Bold',
        color: '#d39f3e'
    }
    ,
    iconePendencias:{
        color: '#ffff',
        borderColor: '#d39f3e',
        borderWidth: 1,
        borderRadius: 11,
        backgroundColor: '#ffdb98',
        padding: 10
    }
    ,
    boxPendencias:{
        alignItems: 'center',
        backgroundColor: '#ffefd1',
        borderWidth: 1,
        borderColor: '#d39f3e',
        borderRadius: 18,
        elevation: 2,
        padding: 14,
        marginBottom: 14,
        flexDirection: 'row',
        gap: 14,
    },
    boxColaborador:{
        alignItems: 'center',
        backgroundColor: '#1769A9',
        borderRadius: 18,
        elevation: 2,
        padding: 14,
        marginBottom: 14,
        flexDirection: 'row',
        gap: 14,
    },
    boxFontColaborador:{
        
        color: '#FFFF',
        fontSize: 16,
        fontFamily: 'Inter_700Bold'
    }
    ,
    headerTop: {
        // lembra do useSafeAreaInsets que já usamos?
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 12,
        backgroundColor: '#a50505',
        borderBottomWidth: 1,
        borderBottomColor: '#E2E0DA',
    },
    verDetalhes:{
        fontSize: 12,
        color: '#67a2d0'
    },
    icono:{
        color: '#ffff',
        borderColor: '#227dc3',
        borderWidth: 1,
        borderRadius: 11,
        backgroundColor: '#227dc3',
        padding: 10
    },
    container: {
        flex: 1,
        backgroundColor: '#F7F9FC',
    },
    conteudo: {
        padding: 16,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'column', 
        marginBottom: 16,
    },
    titulo: {
        fontFamily: 'Inter_700Bold',
        fontSize: 24,
        fontWeight: '800',
        color: '#2B2B29',
    },
    subtitulo: {
        fontFamily: 'Inter_700Bold',
        fontSize: 12.5,
        color: '#8D8B84',
        marginTop: 2,
    },
    
   
});