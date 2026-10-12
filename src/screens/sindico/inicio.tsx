import { Ionicons } from "@expo/vector-icons";
import { 
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ButtonAviso } from "@/components/ButtonAviso";
import { AvisosCard } from "@/components/CardAvisos";
import { getDashboardData, DashboardData } from "@/services/dashboardsindico";
import { useState } from "react";
import { useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import { listarAviso, Aviso } from "@/services/avisoService";
import ModalAvisoComponent from "@/components/ModalNovoAviso";
import { deletarAviso } from "@/services/avisoService";



const chamadosRecentes = [
    {id: 1, titulo: 'Elevador Bloco A com ruido', prioridade: 'Alta'},
    {id: 2, titulo: 'Lâmpada queimada na garagem', prioridade: 'Média'},
    {id: 3, titulo: 'Vazamento de água', prioridade: 'Alta'},

]

function corPrioridade( prioridade: string){
    if(prioridade === 'Alta') return {texto: '#B44D4D', fundo: '#F5E7S7'};
    return {texto: '#A97A2A', fundo: '#F5EEDE'}
}
const hoje = new Date()
const dataFormatada = hoje.toLocaleDateString('pt-br',{
    weekday: 'long',
    day: "numeric",
    month: 'long'
})
let datalimpa = dataFormatada.replace('-feira', '')
datalimpa = datalimpa.replace(datalimpa.charAt(0), datalimpa.charAt(0).toUpperCase())


export function SindicoDashboard(){
    
    const insets = useSafeAreaInsets();
    const {usuario} = useAuth()
    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const [modalAvisoVisivel, setModalAvisoVisivel] = useState<boolean>(false);
    const [dados, setDados] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    async function carregarAvisos() {
        if (!usuario?.condominioId) return;
        try {
            const lista = await listarAviso(usuario.condominioId);
            setAvisos(lista);
        } catch (e) {
            console.error('Erro ao buscar avisos no backend:', e);
        }
    }
    function handleSelecionarAviso(aviso: Aviso){
    Alert.alert(
        aviso.titulo,
        `${aviso.conteudo}\n\nPublicado em: ${aviso.criado_em || 'Data indisponível'}`,
        [
            {text: 'Fechar', style: 'cancel'},
            {
                text: 'Deletar',
                style: 'destructive',
                onPress: ()=> confirmarExclusao(aviso.id)
            }
        ]
    )
}
    async function confirmarExclusao(id: string){
        try{
            await deletarAviso(id)
            Alert.alert('Sucesso', 'Aviso apagado com sucesso.')
            carregarAvisos()
        }catch(error:any){
            Alert.alert('Erro', error.message)
        }
    }
    useEffect(()=>{
        async function carregarDashboard(){
            if (!usuario?.condominioId || !usuario?.usuarioId){
                console.log("Condomínio ID ainda não está pronto...");
                return;
            }
            try{
                setLoading(true);
                const [resDashboard] = await Promise.all([
                    getDashboardData(usuario.condominioId, usuario.usuarioId),
                    carregarAvisos()
                ]);
                setDados(resDashboard);
            }catch(e){
                console.error('Erro ao buscar métricas do dashboard', e)
            }finally{
                setLoading(false)
            }
        }
        carregarDashboard()
    }, [usuario?.condominioId, usuario?.usuarioId]);

    if(loading){
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#1769A9" />
            </View>
        )
    }
    return(
        
        <ScrollView style={styles.container} contentContainerStyle={[styles.conteudo,{paddingTop:insets.top + 16}]}>
            
            <View style={styles.header}>
                <View style={styles.headerInfo}>
                    <Text style={styles.titulo} numberOfLines={1}>
                        Olá, {dados?.sindico_nome ?? 'Síndico'}  
                    </Text>            
                    <Text style={styles.subtitulo} numberOfLines={1} ellipsizeMode="tail">
                        {dados?.condominio.nome ?? 'Condominio'}
                    </Text>
                    <Text style={styles.dateText}>{datalimpa}</Text>                    
                </View>
                <ButtonAviso onPress={()=> setModalAvisoVisivel(true)}/>
            </View>
            <TouchableOpacity style={[styles.kpiCard,{ marginBottom: 12 } ]}>
                <Text style={styles.kpiLabel}>
                    Inadimplência
                </Text>
                <Text style={[styles.kpiValor, {color: '#B44D4D'}]}>
                    {dados?.inadimplencia?.taxa_percentual ?? 0}%
                </Text>
                <Text style={styles.verDetalhes}>
                    Ver detalhes
                    <Ionicons name="chevron-forward-outline"/>
                </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>Unidades Ocupadas</Text>
                    <Text style={styles.kpiValor}>
                        {dados?.unidades_ocupadas ?? 0}/{dados?.total_unidades ?? 0}
                    </Text>
                    <Text style={styles.verDetalhes}>
                        Ver detalhes <Ionicons name="chevron-forward-outline"/>
                    </Text>
                </TouchableOpacity>
            <View style={styles.kpiLinha}>

                <TouchableOpacity style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>
                        Chamados abertos
                    </Text>
                    <Text style={styles.kpiValor}>
                        5
                    </Text>
                    <Text style={styles.verDetalhes}>
                        Ver detalhes 
                        <Ionicons name="chevron-forward-outline"/>
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>
                        Reservas na semana 
                    </Text>
                    <Text style={styles.kpiValor}>
                        5
                    </Text>
                    <Text style={styles.verDetalhes}>
                        Ver detalhes 
                        <Ionicons name="chevron-forward-outline"/>
                    </Text>
                </TouchableOpacity>
                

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
                    <Ionicons name="chevron-forward-outline"/> 
                </View>
            </TouchableOpacity>
            
            <View style={styles.card}>
                <View style={styles.headerChamadosCard}>
                    <Text style={styles.cardTitulo}>
                        Chamados recentes
                    </Text>
                    <TouchableOpacity>
                        <Text style={styles.subtitulo}>
                            Ver mais
                        </Text>
                    </TouchableOpacity>
                </View>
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
            <AvisosCard avisos={avisos} onSelecionarAviso={handleSelecionarAviso}/>
            
            {usuario?.condominioId && (
                <ModalAvisoComponent
                    visivel={modalAvisoVisivel}
                    condominioId={usuario.condominioId as string}
                    onFechar={() => setModalAvisoVisivel(false)}
                    onSucesso={()=>carregarAvisos()} // Atualiza a lista na hora que criar um aviso!
                />
            )}
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    dateText:{
        fontFamily: 'Inter_600SemiBold',
        fontSize: 13,
        color: '#8D8B84'
    }
    ,
    headerChamadosCard:{
        flex: 1,
        justifyContent: 'space-between',
        flexDirection: 'row'
    }
    ,
    headerTop: {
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        gap: 12,
    },
    headerInfo: {
        flex: 1,
        minWidth: 0,
    },
    titulo: {
        fontFamily: 'Inter_700Bold',
        fontSize: 22,
        fontWeight: '800',
        color: '#2B2B29',
    },
    subtitulo: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 16,
        fontWeight: '700',
        color: '#8D8B84',
    },
    
    
    kpiLinha: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 14,
        marginBottom: 14,
    },
    kpiCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#cadcec',
        borderRadius: 18,
        padding: 10,
        elevation: 2,
    },
    kpiLabel: {
        fontFamily: 'Inter_700Bold',
        fontSize: 12.5,
        color: '#8D8B84',
        marginBottom: 4,
    },
    kpiValor: {
        fontFamily: 'Inter_700Bold',
        fontSize: 28,
        color: '#2B2B29',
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
    cardTitulo: {
        fontFamily: 'Inter_700Bold',
        fontSize: 14,
        fontWeight: '700',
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
        fontFamily: 'Inter_600SemiBold',
        fontSize: 12.5,
        color: '#2B2B29',
        flex: 1,
        marginRight: 8,
    },
    itemMuted: {
        fontFamily: 'Inter_700Bold',
        fontSize: 11.5,
        color: '#8D8B84',
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    badgeTexto: {
        fontFamily: 'Inter_700Bold',
        fontSize: 11,
        fontWeight: '600',
    },
    
    cardIA: {
        backgroundColor: '#1769A9',
        borderWidth: 1,
        borderColor: '#D3DCE1',
        borderRadius: 18,
        padding: 14,
        marginBottom: 14,
    },
    iaHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        
    },
    iaTitulo: {
        fontFamily: 'Inter_700Bold',
        fontSize: 18,
        fontWeight: '600',
        color: '#ffffff',
    },
    iaTexto: {
        fontFamily: 'Inter_700Bold',
        fontSize: 12.5,
        color: '#b4ccf1',
        lineHeight: 18,
        marginBottom: 8,
    },
    iaRodape: {
        fontFamily: 'Inter_700Bold',
        fontSize: 11,
        color: '#6E7E9A',
    },
});