import { 
    View, 
    Text, 
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform

} from "react-native";
import { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from '@expo/vector-icons'
import { login } from "@/services/login";
import { SindicoDashboard } from "../sindico/inicio";
import { InicioMorador } from "../morador/inicio";
import { blue } from "react-native-reanimated/lib/typescript/Colors";

export default function Login(){
    
    const router = useRouter();

    const [id, setId] = useState('');
    const [senha, setSenha] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');

    async function handleEntrar() {
        if(!id || !senha){
            setErro('Preencha o campo para continuar')
        }
        setErro('')
        setCarregando(true)

        try{
            const usuario = await login(id,senha)
            if(usuario.perfil == 'sindico'){
                router.navigate('./sindico/inicio' )
            }else if( usuario.perfil == 'porteiro'){
                router.navigate('./morador/inicio')
            }
        }catch(e){
            setErro('Id ou senha invalido, tente novamente.')
        }finally{
            setCarregando(false)
        }
    }
    return(
        <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Text style={styles.logo}>CondoSmart</Text>
            <Text style={styles.tagline} > Um gerenciamento inteligente para condomínios organizados</Text>
            <View style={styles.card}>

                <Text style={styles.titulo}>Bem-Vindo</Text>
                <Text style={styles.tagline}>Efetue o login para acessar a área</Text>
                
                <Text style={styles.label}>ID</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Seu ID de acesso"
                    value={id}
                    onChangeText={setId}
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Senha</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Sua senha"
                    value={senha}
                    onChangeText={setSenha}
                    secureTextEntry
                />

                {erro ? <Text style={styles.erro}>{erro}</Text> : null }
                <TouchableOpacity onPress={()=> router.navigate('./morador/sindico')}>
                    <Text style={styles.linkSenha}>Esqueceu a senha?</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.botao}
                    onPress={handleEntrar}
                    disabled={carregando}
                >
                    {carregando ? (<ActivityIndicator color="#FFFFFF"/>) : (<Text style={styles.botaoTexto}>Entrar</Text>)}
                </TouchableOpacity>

            </View>

        </KeyboardAvoidingView>
    )
}
const styles = StyleSheet.create({
    icone:{
        marginRight:8
    },
    container:{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FAFA8',
        padding: 24
    },
    logo:{
        fontSize: 26,
        fontWeight: '700',
        color: '#2B2B29',
        marginBottom: 6
    },
    tagline: {
        fontSize: 13,
        color: '#8D8B84',
        textAlign: 'center',
        marginBottom: 32,
        maxWidth: 260
    },
    card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E0DA',
    },
    titulo: {
        fontSize: 18,
        fontWeight: '600',
        color: '#2B2B29',
        marginBottom: 4,
    },
    subtitulo: {
        fontSize: 13,
        color: '#8D8B84',
        marginBottom: 20,
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        color: '#2B2B29',
        marginBottom: 6,
    },
    input: {
        borderWidth: 1,
        borderColor: '#E2E0DA',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: '#2B2B29',
        marginBottom: 14,
    },
    erro: {
        color: '#B44D4D',
        fontSize: 12,
        marginBottom: 10,
    },
    linkSenha: {
        fontSize: 12,
        color: '#3A5A8C',
        textAlign: 'right',
        marginBottom: 20,
    },
    botao: {
        backgroundColor: '#3A5A8C',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
    },
    botaoTexto: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 14,
    },
  
})