import {
    View,
    Text,
    Image,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from "react-native";
import { useState, } from "react";
import { useRouter } from "expo-router";
import { login, getPerfil } from "@/services/authService";
import { useAuth } from "./AuthContext";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export default function Login() {
    const router = useRouter();
    const { login: salvarSessao } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);

    const [id, setId] = useState('');
    const [senha, setSenha] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');

    async function handleEntrar() {
        if (!id || !senha) {
            setErro('Preencha o campo para continuar')

            return;
        }

        setErro('')
        setCarregando(true)

        try {
            await login(id, senha);

            const perfil = await getPerfil();

            await salvarSessao(perfil);
            router.replace('/');
        } catch (e: any) {
            setErro(e.message || 'E-mail ou senha invalido, tente novamente.')
        } finally {
            setCarregando(false)
        }
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* Cabeçalho Principal da Marca */}

                <View style={styles.logoBox}>
                    <Image
                        source={require("@/assets/images/icon-192.png")}
                        style={styles.logoImagem}
                        resizeMode="contain"
                        accessibilityLabel="Logo CondoSmart"
                    />
                </View>

                <Text style={styles.logo}>CondoSmart</Text>

                <Text style={styles.taglineHeader}>
                    Um gerenciamento inteligente para condomínios organizados
                </Text>

                <View style={styles.card}>
                    <Text style={styles.titulo}>Bem-Vindo</Text>

                    <Text style={styles.taglineCard}>Efetue o login para acessar a área</Text>

                    <Text style={styles.label}>E-mail</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Seu E-mail de acesso"
                        placeholderTextColor={ehEscuro ? cores.placeholder : '#A0A0A0'}
                        value={id}
                        onChangeText={setId}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />

                    <Text style={styles.label}>Senha</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Sua senha"
                        placeholderTextColor={ehEscuro ? cores.placeholder : '#A0A0A0'}
                        value={senha}
                        onChangeText={setSenha}
                        secureTextEntry
                    />

                    {erro ? <Text style={styles.erro}>{erro}</Text> : null}

                    <TouchableOpacity
                        style={styles.areaEsqueceuSenha}
                        onPress={() => router.navigate('/auth/recuperar-senha')}
                    >
                        <Text style={styles.linkSenha}>Esqueceu a senha?</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.botao, carregando && styles.botaoDesativado]}
                        onPress={handleEntrar}
                        disabled={carregando}
                    >
                        {carregando ? (
                            <ActivityIndicator color={cores.branco} />
                        ) : (
                            <Text style={styles.botaoTexto}>Entrar</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.areaCadastro}
                        onPress={() => router.navigate('/auth/cadastro')}
                    >
                        <Text style={styles.textoCadastro}>
                            Não tem uma conta? <Text style={styles.linkDestaque}>Criar conta</Text>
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
        padding: 24,
    },

    logoBox: {
        width: 72,
        height: 72,
        borderRadius: 18,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        borderWidth: 1,
        borderColor: ehEscuro ? cores.borda : '#E2E0DA',
        overflow: 'hidden',
        elevation: 2,
        shadowColor: cores.sombra,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: ehEscuro ? 0.25 : 0.08,
        shadowRadius: 6,
    },

    logoImagem: {
        width: 60,
        height: 60,
    },

    logo: {
        fontSize: 28,
        fontWeight: '700',
        color: ehEscuro ? cores.primaria : cores.primariaEscura,
        marginBottom: 6,
        textAlign: 'center',
    },

    taglineHeader: {
        fontSize: 13,
        color: cores.textoSuave,
        textAlign: 'center',
        marginBottom: 28,
        maxWidth: 260,
        lineHeight: 18,
    },

    card: {
        width: '100%',
        maxWidth: 350,
        backgroundColor: cores.superficie,
        borderRadius: 16,
        padding: 24,
        borderWidth: 1,
        borderColor: ehEscuro ? cores.borda : '#E2E0DA',
        elevation: 3,
        shadowColor: cores.sombra,

        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.06,
        shadowRadius: 8,
    },

    titulo: {
        fontSize: 20,
        fontWeight: '700',
        color: cores.texto,
        textAlign: 'center',
        marginBottom: 4,
    },

    taglineCard: {
        fontSize: 13,
        color: cores.textoSuave,
        textAlign: 'center',
        marginBottom: 24,
    },

    label: {
        fontSize: 12,
        fontWeight: '600',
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

    areaEsqueceuSenha: {
        alignSelf: 'flex-end',
        marginBottom: 20,
    },

    linkSenha: {
        fontSize: 12,
        color: ehEscuro ? cores.primaria : cores.primariaEscura,
        fontWeight: '500',
    },

    botao: {
        backgroundColor: cores.primariaEscura,
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },

    botaoDesativado: {
        opacity: 0.7,
    },

    botaoTexto: {
        color: cores.branco,
        fontWeight: '600',
        fontSize: 15,
    },

    areaCadastro: {
        marginTop: 20,
        alignItems: 'center',
    },

    textoCadastro: {
        fontSize: 13,
        color: cores.textoSuave,
    },

    linkDestaque: {
        color: ehEscuro ? cores.primaria : cores.primariaEscura,
        fontWeight: '600',
    },
});
