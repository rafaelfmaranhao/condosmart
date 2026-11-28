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
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export function RecuperarSenhaScreen() {
  const { cores, ehEscuro } = useTema();
  const styles = useEstilos(criarEstilos);
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleRecuperarSenha() {
    // Validação local simples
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

    } catch (e: any) {
      const mensagemErro = e.response?.data?.erro || 'Falha ao conectar com o servidor.';
      setErro(mensagemErro);
    } finally {
      setCarregando(false);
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
            placeholderTextColor={ehEscuro ? cores.placeholder : '#A0A0A0'}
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
              <ActivityIndicator color={cores.branco} />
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: cores.texto,
    textAlign: 'center',
    marginBottom: 6,
  },
  taglineCard: {
    fontSize: 13,
    color: cores.textoSuave,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 18,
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
  sucesso: {
    color: cores.sucesso,
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 16,
    textAlign: 'center',
    backgroundColor: cores.sucessoFundo,
    padding: 10,
    borderRadius: 8,
  },
  botao: {
    backgroundColor: cores.primariaEscura,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  botaoDesativado: {
    opacity: 0.7,
  },
  botaoTexto: {
    color: cores.branco,
    fontWeight: '600',
    fontSize: 15,
  },
  areaVoltar: {
    marginTop: 20,
    alignItems: 'center',
  },
  textoVoltar: {
    fontSize: 13,
    color: cores.textoSuave,
  },
  linkDestaque: {
    color: ehEscuro ? cores.primaria : cores.primariaEscura,
    fontWeight: '600',
  },
});