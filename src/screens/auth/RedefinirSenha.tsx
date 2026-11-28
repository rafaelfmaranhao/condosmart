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
import { PaletaTema } from '@/constants/theme';
import { useEstilos, useTema } from '@/contexts/ThemeContext';

export default function RedefinirSenhaScreen() {
  const { cores, ehEscuro } = useTema();
  const styles = useEstilos(criarEstilos);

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
            placeholderTextColor={ehEscuro ? cores.placeholder : '#A0A0A0'}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Código de Verificação</Text>
          <TextInput
            style={styles.input}
            placeholder="Código recebido"
            placeholderTextColor={ehEscuro ? cores.placeholder : '#A0A0A0'}
            value={codigo}
            onChangeText={setCodigo}
            autoCapitalize="none"
          />

          <Text style={styles.label}>Nova Senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Mínimo 8 caracteres"
            placeholderTextColor={ehEscuro ? cores.placeholder : '#A0A0A0'}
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
              <ActivityIndicator color={cores.branco} />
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
    marginBottom: 20,
    textAlign: 'center',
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