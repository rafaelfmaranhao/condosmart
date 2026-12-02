import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/screens/auth/AuthContext";
import { ModalCadastrarPorteiro } from "@/components/modals/ModalCadastrarPorteiro";
import { BotaoTema } from "@/components/SeletorTema";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { listarPorteiro, PorteiroItem } from "@/services/porteiroService";
import { RegistroAcessComponent } from "@/components/RegistroAcessos";
import { portariaService, AcessoItem, EncomendaPendenteItem } from "@/services/portariaOperacaoService";
import { listarAviso } from "@/services/avisoService";

export function PortariaSindicoScreen() {
  const insets = useSafeAreaInsets();
  const { usuario } = useAuth();
  const { cores, ehEscuro } = useTema();
  const styles = useEstilos(criarEstilos);
  const { width } = useWindowDimensions();
  const ehDesktop = Platform.OS === "web" && width >= 768;
  const condominioId = usuario?.condominioId || "";

  const [modalVisivel, setModalVisivel] = useState(false);
  
  const [porteiros, setPorteiros] = useState<PorteiroItem[]>([]);
  const [carregandoPorteiros, setCarregandoPorteiros] = useState(false);

  const [acessos, setAcessos] = useState<AcessoItem[]>([]);
  const [carregandoAcessos, setCarregandoAcessos] = useState(false);

  const [encomendas, setEncomendas] = useState<EncomendaPendenteItem[]>([]);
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
      const listarAcessos = await portariaService.listarAcessosRecentes(condominioId);
      setAcessos(listarAcessos);
    }catch(e){
      console.log('Erro ao carregar acessos:', e)
    }finally{
      setCarregandoAcessos(false)
    }

    try{
      setCarregandoEncomendas(true)
      const listarEncomendas = await portariaService.listarEncomendasPendentes(condominioId);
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
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.preTitulo}>PORTARIA AGORA</Text>
            <Text style={styles.titulo}>Controle de Acessos</Text>
          </View>

          <View style={styles.headerAcoes}>
            <TouchableOpacity
              style={styles.botaoAddPorteiro}
              onPress={() => setModalVisivel(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="person-add" size={16} color={cores.branco} />
              <Text style={styles.botaoAddPorteiroTexto}>+ Porteiro</Text>
            </TouchableOpacity>
            {!ehDesktop && <BotaoTema compacto />}
          </View>
        </View>
        <Text style={styles.subtitulo}>
          Monitore acessos, encomendas e equipe de portaria
        </Text>
      </View>

      {/* CARD COLABORADORES DA PORTARIA */}
      <View style={[styles.boxColaborador, styles.sombra]}>
        <View style={styles.colaboradorHeader}>
          <View style={styles.iconeColaboradorContainer}>
            <Ionicons name="shield-checkmark" size={20} color={cores.branco} />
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
          <ActivityIndicator color={cores.branco} style={{ marginTop: 10 }} />
        ) : (
          <View style={styles.listaPorteirosPills}>
            {porteiros.map((p) => (
              <View key={p.vinculo_id} style={styles.pillPorteiro}>
                <Ionicons
                  name="person-circle-outline"
                  size={16}
                  color={cores.branco}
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
            <Ionicons
              name="cube-outline"
              size={20}
              color={ehEscuro ? cores.aviso : "#d39f3e"}
            />
          </View>
          <Text style={styles.tituloEncomendas}>Encomendas Pendentes</Text>
        </View>

        <View style={styles.pendenciasLista}>
          {carregandoEncomendas? (
            <ActivityIndicator
              color={ehEscuro ? cores.aviso : "#d39f3e"}
              style={{marginVertical: 14}}
            />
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

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: cores.fundo },
    conteudo: { padding: 16, paddingBottom: 40 },
    sombra: {
      elevation: 2,
      shadowColor: cores.sombra,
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
      gap: 10,
    },
    headerAcoes: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    preTitulo: {
      fontSize: 12,
      color: ehEscuro ? cores.primaria : cores.primariaEscura,
      fontFamily: "Inter_700Bold",
      textTransform: "uppercase",
    },
    titulo: {
      fontFamily: "Inter_700Bold",
      fontSize: 22,
      color: cores.texto,
    },
    subtitulo: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },
    botaoAddPorteiro: {
      backgroundColor: cores.primaria,
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
    },
    botaoAddPorteiroTexto: { color: cores.branco, fontFamily: "Inter_600SemiBold", fontSize: 13 },
    boxColaborador: {
      backgroundColor: ehEscuro ? "#173A61" : cores.primariaEscura,
      borderWidth: ehEscuro ? 1 : 0,
      borderColor: cores.primariaBorda,
      borderRadius: 16,
      padding: 16,
      marginBottom: 20,
    },
    colaboradorHeader: { flexDirection: "row", alignItems: "center", gap: 14 },
    iconeColaboradorContainer: {
      backgroundColor: ehEscuro ? cores.primariaEscura : cores.primaria,
      padding: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: ehEscuro ? cores.primaria : "#3a8ecc",
    },
    colaboradorLabel: { color: ehEscuro ? cores.primariaTextoSuave : "#9cc7e7", fontSize: 12 },
    boxFontColaborador: {
      color: cores.branco,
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
    pillPorteiroTexto: { color: cores.branco, fontSize: 12, fontFamily: "Inter_500Medium" },
    boxPendencias: {
      backgroundColor: ehEscuro ? cores.avisoFundo : "#ffefd1",
      borderWidth: 1,
      borderColor: ehEscuro ? cores.avisoBorda : "#f5d38c",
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
      backgroundColor: ehEscuro ? "rgba(251, 191, 36, 0.18)" : "#ffdb98",
      padding: 8,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: ehEscuro ? cores.avisoBorda : "#d39f3e",
    },
    tituloEncomendas: {
      fontFamily: "Inter_700Bold",
      color: ehEscuro ? cores.aviso : "#d39f3e",
      fontSize: 16,
    },
    pendenciasLista: {
      backgroundColor: ehEscuro ? "rgba(15, 23, 42, 0.45)" : "rgba(255, 255, 255, 0.5)",
      borderRadius: 12,
      paddingHorizontal: 12,
    },
    itemEncomenda: { paddingVertical: 10 },
    itemDivisor: { borderBottomWidth: 1, borderBottomColor: ehEscuro ? cores.avisoBorda : "#f5d38c" },
    aptoEncomendas: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: cores.texto },
    dataEncomendas: { fontSize: 12, color: cores.textoSuave, marginTop: 2 },
    textoVazioEncomendas: {
      fontSize: 13,
      color: cores.textoSuave,
      textAlign: "center",
      marginVertical: 14,
    },
  });