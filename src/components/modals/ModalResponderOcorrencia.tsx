import React, { useEffect, useRef, useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import {
    OcorrenciaItem,
    ROTULO_CATEGORIA_OCORRENCIA,
    StatusOcorrencia,
    responderOcorrencia,
} from "@/services/ocorrenciaService";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

interface ModalResponderOcorrenciaProps {
    visivel: boolean;
    ocorrencia: OcorrenciaItem | null;
    onFechar: () => void;
    onSucesso: () => void;
}

const OPCOES_STATUS: {
    id: StatusOcorrencia;
    label: string;
    icone: keyof typeof Ionicons.glyphMap;
}[] = [
    { id: "aberta", label: "Aberta", icone: "alert-circle-outline" },
    { id: "em_analise", label: "Em Análise", icone: "time-outline" },
    { id: "resolvida", label: "Resolvida", icone: "checkmark-circle-outline" },
    { id: "arquivada", label: "Arquivada", icone: "archive-outline" },
];

function formatarDataHora(dataString?: string | null) {
    if (!dataString) return "";
    try {
        return new Date(dataString).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch {
        return "";
    }
}

export function ModalResponderOcorrencia({
    visivel,
    ocorrencia,
    onFechar,
    onSucesso,
}: ModalResponderOcorrenciaProps) {
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const modalFormStyles = useModalFormStyles();

    const [status, setStatus] = useState<StatusOcorrencia>("em_analise");
    const [resposta, setResposta] = useState("");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);
    const idInicializadoRef = useRef<string | null>(null);

    useEffect(() => {
        if (visivel && ocorrencia) {
            if (idInicializadoRef.current !== ocorrencia.id) {
                setStatus(ocorrencia.status);
                setResposta(ocorrencia.resposta_sindico || "");
                setErro("");
                idInicializadoRef.current = ocorrencia.id;
            }
        } else {
            idInicializadoRef.current = null;
        }
    }, [visivel, ocorrencia]);

    if (!ocorrencia) return null;

    function handleFechar() {
        if (salvando) return;
        setErro("");
        onFechar();
    }

    async function handleSalvar() {
        if (!ocorrencia) return;

        try {
            setSalvando(true);
            setErro("");
            await responderOcorrencia(ocorrencia.id, {
                status,
                resposta_sindico: resposta.trim(),
            });
            onSucesso();
            onFechar();
        } catch (error: any) {
            setErro(error?.message || "Não foi possível atualizar a reclamação.");
        } finally {
            setSalvando(false);
        }
    }

    const origemTexto = [
        ocorrencia.autor_nome || "Morador",
        ocorrencia.unidade
            ? `${ocorrencia.bloco ? `${ocorrencia.bloco} • ` : ""}Unid. ${ocorrencia.unidade}`
            : null,
    ]
        .filter(Boolean)
        .join(" — ");

    return (
        <ModalBase
            visivel={visivel}
            onFechar={handleFechar}
            titulo={ocorrencia.titulo}
            subtitulo={origemTexto}
            icone="chatbox-ellipses-outline"
            corDestaque={ehEscuro ? cores.aviso : "#D39F3E"}
            corIconeFundo={ehEscuro ? cores.avisoFundo : "#FFF7E6"}
            erro={erro}
            salvando={salvando}
            textoSalvar="Salvar Atualização"
            onSalvar={handleSalvar}
            maxWidth={480}
        >
            <View style={styles.metaLinha}>
                <View style={styles.categoriaPill}>
                    <Text style={styles.categoriaPillTexto}>
                        {ROTULO_CATEGORIA_OCORRENCIA[ocorrencia.categoria] || ocorrencia.categoria}
                    </Text>
                </View>
                <Text style={styles.dataTexto}>
                    {formatarDataHora(ocorrencia.criado_em)}
                </Text>
            </View>

            <View style={styles.descricaoBox}>
                <Text style={styles.descricaoTexto}>{ocorrencia.descricao}</Text>
            </View>

            <Text style={modalFormStyles.label}>Status da Ocorrência *</Text>
            <View style={styles.statusGrid}>
                {OPCOES_STATUS.map((op) => {
                    const ativo = status === op.id;
                    return (
                        <TouchableOpacity
                            key={op.id}
                            style={[styles.statusBtn, ativo && styles.statusBtnAtivo]}
                            onPress={() => {
                                setStatus(op.id);
                                if (erro) setErro("");
                            }}
                            disabled={salvando}
                            activeOpacity={0.75}
                        >
                            <Ionicons
                                name={op.icone}
                                size={15}
                                color={ativo ? cores.branco : cores.textoSecundario}
                            />
                            <Text
                                style={[
                                    styles.statusBtnTexto,
                                    ativo && styles.statusBtnTextoAtivo,
                                ]}
                            >
                                {op.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <Text style={modalFormStyles.label}>Resposta da Administração (opcional)</Text>
            <TextInput
                style={[modalFormStyles.input, styles.textArea]}
                placeholder="Informe as providências tomadas ou retorno ao morador..."
                placeholderTextColor={cores.textoTerciario}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={resposta}
                onChangeText={setResposta}
                editable={!salvando}
            />
        </ModalBase>
    );
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    return StyleSheet.create({
        metaLinha: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 10,
        },
        categoriaPill: {
            backgroundColor: cores.primariaFundo,
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 8,
        },
        categoriaPillTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.primaria,
        },
        dataTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
        },
        descricaoBox: {
            backgroundColor: ehEscuro ? cores.superficieSecundaria : "#F7F9FC",
            borderWidth: 1,
            borderColor: cores.bordaSutil,
            borderRadius: 10,
            padding: 12,
            marginBottom: 16,
        },
        descricaoTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            color: cores.texto,
            lineHeight: 20,
        },
        statusGrid: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 16,
        },
        statusBtn: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 9,
            borderRadius: 10,
            backgroundColor: cores.chipFundo,
            borderWidth: 1,
            borderColor: cores.bordaForte,
        },
        statusBtnAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        statusBtnTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSecundario,
        },
        statusBtnTextoAtivo: {
            color: cores.branco,
        },
        textArea: {
            minHeight: 96,
            paddingTop: 11,
        },
    });
}
