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
import { cadastro } from "@/services/authService";
import { useState } from "react";
import { router } from "expo-router";

export default function Cadastrar(){
    const [nome, setNome] = useState("");
    const [email,setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [telefone, setTelefone] = useState('')
    const [erro, setErro] = useState('')

    async function handleCadastro() {
        if(!nome || !email || !senha){
            setErro('Preencha os campos obrigatórios');
            return;
        }

        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!regexEmail.test(email)){
            setErro('Insira um e-mail válido.')
        }
        if(senha.length > 8){
            setErro('A senha deve conter apenas 8 caracteres.')
        }
        setErro('')
        try{
            const response = await cadastro({nome, email, senha, telefone})
            console.log('Cadastro bem-sucedido:', response)
            router.navigate('/sindico/inicio')
        }catch(e: any){
            setErro("Não foi possivel cadastrar")
        }
    }
    return(
        <View>

        </View>
    )
}