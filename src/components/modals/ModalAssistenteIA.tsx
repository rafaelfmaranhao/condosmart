import React, { useState, useRef, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/screens/auth/AuthContext";
import {
  enviarMensagemAssistente,
  MensagemChat,
} from "@/services/assistenteService";
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";

interface ModalAssistenteIAProps {
  visivel: boolean;
  onFechar: () => void;
}

const SUGESTOES_RAPIDAS = [
  "Faça um resumo geral do condomínio hoje",
  "Como está a inadimplência e o caixa deste mês?",
  "Quais reservas e ocorrências estão pendentes?",
];

const MENSAGEM_BOAS_VINDAS: MensagemChat = {
  id: "boas-vindas",
  autor: "ia",
  texto:
    "Olá! Sou o assistente de gestão do CondoSmart. Posso resumir o financeiro, inadimplência, reservas pendentes, ocorrências e o status do condomínio. Como posso ajudar?",
  criadoEm: new Date().toISOString(),
};

export function ModalAssistenteIA({
  visivel,
  onFechar,
}: ModalAssistenteIAProps) {
  const { usuario } = useAuth();
  const { cores, ehEscuro } = useTema();
  const styles = useEstilos(criarEstilos);
  const { width } = useWindowDimensions();
  const ehDesktop = Platform.OS === "web" && width >= 768;
  const [mensagem, setMensagens] = useState<MensagemChat[]>([
    MENSAGEM_BOAS_VINDAS,
  ]);

  const [textoInput, setTextoInput] = useState("");
  const [enviado, setEnviado] = useState(false);
  const listaRef = useRef<FlatList<MensagemChat>>(null);

  useEffect(() => {
    setMensagens([MENSAGEM_BOAS_VINDAS]);
    setTextoInput("");
  }, [usuario?.condominioId]);

  useEffect(() => {
    if (visivel) {
      setTimeout(() => {
        listaRef.current?.scrollToEnd({ animated: true });
      }, 150);
    }
  }, [visivel, mensagem]);

  async function handleEnviar(textoCustomizado?: string) {
    const conteudo = (textoCustomizado ?? textoInput).trim();
    if (!conteudo || enviado || !usuario?.condominioId) return;

    const novaMsgUsuario: MensagemChat = {
      id: `user-${Date.now()}`,
      autor: "usuario",
      texto: conteudo,
      criadoEm: new Date().toISOString(),
    };

    const historicoParaApi = mensagem
      .filter((m) => m.id !== "boas-vindas" && !m.id.startsWith("erro-"))
      .map(({ autor, texto }) => ({ autor, texto }));

    setMensagens((prev) => [...prev, novaMsgUsuario]);

    if (!textoCustomizado) setTextoInput("");
    setEnviado(true);

    try {
      const respostaIa = await enviarMensagemAssistente(
        usuario.condominioId,
        conteudo,
        historicoParaApi,
      );

      const novaMsgIa: MensagemChat = {
        id: `ia-${Date.now()}`,
        autor: "ia",
        texto: respostaIa,
        criadoEm: new Date().toISOString(),
      };
      setMensagens((prev) => [...prev, novaMsgIa]);
    } catch (error: any) {
      const msgErro: MensagemChat = {
        id: `erro-${Date.now()}`,
        autor: "ia",
        texto:
          error.message ||
          "Ops! Tive um problema para responder agora. Tente novamente.",
        criadoEm: new Date().toISOString(),
      };
      setMensagens((prev) => [...prev, msgErro]);
    } finally {
      setEnviado(false);
    }
  }
  function handleLimparConversa() {
    setMensagens([MENSAGEM_BOAS_VINDAS]);
  }
  return (
    <Modal
      visible={visivel}
      animationType="slide"
      transparent
      onRequestClose={onFechar}
    >
      <KeyboardAvoidingView
        style={[styles.overlay, ehDesktop && styles.overlayWeb]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.container, ehDesktop && styles.containerWeb]}>
          {/* Cabeçalho */}
          <View style={styles.header}>
            <View style={styles.headerEsquerda}>
              <View style={styles.avatarIa}>
                <Ionicons name="sparkles" size={18} color={cores.branco} />
              </View>
              <View>
                <Text style={styles.headerTitulo}>Assistente CondoSmart</Text>
                <Text style={styles.headerSubtitulo}>
                  Online • IA Integrada
                </Text>
              </View>
            </View>

            <View style={styles.headerAcoes}>
              <TouchableOpacity
                onPress={handleLimparConversa}
                style={styles.botaoIcone}
                accessibilityLabel="Limpar conversa"
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={ehEscuro ? cores.textoSuave : "#64748B"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onFechar}
                style={styles.botaoIcone}
                accessibilityLabel="Fechar chat"
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={ehEscuro ? cores.texto : "#1E293B"}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Lista de mensagens */}
          <FlatList
            ref={listaRef}
            data={mensagem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listaMensagens}
            renderItem={({ item }) => {
              const ehUsuario = item.autor === "usuario";
              return (
                <View
                  style={[
                    styles.bolhaWrapper,
                    ehUsuario ? styles.bolhaDireita : styles.bolhaEsquerda,
                  ]}
                >
                  <View
                    style={[
                      styles.bolha,
                      ehUsuario ? styles.bolhaUsuario : styles.bolhaIa,
                    ]}
                  >
                    <Text
                      style={[
                        styles.bolhaTexto,
                        ehUsuario
                          ? styles.bolhaTextoUsuario
                          : styles.bolhaTextoIa,
                      ]}
                    >
                      {item.texto}
                    </Text>
                  </View>
                </View>
              );
            }}
            ListFooterComponent={
              enviado ? (
                <View style={[styles.bolhaWrapper, styles.bolhaEsquerda]}>
                  <View
                    style={[styles.bolha, styles.bolhaIa, styles.digitando]}
                  >
                    <ActivityIndicator
                      size="small"
                      color={ehEscuro ? cores.primaria : "#1769A9"}
                    />
                    <Text style={styles.digitandoTexto}>Digitando...</Text>
                  </View>
                </View>
              ) : null
            }
          />

          {/* Sugestões rápidas no início */}
          {mensagem.length <= 1 && !enviado && (
            <View style={styles.sugestoesContainer}>
              <Text style={styles.sugestoesTitulo}>Perguntas sugeridas:</Text>
              <View style={styles.sugestoesLista}>
                {SUGESTOES_RAPIDAS.map((sugestao) => (
                  <TouchableOpacity
                    key={sugestao}
                    style={styles.sugestaoChip}
                    onPress={() => handleEnviar(sugestao)}
                  >
                    <Text style={styles.sugestaoChipTexto}>{sugestao}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Campo de digitação */}
          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              placeholder="Digite sua dúvida..."
              placeholderTextColor={cores.placeholder}
              value={textoInput}
              onChangeText={setTextoInput}
              multiline
              maxLength={500}
              onSubmitEditing={() => handleEnviar()}
            />
            <TouchableOpacity
              style={[
                styles.botaoEnviar,
                (!textoInput.trim() || enviado) &&
                  styles.botaoEnviarDesativado,
              ]}
              onPress={() => handleEnviar()}
              disabled={!textoInput.trim() || enviado}
            >
              <Ionicons name="send" size={18} color={cores.branco} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: ehEscuro ? cores.overlay : "rgba(15, 23, 42, 0.45)",
      justifyContent: "flex-end",
    },
    overlayWeb: {
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
    },
    container: {
      height: "82%",
      backgroundColor: ehEscuro ? cores.fundo : "#F8FAFC",
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      overflow: "hidden",
    },
    containerWeb: {
      width: "100%",
      maxWidth: 480,
      height: "78%",
      maxHeight: 680,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: ehEscuro ? cores.borda : "#E2E8F0",
      shadowColor: cores.sombra,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: ehEscuro ? 0.4 : 0.16,
      shadowRadius: 20,
      elevation: 8,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: cores.superficie,
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: ehEscuro ? cores.borda : "#E2E8F0",
    },
    headerEsquerda: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    avatarIa: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: ehEscuro ? cores.primaria : "#1769A9",
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitulo: {
      fontSize: 15,
      fontFamily: "Inter_700Bold",
      color: ehEscuro ? cores.texto : "#1E293B",
    },
    headerSubtitulo: {
      fontSize: 11.5,
      color: ehEscuro ? cores.sucesso : "#10B981",
      fontFamily: "Inter_600Semibold",
    },
    headerAcoes: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    botaoIcone: {
      padding: 6,
    },
    listaMensagens: {
      padding: 16,
      gap: 10,
    },
    bolhaWrapper: {
      flexDirection: "row",
      marginBottom: 4,
    },
    bolhaDireita: {
      justifyContent: "flex-end",
    },
    bolhaEsquerda: {
      justifyContent: "flex-start",
    },
    bolha: {
      maxWidth: "82%",
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 16,
    },
    bolhaUsuario: {
      backgroundColor: ehEscuro ? cores.primariaEscura : "#1769A9",
      borderBottomRightRadius: 4,
    },
    bolhaIa: {
      backgroundColor: cores.superficie,
      borderBottomLeftRadius: 4,
      borderWidth: 1,
      borderColor: ehEscuro ? cores.borda : "#E2E8F0",
    },
    bolhaTexto: {
      fontSize: 14,
      lineHeight: 20,
    },
    bolhaTextoUsuario: {
      color: cores.branco,
    },
    bolhaTextoIa: {
      color: ehEscuro ? cores.texto : "#1E293B",
    },
    digitando: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    digitandoTexto: {
      fontSize: 13,
      color: ehEscuro ? cores.textoSuave : "#64748B",
    },
    sugestoesContainer: {
      paddingHorizontal: 16,
      paddingBottom: 10,
    },
    sugestoesTitulo: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
      color: ehEscuro ? cores.textoSuave : "#64748B",
      marginBottom: 6,
    },
    sugestoesLista: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },
    sugestaoChip: {
      backgroundColor: cores.primariaFundo,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: ehEscuro ? cores.primariaBorda : "#BFDBFE",
    },
    sugestaoChipTexto: {
      fontSize: 12,
      color: ehEscuro ? cores.primaria : "#1769A9",
      fontFamily: "Inter_600SemiBold",
    },
    inputBar: {
      flexDirection: "row",
      alignItems: "flex-end",
      backgroundColor: cores.superficie,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderTopWidth: 1,
      borderTopColor: ehEscuro ? cores.borda : "#E2E8F0",
      gap: 8,
    },
    input: {
      flex: 1,
      backgroundColor: ehEscuro ? cores.superficieSecundaria : "#F1F5F9",
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 10,
      fontSize: 14,
      color: ehEscuro ? cores.texto : "#1E293B",
      maxHeight: 100,
    },
    botaoEnviar: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: ehEscuro ? cores.primaria : "#1769A9",
      alignItems: "center",
      justifyContent: "center",
    },
    botaoEnviarDesativado: {
      backgroundColor: ehEscuro ? cores.bordaForte : "#94A3B8",
    },
  });
}