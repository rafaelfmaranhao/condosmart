import React, { useState, useEffect, useCallback } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/screens/auth/AuthContext";
import { CardEnquetes } from "@/components/CardEnquetes";
import { ModalNovaOcorrencia } from "@/components/ModalNovaOcorrencia";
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

const STATUS_CONFIG: Record<
  StatusOcorrencia,
  { label: string; bg: string; color: string }
> = {
  aberta: { label: "Aberta", bg: "#FFF7E6", color: "#D39F3E" },
  em_analise: { label: "Em Análise", bg: "#EBF3FA", color: "#227dc3" },
  resolvida: { label: "Resolvida", bg: "#E6F9F0", color: "#10B981" },
  arquivada: { label: "Arquivada", bg: "#F1F5F9", color: "#64748B" },
};

export default function ComunicacaoMorador() {
  const insets = useSafeAreaInsets();
  const { usuario } = useAuth();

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

  useEffect(() => {
    carregarEnquetes();
    carregarOcorrencias();
  }, [carregarEnquetes, carregarOcorrencias]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([carregarEnquetes(), carregarOcorrencias()]);
    setRefreshing(false);
  }, [carregarEnquetes, carregarOcorrencias]);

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
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>Comunicação</Text>
          <Text style={styles.subtitulo}>
            Participe das enquetes e registre reclamações
          </Text>
        </View>

        <TouchableOpacity
          style={styles.botaoReclamacao}
          onPress={() => setModalOcorrenciaVisivel(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
          <Text style={styles.botaoReclamacaoTexto}>Reclamação</Text>
        </TouchableOpacity>
      </View>

      <CardEnquetes
        enquetes={enquetes}
        loading={loadingEnquetes}
        onVotar={handleVotarEnquete}
      />

      <View style={styles.secaoCard}>
        <View style={styles.headerSecao}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Ionicons name="chatbox-ellipses" size={18} color="#D39F3E" />
            <Text style={styles.tituloSecao}>Minhas Reclamações</Text>
          </View>
          <Text style={styles.subtituloSecao}>
            {ocorrencias.length} enviadas
          </Text>
        </View>

        {loadingOcorrencias ? (
          <ActivityIndicator
            size="small"
            color="#227dc3"
            style={{ marginVertical: 20 }}
          />
        ) : ocorrencias.length === 0 ? (
          <View style={styles.vazioContainer}>
            <Ionicons name="document-text-outline" size={32} color="#CBD5E1" />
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
                STATUS_CONFIG[item.status] || STATUS_CONFIG.aberta;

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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FC",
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
  titulo: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    fontWeight: "800",
    color: "#2B2B29",
  },
  subtitulo: {
    fontFamily: "Inter_400Regular",
    fontSize: 12.5,
    color: "#8D8B84",
    marginTop: 2,
  },
  botaoReclamacao: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1769A9",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  botaoReclamacaoTexto: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  secaoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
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
    color: "#2B2B29",
  },
  subtituloSecao: {
    fontSize: 12,
    color: "#8D8B84",
  },
  vazioContainer: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 6,
  },
  vazioTexto: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  vazioSubtexto: {
    fontSize: 12,
    color: "#94A3B8",
    textAlign: "center",
  },
  ocorrenciaItem: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#FAFAF9",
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
    color: "#64748B",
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
    color: "#1E293B",
  },
  ocorrenciaDescricao: {
    fontSize: 13,
    color: "#475569",
    lineHeight: 19,
  },
  respostaBox: {
    marginTop: 6,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#EBF3FA",
    borderLeftWidth: 3,
    borderLeftColor: "#227dc3",
  },
  respostaLabel: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#1769A9",
    marginBottom: 2,
  },
  respostaTexto: {
    fontSize: 12.5,
    color: "#1E293B",
  },
  ocorrenciaData: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
  },
});