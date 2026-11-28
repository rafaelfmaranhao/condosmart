import React, { useState, useEffect } from "react";
import {
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import {
  CategoriaOcorrencia,
  criarOcorrencia,
} from "@/services/ocorrenciaService";
import { useTema } from "@/contexts/ThemeContext";

interface ModalNovaOcorrenciaProps {
  visivel: boolean;
  onFechar: () => void;
  onSucesso: () => void;
  condominioId: string;
  unidadeId?: string;
}

const CATEGORIAS: { id: CategoriaOcorrencia; label: string }[] = [
  { id: "manutencao", label: "Manutenção" },
  { id: "barulho", label: "Barulho" },
  { id: "limpeza", label: "Limpeza" },
  { id: "seguranca", label: "Segurança" },
  { id: "geral", label: "Geral / Sugestão" },
];

export function ModalNovaOcorrencia({
  visivel,
  onFechar,
  onSucesso,
  condominioId,
  unidadeId,
}: ModalNovaOcorrenciaProps) {
  const { cores } = useTema();
  const modalFormStyles = useModalFormStyles();
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState<CategoriaOcorrencia>("geral");
  const [descricao, setDescricao] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (visivel) {
      setTitulo("");
      setCategoria("geral");
      setDescricao("");
      setErro("");
    }
  }, [visivel]);

  async function handleSalvar() {
    if (!titulo.trim()) {
      setErro("Informe um título resumido para a reclamação.");
      return;
    }
    if (descricao.trim().length < 5) {
      setErro("Descreva o ocorrido com pelo menos 5 caracteres.");
      return;
    }

    try {
      setSalvando(true);
      setErro("");
      await criarOcorrencia({
        condominio_id: condominioId,
        unidade_id: unidadeId,
        titulo: titulo.trim(),
        categoria,
        descricao: descricao.trim(),
      });
      onFechar();
      onSucesso();
    } catch (error: any) {
      setErro(error.message || "Não foi possível registrar a reclamação.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ModalBase
      visivel={visivel}
      onFechar={onFechar}
      titulo="Abrir Reclamação"
      subtitulo="Envie uma ocorrência ou solicitação diretamente para a administração"
      icone="chatbox-ellipses-outline"
      erro={erro}
      salvando={salvando}
      textoSalvar="Enviar Reclamação"
      onSalvar={handleSalvar}
    >
      <Text style={modalFormStyles.label}>Categoria *</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={modalFormStyles.chipsScroll}
      >
        {CATEGORIAS.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              modalFormStyles.chipItem,
              categoria === cat.id && modalFormStyles.chipItemAtivo,
            ]}
            onPress={() => setCategoria(cat.id)}
          >
            <Text
              style={[
                modalFormStyles.chipTexto,
                categoria === cat.id && modalFormStyles.chipTextoAtivo,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={modalFormStyles.label}>Assunto / Título *</Text>
      <TextInput
        style={modalFormStyles.input}
        placeholder="Ex: Lâmpada queimada no corredor do 2º andar"
        placeholderTextColor={cores.textoTerciario}
        value={titulo}
        onChangeText={(txt) => {
          setTitulo(txt);
          if (erro) setErro("");
        }}
      />

      <Text style={modalFormStyles.label}>Descrição Detalhada *</Text>
      <TextInput
        style={[modalFormStyles.input, styles.textArea]}
        placeholder="Explique o que aconteceu, local exato e horário..."
        placeholderTextColor={cores.textoTerciario}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        value={descricao}
        onChangeText={(txt) => {
          setDescricao(txt);
          if (erro) setErro("");
        }}
      />
    </ModalBase>
  );
}

const styles = StyleSheet.create({
  textArea: {
    minHeight: 100,
    paddingTop: 12,
  },
});
