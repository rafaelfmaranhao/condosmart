import { useState } from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { useRouter } from "expo-router";
import { useAuth } from "./AuthContext";
import { cadastrarCondominio } from "@/services/condominioService";

export default function CriarCondominio(){
    const router = useRouter();
    const {usuario} = useAuth()
    const [nome, setNome] = useState("");
    const [endereco, setEndereco] = useState("");
    const [cnpj, setCnpj] = useState("");
    const [carregado, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    async function handleCriar(){
        console.log('CONTEUDO DO USUARIO:', usuario)
        if(!nome || !endereco){
            setErro('Nome e endereço são obrigatórios');
            return
        }
        if (!usuario?.usuarioId) {
            setErro('Utilizador não autenticado');
            return;
        }
        setErro("");
        setCarregando(true);

        try{
            await cadastrarCondominio(usuario.usuarioId,nome, endereco, cnpj || undefined);
            router.replace('/sindico/inicio');
        }catch(erro: any){
            setErro(erro.message || 'Não foi possivel criar o condominio' );
        }finally{
            setCarregando(false)
        }
    }
    return(
        <KeyboardAvoidingView
            style={styles.card}
            behavior={Platform.OS == 'ios'? 'padding': undefined}
        >
            <View style={styles.card}>
                <Text style={styles.titulo}>Vamos cadastrar seu condominio</Text>
                <Text style={styles.subtitulo}>
                    Você ainda não está vinculado a nenhum condomínio.
                    Preencha os dados abaixo para criar o seu - você será
                    automaticamente o síndico responsável.
                </Text>

                <Text style={styles.label}>Nome do condomínio</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ex.: Residencial Jardim das Flores"
                    placeholderTextColor="#9C9A94"
                    value={nome}
                    onChangeText={setNome}
                />

                <Text style={styles.label}>Endereço</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Rua, número, bairro, cidade"
                    placeholderTextColor="#9C9A94"
                    value={endereco}
                    onChangeText={setEndereco}
                />

                <Text style={styles.label}>CNPJ</Text>
                <TextInput
                    style={styles.input}
                    placeholder="00.000.000/0000-00"
                    placeholderTextColor="#9C9A94"
                    value={cnpj}
                    onChangeText={setCnpj}
                />
                {erro? <Text style={styles.erro}>{erro}</Text> : null}

                <TouchableOpacity
                    style={styles.botao}
                    onPress={handleCriar}
                    disabled={carregado}
                >
                    {carregado? (
                        <ActivityIndicator color='#ffffff' />
                    ): (
                        <Text>Criar condominio</Text>
                    )}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}
const styles = StyleSheet.create({
container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAF8',
    padding: 24,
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
    marginBottom: 8,
},
subtitulo: {
    fontSize: 12.5,
    color: '#8D8B84',
    marginBottom: 20,
    lineHeight: 18,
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
botao: {
    backgroundColor: '#3A5A8C',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
},
botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
},
});