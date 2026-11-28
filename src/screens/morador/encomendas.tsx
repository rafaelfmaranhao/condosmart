import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/screens/auth/AuthContext";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { listarMinhasEncomendas, Encomendas } from "@/services/encomendaService";

export default function MoradorEncomendasScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const ehDesktop = Platform.OS === "web" && width >= 768;
  const { cores, ehEscuro } = useTema();
  const styles = useEstilos(criarEstilos);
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
              color={
                isPendente
                  ? ehEscuro
                    ? cores.aviso
                    : "#D39F3E"
                  : ehEscuro
                    ? cores.sucesso
                    : "#10B981"
              }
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
            <Ionicons name="time-outline" size={14} color={cores.textoSuave} />
            <Text style={styles.infoTexto}>Recebido em: {item.data_recebimento}</Text>
          </View>
          {!isPendente && item.data_retirada ? (
            <View style={styles.infoLinha}>
              <Ionicons name="person-outline" size={14} color={cores.textoSuave} />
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
        <View style={styles.headerTexto}>
          <Text style={styles.preTitulo}>PORTARIA E ENTREGAS</Text>
          <Text style={styles.titulo}>Minhas Encomendas</Text>
          <Text style={styles.subtitulo}>Acompanhe as encomendas recebidas na portaria</Text>
        </View>
        {!ehDesktop && <BotaoTema compacto />}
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
          <ActivityIndicator size="large" color={cores.primaria} />
        </View>
      ) : erro ? (
        <View style={styles.vazioBox}>
          <Ionicons name="alert-circle-outline" size={48} color={ehEscuro ? cores.erro : "#EF4444"} />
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
            <RefreshControl
              refreshing={atualizando}
              onRefresh={onRefresh}
              colors={[cores.primaria]}
              tintColor={cores.primaria}
            />
          }
          ListEmptyComponent={
            <View style={styles.vazioBox}>
              <Ionicons name="cube-outline" size={48} color={cores.bordaForte} />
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

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: cores.fundo, paddingHorizontal: 16 },
    header: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
      marginBottom: 16,
    },
    headerTexto: { flex: 1 },
    preTitulo: {
      fontSize: 12,
      color: ehEscuro ? cores.primaria : cores.primariaEscura,
      fontFamily: "Inter_700Bold",
      textTransform: "uppercase",
    },
    titulo: { fontSize: 22, fontFamily: "Inter_700Bold", color: cores.texto },
    subtitulo: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },

    abasContainer: {
      flexDirection: "row",
      backgroundColor: ehEscuro ? cores.abasFundo : "#E2E8F0",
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
      backgroundColor: cores.superficie,
      shadowColor: cores.sombra,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    abaTexto: { fontSize: 13, fontWeight: "600", color: ehEscuro ? cores.textoSuave : "#64748B" },
    abaTextoAtivo: { color: cores.primaria, fontWeight: "700" },

    listaConteudo: { paddingBottom: 40 },
    sombra: {
      shadowColor: cores.sombra,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 3.5,
      elevation: 2,
    },
    card: {
      backgroundColor: cores.superficie,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: ehEscuro ? cores.borda : "#E2E8F0",
    },
    cardHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
    iconeBox: { padding: 10, borderRadius: 12 },
    iconePendente: { backgroundColor: ehEscuro ? cores.avisoFundo : "#FFF7E6" },
    iconeEntregue: { backgroundColor: ehEscuro ? cores.sucessoFundo : "#E6F9F0" },
    descricao: { fontSize: 15, fontWeight: "600", color: cores.texto },
    codigo: { fontSize: 12, color: cores.textoSuave, marginTop: 2 },

    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    badgePendente: { backgroundColor: ehEscuro ? cores.avisoFundo : "#FEF3C7" },
    badgeEntregue: { backgroundColor: ehEscuro ? cores.sucessoFundo : "#D1FAE5" },
    badgeTexto: { fontSize: 11, fontWeight: "700" },
    badgeTextoPendente: { color: ehEscuro ? cores.aviso : "#D97706" },
    badgeTextoEntregue: { color: ehEscuro ? cores.sucesso : "#059669" },

    divisor: { height: 1, backgroundColor: ehEscuro ? cores.bordaSutil : "#F1F5F9", marginVertical: 12 },
    cardFooter: { gap: 6 },
    infoLinha: { flexDirection: "row", alignItems: "center", gap: 6 },
    infoTexto: { fontSize: 12, color: ehEscuro ? cores.textoSuave : "#64748B" },

    loaderBox: { flex: 1, justifyContent: "center", alignItems: "center" },
    vazioBox: { alignItems: "center", justifyContent: "center", paddingVertical: 40, paddingHorizontal: 20 },
    vazioTitulo: { fontSize: 16, fontWeight: "600", color: ehEscuro ? cores.textoSecundario : "#475569", marginTop: 12 },
    vazioSubtitulo: { fontSize: 13, color: ehEscuro ? cores.textoSuave : "#94A3B8", textAlign: "center", marginTop: 4 },
    erroTexto: { fontSize: 14, color: ehEscuro ? cores.erro : "#EF4444", textAlign: "center", marginTop: 12, marginBottom: 16 },
    retryBotao: { backgroundColor: cores.primaria, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
    retryTexto: { color: cores.branco, fontWeight: "600" },
  });