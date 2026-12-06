import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView

} from "react-native";
import { cadastro } from "@/services/authService";
import { useState } from "react";
import { router } from "expo-router";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export default function Cadastrar() {
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [telefone, setTelefone] = useState('')
    const [erro, setErro] = useState('')
    const [carregando, setCarregando] = useState(false)

    async function handleCadastro() {
        if (!nome || !email || !senha) {
            setErro('Preencha os campos obrigatórios');
            return;
        }

        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(email)) {
            setErro('Insira um e-mail válido.');
            return
        }
        if (senha.length < 8) {
            setErro('A senha deve conter no mínimo 8 caracteres.')
            return
        }
        setErro('')
        setCarregando(true)
        try {
            setCarregando(true)

            const response = await cadastro({ nome, email, senha, telefone })
            console.log('Cadastro bem-sucedido:', response)
            router.navigate('/auth/login')
        } catch (e: any) {
            console.log("ERRO NO CADASTRO:", e)
            setErro(e.message)
            
        } finally {
            setCarregando(false)
        }
    }
    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? "padding" : "height"}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.card}>
                    <Text style={styles.titulo}>Bem-Vindo</Text>
                    <Text style={styles.tagline}>Efetue seu cadastro</Text>

                    <Text style={styles.label}>Nome</Text>
                    <TextInput
                        value={nome}
                        style={styles.input}
                        onChangeText={setNome}
                        placeholder="Seu nome como preferir"
                        placeholderTextColor={ehEscuro ? cores.placeholder : '#A0A0A0'}
                    />

                    <Text style={styles.label}>E-mail</Text>
                    <TextInput
                        style={styles.input}
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholder="seu@email.com"
                        placeholderTextColor={ehEscuro ? cores.placeholder : '#A0A0A0'}
                    />

                    <Text style={styles.label}>Senha</Text>
                    <TextInput
                        value={senha}
                        style={styles.input}
                        onChangeText={setSenha}
                        autoCapitalize="none"
                        secureTextEntry
                        placeholder="Mínimo 8 caracteres"
                        placeholderTextColor={ehEscuro ? cores.placeholder : '#A0A0A0'}
                    />

                    <Text style={styles.label}>Telefone</Text>
                    <TextInput
                        value={telefone}
                        style={styles.input}
                        onChangeText={setTelefone}
                        keyboardType="phone-pad"
                        placeholder="(00) 00000-0000"
                        placeholderTextColor={ehEscuro ? cores.placeholder : '#A0A0A0'}
                    />

                    {erro ? <Text style={styles.erro}>{erro}</Text> : null}

                    <TouchableOpacity
                        style={[styles.botao, carregando && styles.botaoDesativado]}
                        onPress={handleCadastro}
                        disabled={carregando}
                    >
                        {carregando ? (
                            <ActivityIndicator color={cores.branco} />
                        ) : (
                            <Text style={styles.botaoTexto}>Cadastrar</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.areaLink}
                        onPress={() => router.navigate('/auth/login')}
                    >
                        <Text style={styles.textoLink}>
                            Já possui uma conta? <Text style={styles.linkDestaque}>Fazer login</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: ehEscuro ? cores.fundo : '#FAFAFA',
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    card: {
        width: '100%',
        maxWidth: 360,
        backgroundColor: cores.superficie,
        borderRadius: 16,
        padding: 24,
        borderWidth: 1,
        borderColor: ehEscuro ? cores.borda : '#E2E0DA',
        elevation: 3,
        shadowColor: cores.sombra,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
    },
    titulo: {
        textAlign: 'center',
        fontSize: 22,
        fontFamily: "Inter_700Bold",
        color: ehEscuro ? cores.primaria : cores.primariaEscura,
        marginBottom: 4,
    },
    tagline: {
        fontSize: 13,
        color: cores.textoSuave,
        textAlign: 'center',
        marginBottom: 24,
    },
    label: {
        fontSize: 12,
        fontFamily: "Inter_600SemiBold",
        color: cores.texto,
        marginBottom: 6,
    },
    input: {
        borderWidth: 1,
        borderColor: ehEscuro ? cores.borda : '#E2E0DA',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        fontSize: 14,
        color: cores.texto,
        marginBottom: 16,
        backgroundColor: ehEscuro ? cores.superficieSecundaria : '#FAFAFA',
    },
    erro: {
        color: cores.erro,
        fontSize: 12,
        marginBottom: 12,
        textAlign: 'center',
    },
    botao: {
        backgroundColor: cores.primariaEscura,
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 8,
    },
    botaoDesativado: {
        opacity: 0.7,
    },
    botaoTexto: {
        color: cores.branco,
        fontFamily: "Inter_500Medium",
        fontSize: 15,
    },
    areaLink: {
        marginTop: 20,
        alignItems: 'center',
    },
    textoLink: {
        fontSize: 13,
        color: cores.textoSuave,
    },
    linkDestaque: {
        color: ehEscuro ? cores.primaria : cores.primariaEscura,
        fontFamily: "Inter_500Medium",
    },
});