import React, { useState } from 'react';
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
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { redefinirSenha } from '@/services/authService';

export default function RedefinirSenhaScreen() {

  const params = useLocalSearchParams<{ email?: string }>();

  const [email, setEmail] = useState(params.email || '');
  const [codigo, setCodigo] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleRedefinirSenha() {
    if (!email || !codigo || !novaSenha) {
      setErro('Preencha todos os campos obrigatórios.');
      return;
    }

    if (novaSenha.length < 8) {
      setErro('A nova senha deve ter no mínimo 8 caracteres.');
      return;
    }

    setErro('');
    setCarregando(true);

    try {
      await redefinirSenha(email, codigo, novaSenha);
      router.replace('/auth/login');

    } catch (e: any) {
      const mensagemErro = e.response?.data?.erro || 'Falha ao redefinir a senha.';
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

        <View style={styles.card}>
          <Text style={styles.titulo}>Redefinir Senha</Text>
          <Text style={styles.taglineCard}>
            Insira o código enviado para o seu e-mail e defina a nova senha.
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

          <Text style={styles.label}>Código de Verificação</Text>
          <TextInput
            style={styles.input}
            placeholder="Código recebido"
            placeholderTextColor="#A0A0A0"
            value={codigo}
            onChangeText={setCodigo}
            autoCapitalize="none"
          />

          <Text style={styles.label}>Nova Senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Mínimo 8 caracteres"
            placeholderTextColor="#A0A0A0"
            value={novaSenha}
            onChangeText={setNovaSenha}
            secureTextEntry
          />

          {erro ? <Text style={styles.erro}>{erro}</Text> : null}

          <TouchableOpacity
            style={[styles.botao, carregando && styles.botaoDesativado]}
            onPress={handleRedefinirSenha}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoTexto}>Alterar Senha</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.areaVoltar}
            onPress={() => router.navigate('/auth/login')}
          >
            <Text style={styles.textoVoltar}>
              Cancelar e <Text style={styles.linkDestaque}>Voltar ao Login</Text>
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
    marginBottom: 20,
    textAlign: 'center',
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