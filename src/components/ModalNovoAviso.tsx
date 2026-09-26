import { useState } from "react";
import { 
    View,
    Modal,
    Text,
    TextInput,
    ScrollView,
    StyleSheet,
    TouchableOpacity

 } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets} from "react-native-safe-area-context";

interface ModalAvisoComponentProps {
    visivel : boolean,
    onFechar: ()=> void,
    onPublicar: (titulo: string, conteudo: string, destinatarios: string) => void;

}
export default function ModalAvisoComponent({ visivel, onFechar, onPublicar }: ModalAvisoComponentProps){
    const insets = useSafeAreaInsets();

    const [titulo, setTitulo] = useState('');
    const [conteudo, setConteudo] = useState('');
    const destinatarios = 'Todos os moradores';

    function handlePublicarAviso(){
        onPublicar(titulo, conteudo, destinatarios);
        setTitulo('')
        setConteudo('')
    }
    return(
        <Modal
            animationType="slide"
            transparent = {false}
            visible={visivel}
            onRequestClose={onFechar}
        >
            <ScrollView style={styles.container} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 24 }}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onFechar} style={styles.botaoVoltar}>
                        <Ionicons name="arrow-back" size={20} color="#2B2B29"/>
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.titulo} >Novo aviso</Text>
                        <Text style={styles.subtitulo} >Compartilhe uma informação com os moradores</Text>
                    </View>
                </View>
                <View style={styles.card}>
                    <Text style={styles.label}>Título</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex.: Manutenção na caixa d'água"
                        placeholderTextColor="#9C9A94"
                        value={titulo}
                        onChangeText={setTitulo}
                    />
                    <Text style={styles.label}>Conteúdo</Text>
                    <TextInput
                        style={[styles.input, styles.textarea]}
                        placeholder="Escreva os detalhes do aviso..."
                        placeholderTextColor="#9C9A94"
                        value={conteudo}
                        onChangeText={setConteudo}
                        multiline
                        textAlignVertical="top"
                    />
                    <Text style={styles.label}>Destinatários</Text>
                    <TouchableOpacity style={styles.dropdown}>
                        <Text style={styles.dropdownTexto}>{destinatarios}</Text>
                        <Ionicons name="chevron-down" size={18} color="#8D8B84" />
                    </TouchableOpacity>
                    <View style={styles.botoesLinha}>
                        <TouchableOpacity style={styles.botaoCancelar} onPress={onFechar}>
                        <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
                        </TouchableOpacity>
            
                        <TouchableOpacity style={styles.botaoPublicar} onPress={handlePublicarAviso}>
                        <Text style={styles.botaoPublicarTexto}>Publicar aviso</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </Modal>
    )

}
const styles = StyleSheet.create({
container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
    paddingHorizontal: 16,
},
header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    
},
botaoVoltar: {
    paddingTop: 4,
},
titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: '#227dc3',
},
subtitulo: {
    fontSize: 13,
    color: '#8D8B84',
    marginTop: 2,
},
card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E9E8E4',
    elevation: 2
},
label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2B2B29',
    marginBottom: 8,
},
input: {
    borderWidth: 1,
    borderColor: '#E2E0DA',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#2B2B29',
    backgroundColor: '#fbffff',
    marginBottom: 18,
},
textarea: {
    height: 120,
},
dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E0DA',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#FAFAF8',
    marginBottom: 24,
},
dropdownTexto: {
    fontSize: 14,
    color: '#2B2B29',
},
botoesLinha: {
    flexDirection: 'row',
    gap: 12,
},
botaoCancelar: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#227dc3',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
},
botaoCancelarTexto: {
    color: '#227dc3',
    fontWeight: '600',
    fontSize: 14,
},
botaoPublicar: {
    flex: 1,
    backgroundColor: '#227dc3',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
},
botaoPublicarTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
},
});