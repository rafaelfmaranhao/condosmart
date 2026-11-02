import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/screens/auth/AuthContext";
import { ModalCadastrarPorteiro } from "@/components/ModalCadastrarPorteiro";
import { listarPorteiro, PorteiroItem } from "@/services/porteiroService";
import { RegistroAcessComponent } from "@/components/RegistroAcessos";
import { obterAcessosRecentes, obterEncomentasPendentes, AcessoItem, EncomendaItem } from "@/services/portariaOperacaoService";
import { listarAviso } from "@/services/avisoService";

export function PortariaSindicoScreen() {
  const insets = useSafeAreaInsets();
  const { usuario } = useAuth();
  const condominioId = usuario?.condominioId || "";

  const [modalVisivel, setModalVisivel] = useState(false);
  
  const [porteiros, setPorteiros] = useState<PorteiroItem[]>([]);
  const [carregandoPorteiros, setCarregandoPorteiros] = useState(false);

  const [acessos, setAcessos] = useState<AcessoItem[]>([]);
  const [carregandoAcessos, setCarregandoAcessos] = useState(false);

  const [encomendas, setEncomendas] = useState<EncomendaItem[]>([]);
  const [carregandoEncomendas, setCarregandoEncomendas] = useState(false);

  const carregarPorteiros = async () => {
    if (!condominioId) return;
    try {
      setCarregandoPorteiros(true);
      const lista = await listarPorteiro(condominioId);
      setPorteiros(lista);
    } catch (e) {
      console.log("Erro ao carregar porteiros:", e);
    } finally {
      setCarregandoPorteiros(false);
    }
  };

  const carregandoDadosOperaca = async() =>{
    if(!condominioId) return;
    try{
      setCarregandoAcessos(true);
      const listarAcessos = await obterAcessosRecentes(condominioId);
      setAcessos(listarAcessos);
    }catch(e){
      console.log('Erro ao carregar acessos:', e)
    }finally{
      setCarregandoAcessos(false)
    }

    try{
      setCarregandoEncomendas(true)
      const listarEncomendas = await obterEncomentasPendentes(condominioId);
      setEncomendas(listarEncomendas)
    }catch(e){
      console.log('Erro ao carregar encomendas', e)
    }finally{
      setCarregandoEncomendas(false)
    }
  }

  useEffect(()=>{
    carregarPorteiros();
    carregandoDadosOperaca()
  },[condominioId])

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + 12 }]}
    >
      {/* HEADER DA TELA */}
      <View style={styles.header}>
        <View style={styles.headerLinhaSuperior}>
          <View>
            <Text style={styles.preTitulo}>PORTARIA AGORA</Text>
            <Text style={styles.titulo}>Controle de Acessos</Text>
          </View>

          <TouchableOpacity
            style={styles.botaoAddPorteiro}
            onPress={() => setModalVisivel(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="person-add" size={16} color="#FFFFFF" />
            <Text style={styles.botaoAddPorteiroTexto}>+ Porteiro</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitulo}>
          Monitore acessos, encomendas e equipe de portaria
        </Text>
      </View>

      {/* CARD COLABORADORES DA PORTARIA */}
      <View style={[styles.boxColaborador, styles.sombra]}>
        <View style={styles.colaboradorHeader}>
          <View style={styles.iconeColaboradorContainer}>
            <Ionicons name="shield-checkmark" size={20} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.colaboradorLabel}>Equipe de Portaria</Text>
            <Text style={styles.boxFontColaborador}>
              {porteiros.length > 0
                ? `${porteiros.length} Porteiro(s) Cadastrado(s)`
                : "Nenhum porteiro cadastrado"}
            </Text>
          </View>
        </View>

        {carregandoPorteiros ? (
          <ActivityIndicator color="#FFFFFF" style={{ marginTop: 10 }} />
        ) : (
          <View style={styles.listaPorteirosPills}>
            {porteiros.map((p) => (
              <View key={p.vinculo_id} style={styles.pillPorteiro}>
                <Ionicons
                  name="person-circle-outline"
                  size={16}
                  color="#FFFFFF"
                />
                <Text style={styles.pillPorteiroTexto}>{p.nome}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* REGISTRO DE ACESSOS */}
      <RegistroAcessComponent acessos={acessos} carregando={carregandoAcessos} />

      {/* CARD PENDÊNCIAS DE ENCOMENDAS */}
      <View style={[styles.boxPendencias, styles.sombra]}>
        <View style={styles.pendenciasHeader}>
          <View style={styles.iconePendenciasContainer}>
            <Ionicons name="cube-outline" size={20} color="#d39f3e" />
          </View>
          <Text style={styles.tituloEncomendas}>Encomendas Pendentes</Text>
        </View>

        <View style={styles.pendenciasLista}>
          {carregandoEncomendas? (
            <ActivityIndicator color="#d39f3e" style={{marginVertical: 14}} />
          ): encomendas.length === 0?(
            <Text style={styles.textoVazioEncomendas}>Sem encomendas pendentes.</Text>
          ):(
            encomendas.map((p, index)=>(
              <View key={p.id} style={[styles.itemEncomenda, index < encomendas.length - 1 && styles.itemDivisor]}>
                <Text style={styles.aptoEncomendas}>
                  Apto {p.unidade_numero} - {p.descricao}
                </Text>
                <Text style={styles.dataEncomendas}>
                  Aguardando retirada desde {p.data_recebimento}
                </Text>
              </View>
            ))
          )}
        </View>
      </View>

      {/* MODAL DE CADASTRO DE PORTEIRO */}
      <ModalCadastrarPorteiro
        visivel={modalVisivel}
        condominioId={condominioId}
        onFechar={() => setModalVisivel(false)}
        onSucesso={carregarPorteiros}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F9FC" },
  conteudo: { padding: 16, paddingBottom: 40 },
  sombra: {
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3.5,
  },
  header: { marginBottom: 20 },
  headerLinhaSuperior: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  preTitulo: {
    fontSize: 12,
    color: "#1769A9",
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
  },
  titulo: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#2B2B29",
  },
  subtitulo: { fontSize: 13, color: "#8D8B84", marginTop: 2 },
  botaoAddPorteiro: {
    backgroundColor: "#227dc3",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  botaoAddPorteiroTexto: { color: "#FFFFFF", fontWeight: "600", fontSize: 13 },
  boxColaborador: {
    backgroundColor: "#1769A9",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  colaboradorHeader: { flexDirection: "row", alignItems: "center", gap: 14 },
  iconeColaboradorContainer: {
    backgroundColor: "#227dc3",
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3a8ecc",
  },
  colaboradorLabel: { color: "#9cc7e7", fontSize: 12 },
  boxFontColaborador: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  listaPorteirosPills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.15)",
  },
  pillPorteiro: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  pillPorteiroTexto: { color: "#FFFFFF", fontSize: 12, fontWeight: "500" },
  boxPendencias: {
    backgroundColor: "#ffefd1",
    borderWidth: 1,
    borderColor: "#f5d38c",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  pendenciasHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  iconePendenciasContainer: {
    backgroundColor: "#ffdb98",
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d39f3e",
  },
  tituloEncomendas: {
    fontFamily: "Inter_700Bold",
    color: "#d39f3e",
    fontSize: 16,
  },
  pendenciasLista: {
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  itemEncomenda: { paddingVertical: 10 },
  itemDivisor: { borderBottomWidth: 1, borderBottomColor: "#f5d38c" },
  aptoEncomendas: { fontSize: 14, fontWeight: "600", color: "#2B2B29" },
  dataEncomendas: { fontSize: 12, color: "#8D8B84", marginTop: 2 },
  textoVazioEncomendas: {
    fontSize: 13,
    color: "#8D8B84",
    textAlign: "center",
    marginVertical: 14,
  },
});