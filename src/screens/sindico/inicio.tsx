import { Ionicons } from "@expo/vector-icons";
import { 
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    StyleSheet
} from "react-native";
//dados de exemplos para testes
import { useSafeAreaInsets } from "react-native-safe-area-context";
const chamadosRecentes = [
    {id: 1, titulo: 'Elevador Bloco A com ruido', prioridade: 'Alta'},
    {id: 2, titulo: 'Lâmpada queimada na garagem', prioridade: 'Média'},
    {id: 3, titulo: 'Vazamento de água', prioridade: 'Alta'},

]
const avisosPublicados = [
    {id: 1, titulo : 'Manutenção da caixa d1água dia 10', leram:  '28/50'},
    {id: 2, titulo : 'Manutenção da caixa d1água dia 10', leram:  '28/50'},
]
function corPrioridade( prioridade: string){
    if(prioridade === 'Alta') return {texto: '#B44D4D', fundo: '#F5E7S7'};
    return {texto: '#A97A2A', fundo: '#F5EEDE'}
}
export function SindicoDashboard(){
    const insets = useSafeAreaInsets()
    return(
        <ScrollView style={styles.container} contentContainerStyle={[styles.conteudo,{paddingTop:insets.top + 12}]}>
            <View >
                <Text style={styles.logotitulo}>
                        CondoSmart
                </Text>
            </View>    
            <View style={styles.header}>
                <View>
                    <Text style={styles.titulo}>
                        Olá, Rapahel
                    </Text>
                    <Text style={styles.subtitulo}>
                        Residencial Jardim das Flores
                    </Text>
                </View>
                <TouchableOpacity style={styles.botaoNovoAviso}>
                    <Ionicons name="add" size={16} color="#FFFFFF"/>
                    <Text style={styles.botaoNovoAvisoTexto}>
                        Novo aviso
                    </Text>
                </TouchableOpacity>

            </View>
            <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>
                    Inadimplência
                </Text>
                <Text style={[styles.kpiValor, {color: '#B44D4D'}]}>
                    12%
                </Text>
                <Text style={styles.verDetalhes}>
                    Ver detalhes
                </Text>
            </View>
            <View style={styles.kpiLinha}>

                <View style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>
                        Chamados abertos
                    </Text>
                    <Text style={styles.kpiValor}>
                        5
                    </Text>
                </View>
                <View style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>
                        Reservas na semana
                    </Text>
                    <Text style={styles.kpiValor}>
                        5
                    </Text>
                </View>
                

            </View>
            <TouchableOpacity style={styles.cardIA}>

                <View style={styles.iaHeader}>
                    <Ionicons name="chatbubble-ellipses-outline" size={25} color="#ffffff" style={styles.icono}/>
                    <View style={styles.columnIA}>
                        <Text style={styles.iaTitulo}>
                            Assistende de IA
                        </Text>
                        <Text style={styles.iaTexto}> 
                            Resumo do Mês
                        </Text>
                    </View>
                    
                </View>
            
            </TouchableOpacity>
            
            <View style={styles.card}>

                <Text style={styles.cardTitulo}>
                    Chamados recentes
                </Text>
                {chamadosRecentes.map((chamado) => {
                    const cor = corPrioridade(chamado.prioridade);
                    return(
                        <View key={chamado.id} style={styles.linhaComBorda}>
                            <Text style={styles.itemTexto}>
                                {chamado.titulo}
                            </Text>
                            <View  style={[styles.badge, {backgroundColor: cor.fundo}]}>
                                <Text>
                                    {chamado.prioridade}
                                </Text>
                            </View>
                        </View>
                    )
                })}

            </View>
            
            <View style={styles.card}>

                <Text style={styles.cardTitulo}>
                    Avisos publicados
                    {avisosPublicados.map((avisos)=>(
                        <View key={avisos.id} style={styles.linhaComBorda}>
                            <Text style={styles.itemTexto}>
                                {avisos.titulo}
                            </Text>
                            <Text style={styles.itemMuted}>
                                {avisos.leram}
                            </Text>
                        </View>
                    ))}
                </Text>

            </View>
        </ScrollView>
    )
}
const styles = StyleSheet.create({
    verDetalhes:{
        fontSize: 12
    },
    logotitulo:{
        fontWeight: '700',
        fontSize: 20,
        fontFamily: 'Inter_700Bold'
    },
    columnIA:{
        flexDirection: 'column',
        gap: 2
    },
    icono:{
        borderColor: '#67a2d0',
        borderWidth: 1,
        borderRadius: 11,
        backgroundColor: '#67a2d0',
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    titulo: {
        fontSize: 18,
        fontWeight: '600',
        color: '#2B2B29',
    },
    subtitulo: {
        fontSize: 12.5,
        color: '#8D8B84',
        marginTop: 2,
    },
    botaoNovoAviso: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#3A5A8C',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    botaoNovoAvisoTexto: {
        color: '#FFFFFF',
        fontSize: 12.5,
        fontWeight: '600',
    },
    
    kpiLinha: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 14,

    },
    kpiCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#c7cfd7',
        borderRadius: 18,
        padding: 10,
        elevation: 2,
    },
    kpiLabel: {
        fontSize: 15.5,
        color: '#8D8B84',
        marginBottom: 4,
    },
    kpiValor: {
        fontSize: 22,
        fontWeight: '600',
        color: '#2B2B29',
    },
    
    card: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D3DCE1',
        borderRadius: 18,
        padding: 14,
        marginBottom: 14,
        elevation: 2,
    },
    cardTitulo: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2B2B29',
        marginBottom: 8,
    },
    linhaComBorda: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: '#EFEEEA',
    },
    itemTexto: {
        fontSize: 12.5,
        color: '#2B2B29',
        flex: 1,
        marginRight: 8,
    },
    itemMuted: {
        fontSize: 11.5,
        color: '#8D8B84',
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    badgeTexto: {
        fontSize: 11,
        fontWeight: '600',
    },
    
    cardIA: {
        backgroundColor: '#1769A9',
        borderWidth: 1,
        borderColor: '#D3DCE1',
        borderRadius: 12,
        padding: 14,
        marginBottom: 14,
    },
    iaHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    iaTitulo: {
        fontSize: 18,
        fontWeight: '600',
        color: '#ffffff',
    },
    iaTexto: {
        fontSize: 12.5,
        color: '#b4ccf1',
        lineHeight: 18,
        marginBottom: 8,
    },
    iaRodape: {
        fontSize: 11,
        color: '#6E7E9A',
    },
});