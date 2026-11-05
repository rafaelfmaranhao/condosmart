import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/screens/auth/AuthContext";
import { listarMinhasEncomendas, Encomendas } from "@/services/encomendaService";

export default function MoradorEncomendasScreen() {
  const insets = useSafeAreaInsets();
  const { usuario } = useAuth();
  
  const [encomendas, setEncomendas] = useState<Encomendas[]>([]);
  const [abaAtiva, setAbaAtiva] = useState<"pendentes" | "historico">("pendentes");
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState("");

  const carregarDados = useCallback(async () => {
    if (!usuario?.condominioId) return;

    try {
      setErro("");
      const dados = await listarMinhasEncomendas(usuario.condominioId);
      setEncomendas(dados);
    } catch (err: any) {
      setErro(err.message || "Erro ao carregar encomendas.");
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [usuario?.condominioId]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const onRefresh = () => {
    setAtualizando(true);
    carregarDados();
  };

  const encomendasFiltradas = encomendas.filter((item) => {
    if (abaAtiva === "pendentes") return item.status === "aguardando";
    return item.status === "entregue";
  });

  const renderItem = ({ item }: { item: Encomendas }) => {
    const isPendente = item.status === "aguardando";

    return (
      <View style={[styles.card, styles.sombra]}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconeBox, isPendente ? styles.iconePendente : styles.iconeEntregue]}>
            <Ionicons
              name={isPendente ? "cube-outline" : "checkmark-circle-outline"}
              size={22}
              color={isPendente ? "#D39F3E" : "#10B981"}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.descricao}>{item.descricao}</Text>
            {item.codigo_rastreio ? (
              <Text style={styles.codigo}>Rastreio: {item.codigo_rastreio}</Text>
            ) : null}
          </View>
          <View style={[styles.badge, isPendente ? styles.badgePendente : styles.badgeEntregue]}>
            <Text style={[styles.badgeTexto, isPendente ? styles.badgeTextoPendente : styles.badgeTextoEntregue]}>
              {isPendente ? "Aguardando" : "Entregue"}
            </Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <View style={styles.cardFooter}>
          <View style={styles.infoLinha}>
            <Ionicons name="time-outline" size={14} color="#8D8B84" />
            <Text style={styles.infoTexto}>Recebido em: {item.data_recebimento}</Text>
          </View>
          {!isPendente && item.data_retirada ? (
            <View style={styles.infoLinha}>
              <Ionicons name="person-outline" size={14} color="#8D8B84" />
              <Text style={styles.infoTexto}>Retirado em: {item.data_retirada}</Text>
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      {/* HEADER DA TELA */}
      <View style={styles.header}>
        <Text style={styles.preTitulo}>PORTARIA E ENTREGAS</Text>
        <Text style={styles.titulo}>Minhas Encomendas</Text>
        <Text style={styles.subtitulo}>Acompanhe as encomendas recebidas na portaria</Text>
      </View>

      {/* SEGMENTED CONTROL (ABAS DE FILTRO) */}
      <View style={styles.abasContainer}>
        <TouchableOpacity
          style={[styles.abaBotao, abaAtiva === "pendentes" && styles.abaBotaoAtiva]}
          onPress={() => setAbaAtiva("pendentes")}
          activeOpacity={0.8}
        >
          <Text style={[styles.abaTexto, abaAtiva === "pendentes" && styles.abaTextoAtivo]}>
            Aguardando Retirada
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.abaBotao, abaAtiva === "historico" && styles.abaBotaoAtiva]}
          onPress={() => setAbaAtiva("historico")}
          activeOpacity={0.8}
        >
          <Text style={[styles.abaTexto, abaAtiva === "historico" && styles.abaTextoAtivo]}>
            Histórico de Entregas
          </Text>
        </TouchableOpacity>
      </View>

      {/* CONTEÚDO PRINCIPAL */}
      {carregando ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color="#227dc3" />
        </View>
      ) : erro ? (
        <View style={styles.vazioBox}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.erroTexto}>{erro}</Text>
          <TouchableOpacity style={styles.retryBotao} onPress={carregarDados}>
            <Text style={styles.retryTexto}>Tentar Novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={encomendasFiltradas}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listaConteudo}
          refreshControl={
            <RefreshControl refreshing={atualizando} onRefresh={onRefresh} colors={["#227dc3"]} />
          }
          ListEmptyComponent={
            <View style={styles.vazioBox}>
              <Ionicons name="cube-outline" size={48} color="#CBD5E1" />
              <Text style={styles.vazioTitulo}>Nenhuma encomenda encontrada</Text>
              <Text style={styles.vazioSubtitulo}>
                {abaAtiva === "pendentes"
                  ? "Você não possui pacotes pendentes de retirada na portaria."
                  : "Nenhum histórico de retiradas registrado."}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F9FC", paddingHorizontal: 16 },
  header: { marginBottom: 16 },
  preTitulo: {
    fontSize: 12,
    color: "#1769A9",
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
  },
  titulo: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#2B2B29" },
  subtitulo: { fontSize: 13, color: "#8D8B84", marginTop: 2 },
  
  abasContainer: {
    flexDirection: "row",
    backgroundColor: "#E2E8F0",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  abaBotao: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  abaBotaoAtiva: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  abaTexto: { fontSize: 13, fontWeight: "600", color: "#64748B" },
  abaTextoAtivo: { color: "#227dc3", fontWeight: "700" },

  listaConteudo: { paddingBottom: 40 },
  sombra: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3.5,
    elevation: 2,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconeBox: { padding: 10, borderRadius: 12 },
  iconePendente: { backgroundColor: "#FFF7E6" },
  iconeEntregue: { backgroundColor: "#E6F9F0" },
  descricao: { fontSize: 15, fontWeight: "600", color: "#2B2B29" },
  codigo: { fontSize: 12, color: "#8D8B84", marginTop: 2 },
  
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgePendente: { backgroundColor: "#FEF3C7" },
  badgeEntregue: { backgroundColor: "#D1FAE5" },
  badgeTexto: { fontSize: 11, fontWeight: "700" },
  badgeTextoPendente: { color: "#D97706" },
  badgeTextoEntregue: { color: "#059669" },

  divisor: { height: 1, backgroundColor: "#F1F5F9", marginVertical: 12 },
  cardFooter: { gap: 6 },
  infoLinha: { flexDirection: "row", alignItems: "center", gap: 6 },
  infoTexto: { fontSize: 12, color: "#64748B" },

  loaderBox: { flex: 1, justifyContent: "center", alignItems: "center" },
  vazioBox: { alignItems: "center", justifyContent: "center", paddingVertical: 40, paddingHorizontal: 20 },
  vazioTitulo: { fontSize: 16, fontWeight: "600", color: "#475569", marginTop: 12 },
  vazioSubtitulo: { fontSize: 13, color: "#94A3B8", textAlign: "center", marginTop: 4 },
  erroTexto: { fontSize: 14, color: "#EF4444", textAlign: "center", marginTop: 12, marginBottom: 16 },
  retryBotao: { backgroundColor: "#227dc3", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  retryTexto: { color: "#FFFFFF", fontWeight: "600" },
});