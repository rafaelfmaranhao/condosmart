import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import { vincularMoradorUnidade, UnidadeItem } from "@/services/unidadeService";
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";

interface ModalVincularMoradorProps {
    visivel: boolean;
    onFechar: () => void;
    onSucesso: () => void;
    condominioId: string;
    unidade: UnidadeItem | null;
    nomeBloco?: string;
}

export function ModalVincularMorador({
    visivel,
    onFechar,
    onSucesso,
    condominioId,
    unidade,
    nomeBloco
}: ModalVincularMoradorProps) {
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const modalFormStyles = useModalFormStyles();
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [tipoVinculo, setTipoVinculo] = useState<"morador" | "proprietario">("morador");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);
    const estavaVisivelRef = useRef(false);

    useEffect(() => {
        if (visivel && !estavaVisivelRef.current) {
            setNome("");
            setEmail("");
            setErro("");

            // Sugere o papel que ainda não existe na unidade
            const temProprietario = unidade?.moradores?.some((m) => m.tipo_vinculo === "proprietario");
            const temMorador = unidade?.moradores?.some((m) => m.tipo_vinculo === "morador");

            if (temProprietario && !temMorador) {
                setTipoVinculo("morador");
            } else if (temMorador && !temProprietario) {
                setTipoVinculo("proprietario");
            } else {
                setTipoVinculo("morador");
            }
        }
        estavaVisivelRef.current = visivel;
    }, [visivel, unidade]);

    function handleFechar() {
        setNome("");
        setEmail("");
        setTipoVinculo("morador");
        setErro("");
        onFechar();
    }

    async function handleSalvar() {
        if (!unidade) return;

        if (!nome.trim()) {
            setErro("Por favor, informe o nome completo da pessoa.");
            return;
        }

        if (!email.trim()) {
            setErro("Por favor, informe o e-mail da pessoa.");
            return;
        }

        try {
            setSalvando(true);
            setErro("");
            await vincularMoradorUnidade(condominioId, unidade.id, {
                nome: nome.trim(),
                email: email.trim().toLowerCase(),
                tipo_vinculo: tipoVinculo
            });

            handleFechar();
            onSucesso();
        } catch (error: any) {
            setErro(error.message || "Não foi possível vincular o morador/proprietário.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <ModalBase
            visivel={visivel && !!unidade}
            onFechar={handleFechar}
            titulo="Vincular à Unidade"
            subtitulo={
                unidade
                    ? `Unidade ${unidade.numero}${nomeBloco ? ` • ${nomeBloco}` : ""}`
                    : undefined
            }
            icone="person-add-outline"
            erro={erro}
            salvando={salvando}
            textoSalvar="Confirmar Vínculo"
            onSalvar={handleSalvar}
            maxWidth={440}
        >
            {unidade ? (
                <>
                    {/* Vínculos Já Existentes na Unidade */}
                    {unidade.moradores && unidade.moradores.length > 0 && (
                        <View style={styles.vinculosExistentesContainer}>
                            <Text style={styles.vinculosExistentesTitulo}>
                                Pessoas já vinculadas nesta unidade:
                            </Text>
                            <View style={styles.vinculosExistentesChips}>
                                {unidade.moradores.map((m) => {
                                    const ehProprietario = m.tipo_vinculo === "proprietario";
                                    return (
                                        <View
                                            key={m.vinculo_id}
                                            style={[
                                                styles.vinculoExistenteChip,
                                                ehProprietario ? styles.chipProprietario : styles.chipMorador
                                            ]}
                                        >
                                            <Ionicons
                                                name={ehProprietario ? "key" : "person"}
                                                size={11}
                                                color={
                                                    ehProprietario
                                                        ? cores.roxo
                                                        : ehEscuro
                                                          ? cores.primaria
                                                          : "#0284C7"
                                                }
                                            />
                                            <Text
                                                style={[
                                                    styles.vinculoExistenteChipTexto,
                                                    ehProprietario ? styles.chipProprietarioTexto : styles.chipMoradorTexto
                                                ]}
                                                numberOfLines={1}
                                            >
                                                {m.nome} ({ehProprietario ? "Proprietário" : "Morador"})
                                            </Text>
                                        </View>
                                    );
                                })}
                            </View>
                        </View>
                    )}

                    {/* Tipo de Vínculo */}
                    <Text style={modalFormStyles.label}>Papel na Unidade *</Text>
                    <View style={styles.pillsLinha}>
                        <TouchableOpacity
                            style={[
                                styles.pill,
                                tipoVinculo === "morador" && styles.pillAtivo
                            ]}
                            onPress={() => setTipoVinculo("morador")}
                        >
                            <Ionicons
                                name="person-outline"
                                size={15}
                                color={tipoVinculo === "morador" ? cores.branco : cores.textoSecundario}
                            />
                            <Text style={[
                                styles.pillTexto,
                                tipoVinculo === "morador" && styles.pillTextoAtivo
                            ]}>
                                Morador
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.pill,
                                tipoVinculo === "proprietario" && styles.pillAtivo
                            ]}
                            onPress={() => setTipoVinculo("proprietario")}
                        >
                            <Ionicons
                                name="key-outline"
                                size={15}
                                color={tipoVinculo === "proprietario" ? cores.branco : cores.textoSecundario}
                            />
                            <Text style={[
                                styles.pillTexto,
                                tipoVinculo === "proprietario" && styles.pillTextoAtivo
                            ]}>
                                Proprietário
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Nome */}
                    <Text style={modalFormStyles.label}>Nome Completo *</Text>
                    <TextInput
                        style={[modalFormStyles.input, erro ? modalFormStyles.inputErro : null]}
                        placeholder="Ex.: Carlos Alberto"
                        placeholderTextColor={cores.textoTerciario}
                        value={nome}
                        onChangeText={(txt) => {
                            setNome(txt);
                            if (erro) setErro("");
                        }}
                    />

                    {/* E-mail */}
                    <Text style={modalFormStyles.label}>E-mail *</Text>
                    <TextInput
                        style={[modalFormStyles.input, erro ? modalFormStyles.inputErro : null]}
                        placeholder="Ex.: carlos@email.com"
                        placeholderTextColor={cores.textoTerciario}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={(txt) => {
                            setEmail(txt);
                            if (erro) setErro("");
                        }}
                    />
                </>
            ) : null}
        </ModalBase>
    );
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    return StyleSheet.create({
        pillsLinha: {
            flexDirection: "row",
            gap: 10,
            marginBottom: 16,
        },
        pill: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: ehEscuro ? cores.chipFundo : "#F2F2F2",
            paddingVertical: 10,
            borderRadius: 10,
            gap: 6,
        },
        pillAtivo: {
            backgroundColor: cores.primaria,
        },
        pillTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.textoSecundario,
        },
        pillTextoAtivo: {
            color: cores.branco,
        },
        vinculosExistentesContainer: {
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.borda : "#E2E8F0",
            borderRadius: 10,
            padding: 10,
            marginBottom: 14,
        },
        vinculosExistentesTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: ehEscuro ? cores.textoSuave : "#64748B",
            marginBottom: 6,
        },
        vinculosExistentesChips: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 6,
        },
        vinculoExistenteChip: {
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 6,
            gap: 4,
        },
        chipProprietario: {
            backgroundColor: cores.roxoFundo,
            borderWidth: 1,
            borderColor: cores.roxoBorda,
        },
        chipMorador: {
            backgroundColor: cores.primariaFundo,
            borderWidth: 1,
            borderColor: ehEscuro ? cores.primariaBorda : "#BAE6FD",
        },
        vinculoExistenteChipTexto: {
            fontFamily: "Inter_500Medium",
            fontSize: 11,
        },
        chipProprietarioTexto: {
            color: cores.roxo,
        },
        chipMoradorTexto: {
            color: ehEscuro ? cores.primaria : "#0284C7",
        },
    });
}
