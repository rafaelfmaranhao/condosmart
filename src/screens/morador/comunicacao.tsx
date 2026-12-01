import React, { useState, useCallback } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useAuth } from "@/screens/auth/AuthContext";
import { AvisosCard } from "@/components/CardAvisos";
import { CardEnquetes } from "@/components/CardEnquetes";
import { ModalDetalhesAviso } from "@/components/modals/ModalDetalhesAviso";
import { ModalNovaOcorrencia } from "@/components/modals/ModalNovaOcorrencia";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { Aviso, listarAviso } from "@/services/avisoService";
import {
  listarEnquetes,
  votarEnquete,
  EnqueteItem,
} from "@/services/enqueteService";
import {
  listarMinhasOcorrencias,
  OcorrenciaItem,
  StatusOcorrencia,
} from "@/services/ocorrenciaService";

function obterStatusConfig(
  cores: PaletaTema,
  ehEscuro: boolean
): Record<StatusOcorrencia, { label: string; bg: string; color: string }> {
  return {
    aberta: {
      label: "Aberta",
      bg: ehEscuro ? cores.avisoFundo : "#FFF7E6",
      color: ehEscuro ? cores.aviso : "#D39F3E",
    },
    em_analise: {
      label: "Em Análise",
      bg: cores.primariaFundo,
      color: cores.primaria,
    },
    resolvida: {
      label: "Resolvida",
      bg: ehEscuro ? cores.sucessoFundo : "#E6F9F0",
      color: ehEscuro ? cores.sucesso : "#10B981",
    },
    arquivada: {
      label: "Arquivada",
      bg: ehEscuro ? cores.neutroBadgeFundo : "#F1F5F9",
      color: ehEscuro ? cores.neutroBadge : "#64748B",
    },
  };
}

export default function ComunicacaoMorador() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const ehDesktop = Platform.OS === "web" && width >= 768;
  const { cores, ehEscuro } = useTema();
  const styles = useEstilos(criarEstilos);
  const statusConfig = obterStatusConfig(cores, ehEscuro);
  const { usuario } = useAuth();

  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [avisoSelecionado, setAvisoSelecionado] = useState<Aviso | null>(null);
  const [enquetes, setEnquetes] = useState<EnqueteItem[]>([]);
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaItem[]>([]);
  const [loadingEnquetes, setLoadingEnquetes] = useState(true);
  const [loadingOcorrencias, setLoadingOcorrencias] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalOcorrenciaVisivel, setModalOcorrenciaVisivel] = useState(false);

  const vinculoAtivo = usuario?.vinculos?.find(
    (v) => v.condominio_id === usuario?.condominioId
  );
  const unidadeIdMorador =
    vinculoAtivo?.unidade_id || usuario?.vinculos?.[0]?.unidade_id;

  const carregarAvisos = useCallback(async () => {
    if (!usuario?.condominioId) return;
    try {
      const lista = await listarAviso(usuario.condominioId);
      setAvisos(lista || []);
    } catch (e) {
      console.error("Erro ao buscar avisos:", e);
    }
  }, [usuario?.condominioId]);

  const carregarEnquetes = useCallback(async () => {
    if (!usuario?.condominioId) {
      setLoadingEnquetes(false);
      return;
    }
    try {
      const lista = await listarEnquetes(usuario.condominioId);
      setEnquetes(lista || []);
    } catch (e) {
      console.error("Erro ao buscar enquetes:", e);
    } finally {
      setLoadingEnquetes(false);
    }
  }, [usuario?.condominioId]);

  const carregarOcorrencias = useCallback(async () => {
    if (!usuario?.condominioId) {
      setLoadingOcorrencias(false);
      return;
    }
    try {
      const lista = await listarMinhasOcorrencias(usuario.condominioId);
      setOcorrencias(lista || []);
    } catch (e) {
      console.error("Erro ao buscar reclamações:", e);
    } finally {
      setLoadingOcorrencias(false);
    }
  }, [usuario?.condominioId]);

  useFocusEffect(
    useCallback(() => {
      void carregarAvisos();
      void carregarEnquetes();
      void carregarOcorrencias();
    }, [carregarAvisos, carregarEnquetes, carregarOcorrencias])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([carregarAvisos(), carregarEnquetes(), carregarOcorrencias()]);
    setRefreshing(false);
  }, [carregarAvisos, carregarEnquetes, carregarOcorrencias]);

  async function handleVotarEnquete(enqueteId: string, opcaoId: string) {
    await votarEnquete(enqueteId, opcaoId);
    await carregarEnquetes();
  }

  function formatarData(dataStr?: string) {
    if (!dataStr) return "";
    try {
      return new Date(dataStr).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return "";
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + 12 }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[cores.primaria]}
          tintColor={cores.primaria}
        />
      }
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>Comunicação</Text>
          <Text style={styles.subtitulo}>
            Participe das enquetes e registre reclamações
          </Text>
        </View>

        <View style={styles.headerAcoes}>
          <TouchableOpacity
            style={styles.botaoReclamacao}
            onPress={() => setModalOcorrenciaVisivel(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add-circle-outline" size={18} color={cores.branco} />
            <Text style={styles.botaoReclamacaoTexto}>Reclamação</Text>
          </TouchableOpacity>
          {!ehDesktop && <BotaoTema compacto />}
        </View>
      </View>

      <AvisosCard
        avisos={avisos}
        onSelecionarAviso={(aviso) => setAvisoSelecionado(aviso)}
      />

      <CardEnquetes
        enquetes={enquetes}
        loading={loadingEnquetes}
        onVotar={handleVotarEnquete}
      />

      <View style={styles.secaoCard}>
        <View style={styles.headerSecao}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Ionicons
              name="chatbox-ellipses"
              size={18}
              color={ehEscuro ? cores.aviso : "#D39F3E"}
            />
            <Text style={styles.tituloSecao}>Minhas Reclamações</Text>
          </View>
          <Text style={styles.subtituloSecao}>
            {ocorrencias.length} enviadas
          </Text>
        </View>

        {loadingOcorrencias ? (
          <ActivityIndicator
            size="small"
            color={cores.primaria}
            style={{ marginVertical: 20 }}
          />
        ) : ocorrencias.length === 0 ? (
          <View style={styles.vazioContainer}>
            <Ionicons name="document-text-outline" size={32} color={cores.bordaForte} />
            <Text style={styles.vazioTexto}>
              Você ainda não abriu nenhuma reclamação.
            </Text>
            <Text style={styles.vazioSubtexto}>
              Toque em "Reclamação" no topo para falar com a administração.
            </Text>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {ocorrencias.map((item) => {
              const badge =
                statusConfig[item.status] || statusConfig.aberta;

              return (
                <View key={item.id} style={styles.ocorrenciaItem}>
                  <View style={styles.ocorrenciaTopo}>
                    <Text style={styles.ocorrenciaCategoria}>
                      {item.categoria.toUpperCase()}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: badge.bg },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeTexto,
                          { color: badge.color },
                        ]}
                      >
                        {badge.label}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.ocorrenciaTitulo}>{item.titulo}</Text>
                  <Text style={styles.ocorrenciaDescricao}>
                    {item.descricao}
                  </Text>

                  {item.resposta_sindico ? (
                    <View style={styles.respostaBox}>
                      <Text style={styles.respostaLabel}>
                        Resposta da Administração:
                      </Text>
                      <Text style={styles.respostaTexto}>
                        {item.resposta_sindico}
                      </Text>
                    </View>
                  ) : null}

                  <Text style={styles.ocorrenciaData}>
                    Registrada em {formatarData(item.criado_em)}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {usuario?.condominioId && (
        <ModalNovaOcorrencia
          visivel={modalOcorrenciaVisivel}
          condominioId={usuario.condominioId}
          unidadeId={unidadeIdMorador}
          onFechar={() => setModalOcorrenciaVisivel(false)}
          onSucesso={() => carregarOcorrencias()}
        />
      )}

      <ModalDetalhesAviso
        visivel={!!avisoSelecionado}
        aviso={avisoSelecionado}
        onFechar={() => setAvisoSelecionado(null)}
      />
    </ScrollView>
  );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: cores.fundo,
    },
    conteudo: {
      padding: 16,
      paddingBottom: 40,
      gap: 16,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 4,
    },
    headerAcoes: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    titulo: {
      fontFamily: "Inter_700Bold",
      fontSize: 24,
      fontWeight: "800",
      color: cores.texto,
    },
    subtitulo: {
      fontFamily: "Inter_400Regular",
      fontSize: 12.5,
      color: cores.textoSuave,
      marginTop: 2,
    },
    botaoReclamacao: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: cores.primariaEscura,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 10,
      gap: 6,
    },
    botaoReclamacaoTexto: {
      color: cores.branco,
      fontSize: 13,
      fontWeight: "700",
    },
    secaoCard: {
      backgroundColor: cores.superficie,
      borderRadius: 16,
      padding: 16,
      borderWidth: ehEscuro ? 1 : 0,
      borderColor: cores.borda,
      shadowColor: cores.sombra,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    headerSecao: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 14,
    },
    tituloSecao: {
      fontSize: 16,
      fontWeight: "700",
      color: cores.texto,
    },
    subtituloSecao: {
      fontSize: 12,
      color: cores.textoSuave,
    },
    vazioContainer: {
      alignItems: "center",
      paddingVertical: 24,
      gap: 6,
    },
    vazioTexto: {
      fontSize: 14,
      fontWeight: "600",
      color: ehEscuro ? cores.textoSecundario : "#64748B",
    },
    vazioSubtexto: {
      fontSize: 12,
      color: ehEscuro ? cores.textoSuave : "#94A3B8",
      textAlign: "center",
    },
    ocorrenciaItem: {
      borderWidth: 1,
      borderColor: ehEscuro ? cores.borda : "#E2E8F0",
      borderRadius: 12,
      padding: 14,
      backgroundColor: ehEscuro ? cores.superficieSecundaria : "#FAFAF9",
      gap: 6,
    },
    ocorrenciaTopo: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    ocorrenciaCategoria: {
      fontSize: 11,
      fontWeight: "700",
      color: ehEscuro ? cores.textoSuave : "#64748B",
      letterSpacing: 0.5,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 999,
    },
    statusBadgeTexto: {
      fontSize: 11,
      fontWeight: "700",
    },
    ocorrenciaTitulo: {
      fontSize: 15,
      fontWeight: "700",
      color: ehEscuro ? cores.texto : "#1E293B",
    },
    ocorrenciaDescricao: {
      fontSize: 13,
      color: ehEscuro ? cores.textoSecundario : "#475569",
      lineHeight: 19,
    },
    respostaBox: {
      marginTop: 6,
      padding: 10,
      borderRadius: 8,
      backgroundColor: cores.primariaFundo,
      borderLeftWidth: 3,
      borderLeftColor: cores.primaria,
    },
    respostaLabel: {
      fontSize: 11.5,
      fontWeight: "700",
      color: ehEscuro ? cores.primaria : cores.primariaEscura,
      marginBottom: 2,
    },
    respostaTexto: {
      fontSize: 12.5,
      color: ehEscuro ? cores.texto : "#1E293B",
    },
    ocorrenciaData: {
      fontSize: 11,
      color: ehEscuro ? cores.textoSuave : "#94A3B8",
      marginTop: 4,
    },
  });