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
import { useState, } from "react";
import { useRouter } from "expo-router";
import { login, getPerfil } from "@/services/authService";
import { useAuth } from "./AuthContext";

export default function Login() {
    const router = useRouter();
    const { login: salvarSessao } = useAuth();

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
            setErro(e.message || 'Id ou senha invalido, tente novamente.')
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

                <Text style={styles.logo}>CondoSmart</Text>

                <Text style={styles.taglineHeader}>
                    Um gerenciamento inteligente para condomínios organizados
                </Text>

                <View style={styles.card}>
                    <Text style={styles.titulo}>Bem-Vindo</Text>

                    <Text style={styles.taglineCard}>Efetue o login para acessar a área</Text>

                    <Text style={styles.label}>ID ou E-mail</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Seu ID ou e-mail de acesso"
                        placeholderTextColor="#A0A0A0"
                        value={id}
                        onChangeText={setId}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />

                    <Text style={styles.label}>Senha</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Sua senha"
                        placeholderTextColor="#A0A0A0"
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
                            <ActivityIndicator color="#FFFFFF" />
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAFAFA',
    },

    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },

    logo: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1769A9',
        marginBottom: 6,
        textAlign: 'center',
    },

    taglineHeader: {
        fontSize: 13,
        color: '#8D8B84',
        textAlign: 'center',
        marginBottom: 28,
        maxWidth: 260,
        lineHeight: 18,
    },

    card: {
        width: '100%',
        maxWidth: 350,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 24,
        borderWidth: 1,
        borderColor: '#E2E0DA',
        elevation: 3,
        shadowColor: '#000',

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
        color: '#2B2B29',
        textAlign: 'center',
        marginBottom: 4,
    },

    taglineCard: {
        fontSize: 13,
        color: '#8D8B84',
        textAlign: 'center',
        marginBottom: 24,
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
        paddingVertical: 12,
        fontSize: 14,
        color: '#2B2B29',
        marginBottom: 16,
        backgroundColor: '#FAFAFA',
    },

    erro: {
        color: '#B44D4D',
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
        color: '#1769A9',
        fontWeight: '500',
    },

    botao: {
        backgroundColor: '#1769A9',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },

    botaoDesativado: {
        opacity: 0.7,
    },

    botaoTexto: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 15,
    },

    areaCadastro: {
        marginTop: 20,
        alignItems: 'center',
    },

    textoCadastro: {
        fontSize: 13,
        color: '#8D8B84',
    },

    linkDestaque: {
        color: '#1769A9',
        fontWeight: '600',
    },
});
