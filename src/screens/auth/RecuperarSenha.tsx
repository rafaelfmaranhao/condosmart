import { useState } from "react";
import { recuperarSenha } from "@/services/authService";
import { 
View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  
} from "react-native"
import { router } from "expo-router";
import RedefinirSenhaScreen from "./RedefinirSenha";

export function RecuperarSenhaScreen(){
    const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleRecuperarSenha() {
    // 1. Validação local simples
    if (!email) {
      setErro('O e-mail é obrigatório.');
      setMensagemSucesso('');
      return;
    }

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(email)) {
      setErro('Insira um e-mail válido.');
      setMensagemSucesso('');
      return;
    }

    setErro('');
    setMensagemSucesso('');
    setCarregando(true);

    try {
      const data = await recuperarSenha(email);
      setMensagemSucesso(data.mensagem);  
      setTimeout(() => {
        router.push(`/auth/redefinir-senha?email=${encodeURIComponent(email)}` as any);
      }, 1500);

    } catch (e:any) {
      const mensagemErro = e.response?.data?.erro || 'Falha ao conectar com o servidor.';
      setErro(mensagemErro);
    } finally {
      setCarregando(false);
    }
  }
    return(
        <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>CondoSmart</Text>
        <Text style={styles.taglineHeader}>
          Recupere o acesso à sua conta
        </Text>

        <View style={styles.card}>
          <Text style={styles.titulo}>Esqueceu a senha?</Text>
          <Text style={styles.taglineCard}>
            Informe seu e-mail cadastrado para receber o código de recuperação.
          </Text>

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            placeholder="seu@email.com"
            placeholderTextColor="#A0A0A0"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          {erro ? <Text style={styles.erro}>{erro}</Text> : null}
          {mensagemSucesso ? (
            <Text style={styles.sucesso}>{mensagemSucesso}</Text>
          ) : null}

          <TouchableOpacity
            style={[styles.botao, carregando && styles.botaoDesativado]}
            onPress={handleRecuperarSenha}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoTexto}>Enviar Código</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.areaVoltar}
            onPress={() => router.navigate('/auth/login')}
          >
            <Text style={styles.textoVoltar}>
              Lembrou a senha? <Text style={styles.linkDestaque}>Voltar ao Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    )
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2B2B29',
    textAlign: 'center',
    marginBottom: 6,
  },
  taglineCard: {
    fontSize: 13,
    color: '#8D8B84',
    textAlign: 'center',
    marginBottom: 24,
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
  sucesso: {
    color: '#2E7D32',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 16,
    textAlign: 'center',
    backgroundColor: '#E8F5E9',
    padding: 10,
    borderRadius: 8,
  },
  botao: {
    backgroundColor: '#1769A9',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  botaoDesativado: {
    opacity: 0.7,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
  areaVoltar: {
    marginTop: 20,
    alignItems: 'center',
  },
  textoVoltar: {
    fontSize: 13,
    color: '#8D8B84',
  },
  linkDestaque: {
    color: '#1769A9',
    fontWeight: '600',
  },
});