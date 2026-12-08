import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import { CampoData } from "@/components/CampoData";
import { EspacoComumItem, criarReserva } from "@/services/reservaService";
import { BlocoItem } from "@/services/unidadeService";
import { useTema } from "@/contexts/ThemeContext";
import {
  adicionarDiasBr,
  completarHoraInput,
  dataBrParaIso,
  formatarHoraInput,
  validarDataBr,
  validarHora,
} from "@/utils/formatadores";

const BLOCOS_VAZIOS: BlocoItem[] = [];

interface ModalNovaReservaProps {
  visivel: boolean;
  onFechar: () => void;
  onSucesso: () => void;
  espacos: EspacoComumItem[];
  blocos?: BlocoItem[];
  unidadeFixaId?: string;
}

export function ModalNovaReserva({
  visivel,
  onFechar,
  onSucesso,
  espacos,
  blocos = BLOCOS_VAZIOS,
  unidadeFixaId,
}: ModalNovaReservaProps) {
  const { cores } = useTema();
  const modalFormStyles = useModalFormStyles();
  const [espacoId, setEspacoId] = useState("");
  const [unidadeId, setUnidadeId] = useState("");
  const [dataReserva, setDataReserva] = useState("");
  const [horaInicio, setHoraInicio] = useState("");
  const [horaFim, setHoraFim] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const estavaVisivelRef = useRef(false);

  useEffect(() => {
    if (visivel && !estavaVisivelRef.current) {
      setEspacoId(espacos[0]?.id || "");
      if (unidadeFixaId) {
        setUnidadeId(unidadeFixaId);
      } else {
        const primeiraUnidade = blocos.flatMap((b) => b.unidades)[0];
        setUnidadeId(primeiraUnidade?.id || "");
      }
      setDataReserva("");
      setHoraInicio("");
      setHoraFim("");
      setErro("");
    }
    estavaVisivelRef.current = visivel;
  }, [visivel, espacos, blocos, unidadeFixaId]);

  useEffect(() => {
    if (visivel && !espacoId && espacos.length > 0) {
      setEspacoId(espacos[0].id);
    }
  }, [visivel, espacoId, espacos]);

  async function handleSalvar() {
    if (!espacoId) {
      setErro("Selecione um espaço comum.");
      return;
    }
    const targetUnidadeId = unidadeFixaId || unidadeId;
    if (!targetUnidadeId) {
      setErro("Selecione uma unidade.");
      return;
    }
    if (!validarDataBr(dataReserva)) {
      setErro("Informe uma data válida no formato DD/MM/AAAA.");
      return;
    }
    const horaInicioNormalizada = completarHoraInput(horaInicio);
    const horaFimNormalizada = completarHoraInput(horaFim);
    if (horaInicioNormalizada !== horaInicio) {
      setHoraInicio(horaInicioNormalizada);
    }
    if (horaFimNormalizada !== horaFim) {
      setHoraFim(horaFimNormalizada);
    }

    if (!validarHora(horaInicioNormalizada) || !validarHora(horaFimNormalizada)) {
      setErro("Informe horários válidos no formato HH:MM (Ex: 18:00).");
      return;
    }

    const dataIso = dataBrParaIso(dataReserva);
    const inicioIso = `${dataIso}T${horaInicioNormalizada}:00-03:00`;
    const fimIso = `${dataIso}T${horaFimNormalizada}:00-03:00`;

    try {
      setSalvando(true);
      setErro("");
      await criarReserva({
        espaco_id: espacoId,
        unidade_id: targetUnidadeId,
        inicio: inicioIso,
        fim: fimIso,
      });
      onFechar();
      onSucesso();
    } catch (error: any) {
      setErro(error.message || "Não foi possível agendar a reserva.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ModalBase
      visivel={visivel}
      onFechar={onFechar}
      titulo="Agendar Reserva"
      subtitulo="Escolha o espaço comum, a data e o intervalo de horário"
      icone="calendar-outline"
      erro={erro}
      salvando={salvando}
      textoSalvar="Confirmar Reserva"
      onSalvar={handleSalvar}
    >
      <Text style={modalFormStyles.label}>Espaço Comum *</Text>
      <View style={modalFormStyles.chipsWrap}>
        {espacos.map((e) => (
          <TouchableOpacity
            key={e.id}
            style={[
              modalFormStyles.chipItem,
              espacoId === e.id && modalFormStyles.chipItemAtivo,
            ]}
            onPress={() => {
              setEspacoId(e.id);
              if (erro) setErro("");
            }}
          >
            <Text
              style={[
                modalFormStyles.chipTexto,
                espacoId === e.id && modalFormStyles.chipTextoAtivo,
              ]}
            >
              {e.nome}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {!unidadeFixaId && (
        <>
          <Text style={modalFormStyles.label}>Unidade *</Text>
          <View style={modalFormStyles.chipsCaixa}>
            <ScrollView
              nestedScrollEnabled
              style={modalFormStyles.chipsCaixaScroll}
              contentContainerStyle={modalFormStyles.chipsCaixaGrid}
            >
              {blocos.flatMap((bloco) =>
                bloco.unidades.map((u) => (
                  <TouchableOpacity
                    key={u.id}
                    style={[
                      modalFormStyles.chipItem,
                      unidadeId === u.id && modalFormStyles.chipItemAtivo,
                    ]}
                    onPress={() => {
                      setUnidadeId(u.id);
                      if (erro) setErro("");
                    }}
                  >
                    <Text
                      style={[
                        modalFormStyles.chipTexto,
                        unidadeId === u.id && modalFormStyles.chipTextoAtivo,
                      ]}
                    >
                      {bloco.nome} - {u.numero}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </>
      )}

      <CampoData
        label="Data *"
        value={dataReserva}
        onChangeText={(txt) => {
          setDataReserva(txt);
          if (erro) setErro("");
        }}
      />

      <View style={modalFormStyles.linhaInputs}>
        <View style={{ flex: 1 }}>
          <Text style={modalFormStyles.label}>Hora Inicial (HH:MM) *</Text>
          <TextInput
            style={modalFormStyles.input}
            placeholder="14:00"
            placeholderTextColor={cores.textoTerciario}
            keyboardType="numeric"
            maxLength={5}
            value={horaInicio}
            onChangeText={(txt) => {
              setHoraInicio(formatarHoraInput(txt));
              if (erro) setErro("");
            }}
            onBlur={() => setHoraInicio((atual) => completarHoraInput(atual))}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={modalFormStyles.label}>Término (HH:MM) *</Text>
          <TextInput
            style={modalFormStyles.input}
            placeholder="18:00"
            placeholderTextColor={cores.textoTerciario}
            keyboardType="numeric"
            maxLength={5}
            value={horaFim}
            onChangeText={(txt) => {
              setHoraFim(formatarHoraInput(txt));
              if (erro) setErro("");
            }}
            onBlur={() => setHoraFim((atual) => completarHoraInput(atual))}
          />
        </View>
      </View>
    </ModalBase>
  );
}