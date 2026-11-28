import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    Modal,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
    const insets = useSafeAreaInsets();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [tipoVinculo, setTipoVinculo] = useState<"morador" | "proprietario">("morador");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (visivel) {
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

    if (!unidade) return null;

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visivel}
            onRequestClose={handleFechar}
        >
            <View style={styles.overlay}>
                <View style={[styles.card, { marginTop: insets.top + 20 }]}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerIcone}>
                            <Ionicons name="person-add-outline" size={20} color={cores.primaria} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.titulo}>Vincular à Unidade</Text>
                            <Text style={styles.subtitulo}>
                                Unidade {unidade.numero} {nomeBloco ? `• ${nomeBloco}` : ""}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={handleFechar} style={styles.botaoFechar}>
                            <Ionicons name="close" size={20} color={cores.textoSuave} />
                        </TouchableOpacity>
                    </View>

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
                    <Text style={styles.label}>Papel na Unidade *</Text>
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
                    <Text style={styles.label}>Nome Completo *</Text>
                    <TextInput
                        style={[styles.input, erro ? styles.inputErro : null]}
                        placeholder="Ex.: Carlos Alberto"
                        placeholderTextColor={cores.textoTerciario}
                        value={nome}
                        onChangeText={(txt) => {
                            setNome(txt);
                            if (erro) setErro("");
                        }}
                    />

                    {/* E-mail */}
                    <Text style={styles.label}>E-mail *</Text>
                    <TextInput
                        style={[styles.input, erro ? styles.inputErro : null]}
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

                    {/* Mensagem de Erro Inline */}
                    {erro ? (
                        <View style={styles.erroContainer}>
                            <Ionicons name="alert-circle" size={16} color={cores.erro} />
                            <Text style={styles.erroTexto}>{erro}</Text>
                        </View>
                    ) : null}

                    {/* Ações */}
                    <View style={styles.botoesLinha}>
                        <TouchableOpacity 
                            style={styles.botaoCancelar} 
                            onPress={handleFechar}
                            disabled={salvando}
                        >
                            <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.botaoSalvar, salvando && { opacity: 0.7 }]}
                            onPress={handleSalvar}
                            disabled={salvando}
                            activeOpacity={0.8}
                        >
                            {salvando ? (
                                <ActivityIndicator color={cores.branco} size="small" />
                            ) : (
                                <Text style={styles.botaoSalvarTexto}>Confirmar Vínculo</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    return StyleSheet.create({
        overlay: {
            flex: 1,
            backgroundColor: cores.overlay,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 16,
        },
        card: {
            width: "100%",
            maxWidth: 440,
            backgroundColor: cores.superficie,
            borderRadius: 20,
            padding: 22,
            borderWidth: 1,
            borderColor: cores.borda,
            elevation: 8,
        },
        header: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginBottom: 18,
        },
        headerIcone: {
            width: 38,
            height: 38,
            borderRadius: 10,
            backgroundColor: cores.primariaFundo,
            justifyContent: "center",
            alignItems: "center",
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 16.5,
            fontWeight: "700",
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },
        botaoFechar: {
            width: 32,
            height: 32,
            borderRadius: 8,
            justifyContent: "center",
            alignItems: "center",
        },
        label: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.texto,
            marginBottom: 6,
        },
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
        input: {
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontFamily: "Inter_400Regular",
            fontSize: 14,
            color: cores.texto,
            marginBottom: 14,
        },
        inputErro: {
            borderColor: cores.erro,
            backgroundColor: cores.erroFundoSuave,
        },
        erroContainer: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.erroFundoSuave,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 8,
            gap: 8,
            marginBottom: 16,
        },
        erroTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.erro,
            flex: 1,
        },
        botoesLinha: {
            flexDirection: "row",
            justifyContent: "flex-end",
            gap: 10,
            marginTop: 6,
        },
        botaoCancelar: {
            paddingHorizontal: 16,
            paddingVertical: 11,
            borderRadius: 10,
            backgroundColor: ehEscuro ? cores.superficieSutil : "#F0EFEB",
            justifyContent: "center",
            alignItems: "center",
        },
        botaoCancelarTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.textoSecundario,
        },
        botaoSalvar: {
            paddingHorizontal: 20,
            paddingVertical: 11,
            borderRadius: 10,
            backgroundColor: cores.primaria,
            justifyContent: "center",
            alignItems: "center",
            minWidth: 140,
        },
        botaoSalvarTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 13,
            color: cores.branco,
            fontWeight: "700",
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
