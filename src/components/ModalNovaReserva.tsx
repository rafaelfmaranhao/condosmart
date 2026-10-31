import React, { useState, useEffect } from "react";
import { View, Text, TextInput, ScrollView, TouchableOpacity } from "react-native";
import { ModalBase, modalFormStyles } from "./ModalBase";
import { EspacoComumItem, criarReserva } from "@/services/reservaService";
import { BlocoItem } from "@/services/unidadeService";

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
    blocos = [],
    unidadeFixaId,
}: ModalNovaReservaProps) {
    const [espacoId, setEspacoId] = useState("");
    const [unidadeId, setUnidadeId] = useState("");
    const [dataReserva, setDataReserva] = useState("");
    const [horaInicio, setHoraInicio] = useState("14:00");
    const [horaFim, setHoraFim] = useState("18:00");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (visivel) {
            const amanha = new Date();
            amanha.setDate(amanha.getDate() + 1);
            const ano = amanha.getFullYear();
            const mes = String(amanha.getMonth() + 1).padStart(2, "0");
            const dia = String(amanha.getDate()).padStart(2, "0");

            setEspacoId(espacos[0]?.id || "");
            if (unidadeFixaId) {
                setUnidadeId(unidadeFixaId);
            } else {
                const primeiraUnidade = blocos.flatMap((b) => b.unidades)[0];
                setUnidadeId(primeiraUnidade?.id || "");
            }
            setDataReserva(`${ano}-${mes}-${dia}`);
            setHoraInicio("14:00");
            setHoraFim("18:00");
            setErro("");
        }
    }, [visivel, espacos, blocos, unidadeFixaId]);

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
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dataReserva.trim())) {
            setErro("Informe a data no formato AAAA-MM-DD.");
            return;
        }
        if (!/^\d{2}:\d{2}$/.test(horaInicio.trim()) || !/^\d{2}:\d{2}$/.test(horaFim.trim())) {
            setErro("Informe os horários no formato HH:MM.");
            return;
        }

        const inicioIso = `${dataReserva.trim()}T${horaInicio.trim()}:00-03:00`;
        const fimIso = `${dataReserva.trim()}T${horaFim.trim()}:00-03:00`;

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
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={modalFormStyles.chipsScroll}
            >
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
            </ScrollView>

            {!unidadeFixaId && (
                <>
                    <Text style={modalFormStyles.label}>Unidade *</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={modalFormStyles.chipsScroll}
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
                                        {bloco.nome} - Ap {u.numero}
                                    </Text>
                                </TouchableOpacity>
                            ))
                        )}
                    </ScrollView>
                </>
            )}

            <Text style={modalFormStyles.label}>Data (AAAA-MM-DD) *</Text>
            <TextInput
                style={modalFormStyles.input}
                placeholder="2026-11-15"
                placeholderTextColor="#9C9A94"
                value={dataReserva}
                onChangeText={(txt) => {
                    setDataReserva(txt);
                    if (erro) setErro("");
                }}
            />

            <View style={modalFormStyles.linhaInputs}>
                <View style={{ flex: 1 }}>
                    <Text style={modalFormStyles.label}>Início (HH:MM) *</Text>
                    <TextInput
                        style={modalFormStyles.input}
                        placeholder="14:00"
                        placeholderTextColor="#9C9A94"
                        value={horaInicio}
                        onChangeText={(txt) => {
                            setHoraInicio(txt);
                            if (erro) setErro("");
                        }}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={modalFormStyles.label}>Término (HH:MM) *</Text>
                    <TextInput
                        style={modalFormStyles.input}
                        placeholder="18:00"
                        placeholderTextColor="#9C9A94"
                        value={horaFim}
                        onChangeText={(txt) => {
                            setHoraFim(txt);
                            if (erro) setErro("");
                        }}
                    />
                </View>
            </View>
        </ModalBase>
    );
}

