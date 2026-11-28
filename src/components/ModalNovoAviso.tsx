import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { criarAviso } from "@/services/avisoService";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import { useTema } from "@/contexts/ThemeContext";

interface ModalAvisoComponentProps {
  visivel: boolean;
  condominioId: string;
  onFechar: () => void;
  onSucesso: () => void;
}

export default function ModalAvisoComponent({
  visivel,
  condominioId,
  onFechar,
  onSucesso,
}: ModalAvisoComponentProps) {
  const { cores } = useTema();
  const modalFormStyles = useModalFormStyles();
  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const destinatarios = 'Todos os moradores';

  const resetFormulario = () => {
    setTitulo('');
    setConteudo('');
    setErro(null);
  };

  const handleFechar = () => {
    resetFormulario();
    onFechar();
  };

  async function handlePublicarAviso() {
    setErro(null);

    if (!condominioId || condominioId === 'undefined') {
      setErro('Sessão inválida: não foi possível identificar o condomínio.');
      return;
    }

    if (!titulo.trim() || !conteudo.trim()) {
      setErro('Por favor, preencha o título e o conteúdo do aviso.');
      return;
    }

    try {
      setCarregando(true);
      await criarAviso({
        titulo: titulo.trim(),
        conteudo: conteudo.trim(),
        condominio_id: condominioId,
        prioridade: 'normal',
      });

      resetFormulario();
      if (onSucesso) onSucesso();
      if (onFechar) onFechar();
    } catch (error: any) {
      setErro(error.message || 'Não foi possível publicar o aviso.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ModalBase
      visivel={visivel}
      onFechar={handleFechar}
      titulo="Novo aviso"
      subtitulo="Compartilhe uma informação com os moradores"
      icone="megaphone-outline"
      corDestaque={cores.primaria}
      salvando={carregando}
      textoSalvar="Publicar aviso"
      textoCancelar="Cancelar"
      onSalvar={handlePublicarAviso}
      erro={erro}
      maxWidth={480}
    >
      {/* Título */}
      <Text style={modalFormStyles.label}>Título *</Text>
      <TextInput
        style={modalFormStyles.input}
        placeholder="Ex.: Manutenção na caixa d'água"
        placeholderTextColor={cores.textoTerciario}
        value={titulo}
        onChangeText={setTitulo}
        editable={!carregando}
      />

      
      <Text style={modalFormStyles.label}>Conteúdo *</Text>
      <TextInput
        style={[modalFormStyles.input, { height: 110, textAlignVertical: 'top' }]}
        placeholder="Escreva os detalhes do aviso..."
        placeholderTextColor={cores.textoTerciario}
        value={conteudo}
        onChangeText={setConteudo}
        multiline
        editable={!carregando}
      />

      
      <Text style={modalFormStyles.label}>Destinatários</Text>
      <TouchableOpacity 
        style={[modalFormStyles.input, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]} 
        activeOpacity={0.7}
      >
        <Text style={{ fontSize: 13.5, color: cores.texto }}>{destinatarios}</Text>
        <Ionicons name="chevron-down" size={18} color={cores.textoSuave} />
      </TouchableOpacity>
    </ModalBase>
  );
}