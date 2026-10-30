import { 
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    TextInput,
    StyleSheet
 } from "react-native";
import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

export function ReservasScreen(){
    const [abaAtiva, setAbaAtiva] = useState<'pendentes' | 'espacos' | 'agenda'>('pendentes');
    const inserts = useSafeAreaInsets()
    return(
        <ScrollView contentContainerStyle={[{paddingTop: inserts.top + 12}]}>
            <View style={styles.container}>
            
            <View>
                <View style={styles.header}>
                    <Text style={styles.titulo}>Áreas Comuns & Reservas</Text>
                    <Text style={styles.subtitulo}>Gerencie espaços e solicitações do condomínio</Text>
                </View>

                
                <View style={styles.abaContainer}>
                    <TouchableOpacity
                    style={[styles.abaItem, abaAtiva === 'pendentes' && styles.abaItemAtiva]}
                    onPress={() => setAbaAtiva('pendentes')}
                    >
                    <Text style={[styles.abaTexto, abaAtiva === 'pendentes' && styles.abaTextoAtivo]}>
                        Pendentes
                    </Text>
                    <View style={styles.badgeContador}>
                        <Text style={styles.badgeTexto}>2</Text>
                    </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                    style={[styles.abaItem, abaAtiva === 'espacos' && styles.abaItemAtiva]}
                    onPress={() => setAbaAtiva('espacos')}
                    >
                    <Text style={[styles.abaTexto, abaAtiva === 'espacos' && styles.abaTextoAtivo]}>
                        Espaços
                    </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                    style={[styles.abaItem, abaAtiva === 'agenda' && styles.abaItemAtiva]}
                    onPress={() => setAbaAtiva('agenda')}
                    >
                    <Text style={[styles.abaTexto, abaAtiva === 'agenda' && styles.abaTextoAtivo]}>
                        Agenda
                    </Text>
                    </TouchableOpacity>
                </View>

                
                <ScrollView contentContainerStyle={styles.conteudo}>
                    {abaAtiva === 'pendentes' && (
                    <View>
                        
                        <View style={styles.cardPendente}>
                        <View style={styles.cardHeader}>
                            <View style={styles.areaInfo}>
                            <Ionicons name="wine-outline" size={20} color="#227dc3" />
                            <Text style={styles.nomeArea}>Salão de Festas Principal</Text>
                            </View>
                            <Text style={styles.dataReserva}>15/Nov • 14:00 - 22:00</Text>
                        </View>

                        <View style={styles.divisor} />

                        <View style={styles.moradorInfo}>
                            <Text style={styles.nomeMorador}>Carlos Alberto</Text>
                            <Text style={styles.unidadeMorador}>Bloco A - Ap 101</Text>
                        </View>

                        <View style={styles.acoesContainer}>
                            <TouchableOpacity style={[styles.botaoAcao, styles.botaoRecusar]}>
                            <Text style={styles.textoBotaoRecusar}>Recusar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.botaoAcao, styles.botaoAprovar]}>
                            <Text style={styles.textoBotaoAprovar}>Aprovar</Text>
                            </TouchableOpacity>
                        </View>
                        </View>
                    </View>
                    )}

                    {abaAtiva === 'espacos' && (
                    <View>
                        <TouchableOpacity style={styles.botaoAdicionarEspaco}>
                        <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
                        <Text style={styles.textoBotaoAdicionar}>+ Cadastrar Novo Espaço</Text>
                        </TouchableOpacity>

                        
                        <View style={styles.cardEspaco}>
                        <View style={styles.espacoHeader}>
                            <Text style={styles.espacoTitulo}>Churrasqueira 01</Text>
                            <View style={styles.badgeRegra}>
                            <Text style={styles.badgeRegraTexto}>Auto-aprovação</Text>
                            </View>
                        </View>
                        <Text style={styles.espacoDetalhe}>Capacidade: 15 pessoas • Gratuito</Text>
                        </View>
                    </View>
                    )}

                    {abaAtiva === 'agenda' && (
                    <View style={styles.agendaEmpty}>
                        <Ionicons name="calendar-outline" size={48} color="#8D8B84" />
                        <Text style={styles.agendaEmptyTexto}>Nenhuma reserva agendada para esta data.</Text>
                    </View>
                    )}
                </ScrollView>
            </View>
            </View>
        </ScrollView>
    )
}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F7F9FC', padding: 16 },
    contentWrapper: {
        width: '100%',
        maxWidth: 1100,            
        alignSelf: 'center',       
        padding: 16,
    },
    header: { marginBottom: 16 },
    titulo: { fontSize: 22, fontWeight: '700', color: '#1A1A1A' },
    subtitulo: { fontSize: 13, color: '#666666', marginTop: 2 },
    abaContainer: {
        flexDirection: 'row',
        backgroundColor: '#EAEAEA',
        borderRadius: 12,
        padding: 4,
        marginBottom: 16,
    },
    abaItem: {
        flex: 1,
        flexDirection: 'row',
        paddingVertical: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
    },
    abaItemAtiva: { backgroundColor: '#FFFFFF' },
    abaTexto: { fontSize: 13, fontWeight: '600', color: '#666666' },
    abaTextoAtivo: { color: '#227dc3' },
    badgeContador: {
        backgroundColor: '#E53935',
        borderRadius: 10,
        paddingHorizontal: 6,
        paddingVertical: 1,
        marginLeft: 6,
    },
    badgeTexto: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
    conteudo: { paddingBottom: 80 },
    cardPendente: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E0DA',
        marginBottom: 12,
    },
    cardHeader: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
    },
    areaInfo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    nomeArea: { fontWeight: '700', color: '#1A1A1A', fontSize: 14 },
    dataReserva: { fontSize: 12, color: '#666666' },
    divisor: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 12 },
    moradorInfo: { marginBottom: 12 },
    nomeMorador: { fontSize: 14, fontWeight: '600', color: '#333333' },
    unidadeMorador: { fontSize: 12, color: '#888888' },
    acoesContainer: { flexDirection: 'row', gap: 10 },
    botaoAcao: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
    botaoRecusar: { backgroundColor: '#FEE2E2' },
    textoBotaoRecusar: { color: '#DC2626', fontWeight: '600', fontSize: 13 },
    botaoAprovar: { backgroundColor: '#227dc3' },
    textoBotaoAprovar: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
    botaoAdicionarEspaco: {
        backgroundColor: '#227dc3',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        borderRadius: 10,
        marginBottom: 16,
    },
    textoBotaoAdicionar: { color: '#FFFFFF', fontWeight: '600' },
    cardEspaco: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E0DA',
        marginBottom: 10,
    },
    espacoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    espacoTitulo: { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
    badgeRegra: { backgroundColor: '#E0F2FE', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    badgeRegraTexto: { color: '#0369A1', fontSize: 11, fontWeight: '600' },
    espacoDetalhe: { fontSize: 12, color: '#666666', marginTop: 4 },
    agendaEmpty: { alignItems: 'center', justifyContent: 'center', marginTop: 40, gap: 8 },
    agendaEmptyTexto: { color: '#8D8B84', fontSize: 14 },
});