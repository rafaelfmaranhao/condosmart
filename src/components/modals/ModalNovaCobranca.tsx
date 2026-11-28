import React, { useState, useEffect, useMemo } from "react";
import {
    View,
    Text,
    Modal,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    Alert,
    Switch,
    Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    CategoriaItem,
    cadastrarCobranca,
    gerarCobrancasLote
} from "@/services/financeiroService";
import { BlocoItem, UnidadeItem } from "@/services/unidadeService";
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";

interface ModalNovaCobrancaProps {
    visivel: boolean;
    onFechar: () => void;
    onCadastrada: () => void;
    condominioId: string;
    categoriasReceita: CategoriaItem[];
    blocos: BlocoItem[];
    unidadePreSelecionada?: { unidade: UnidadeItem; blocoId: string; nomeBloco: string } | null;
}

export function ModalNovaCobranca({
    visivel,
    onFechar,
    onCadastrada,
    condominioId,
    categoriasReceita,
    blocos,
    unidadePreSelecionada
}: ModalNovaCobrancaProps) {
    const insets = useSafeAreaInsets();
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);

    const [modo, setModo] = useState<"lote" | "individual">("lote");
    const [escopoLote, setEscopoLote] = useState<"todas" | "ocupadas">("todas");
    const [blocoFiltroLoteId, setBlocoFiltroLoteId] = useState<string | null>(null);
    const [ignorarDuplicadas, setIgnorarDuplicadas] = useState<boolean>(true);

    const [blocoIndividualId, setBlocoIndividualId] = useState<string>("");
    const [unidadeIndividualId, setUnidadeIndividualId] = useState<string>("");

    const [categoriaId, setCategoriaId] = useState<string>("");
    const [valorTexto, setValorTexto] = useState<string>("");
    const [dataVencimento, setDataVencimento] = useState<string>(() => {
        const hoje = new Date();
        const ano = hoje.getFullYear();
        const mes = String(hoje.getMonth() + 1).padStart(2, "0");
        return `${ano}-${mes}-10`;
    });

    const [salvando, setSalvando] = useState<boolean>(false);
    const [erro, setErro] = useState<string>("");

    // Categorias válidas para cobrança de unidades (exclui "Aporte de Caixa")
    const categoriasCobranca = useMemo(() => {
        const filtradas = categoriasReceita.filter(
            c => c.nome.toLowerCase() !== "aporte de caixa"
        );
        return filtradas.length > 0 ? filtradas : categoriasReceita;
    }, [categoriasReceita]);

    useEffect(() => {
        if (visivel) {
            setErro("");
            const catTaxa = categoriasCobranca.find(c =>
                c.nome.toLowerCase().includes("taxa condominial")
            );
            setCategoriaId(catTaxa ? catTaxa.id : (categoriasCobranca[0]?.id || ""));

            if (unidadePreSelecionada) {
                setModo("individual");
                setBlocoIndividualId(unidadePreSelecionada.blocoId);
                setUnidadeIndividualId(unidadePreSelecionada.unidade.id);
            } else {
                setModo("lote");
                if (blocos.length > 0) {
                    setBlocoIndividualId(blocos[0].id);
                    setUnidadeIndividualId(blocos[0].unidades[0]?.id || "");
                }
            }
        }
    }, [visivel, unidadePreSelecionada, blocos, categoriasCobranca]);

    const blocoSelecionadoObj = useMemo(
        () => blocos.find(b => b.id === blocoIndividualId) || null,
        [blocos, blocoIndividualId]
    );

    function notificarSucesso(mensagem: string) {
        if (Platform.OS === "web") {
            window.alert(mensagem);
        } else {
            Alert.alert("Sucesso", mensagem);
        }
    }

    async function handleSalvar() {
        setErro("");

        const valorNumerico = parseFloat(valorTexto.replace(",", "."));
        if (isNaN(valorNumerico) || valorNumerico <= 0) {
            setErro("Informe um valor numérico válido maior que zero (ex: 350,00).");
            return;
        }

        const catSelecionada = categoriaId || categoriasCobranca[0]?.id;
        if (!catSelecionada) {
            setErro("Selecione uma categoria para a cobrança.");
            return;
        }

        if (!dataVencimento || dataVencimento.length < 10) {
            setErro("Informe a data de vencimento no formato AAAA-MM-DD.");
            return;
        }

        try {
            setSalvando(true);

            if (modo === "individual") {
                if (!unidadeIndividualId) {
                    setErro("Selecione a unidade que receberá a cobrança.");
                    setSalvando(false);
                    return;
                }

                await cadastrarCobranca({
                    unidade_id: unidadeIndividualId,
                    categoria_id: catSelecionada,
                    valor: valorNumerico,
                    data_vencimento: dataVencimento
                });

                notificarSucesso("Cobrança gerada para a unidade com sucesso!");
            } else {
                const res = await gerarCobrancasLote(condominioId, {
                    categoria_id: catSelecionada,
                    valor: valorNumerico,
                    data_vencimento: dataVencimento,
                    escopo: escopoLote,
                    bloco_id: blocoFiltroLoteId,
                    ignorar_duplicadas: ignorarDuplicadas
                });

                const detalheIgnoradas =
                    res.ignoradas > 0
                        ? ` (${res.ignoradas} já existente(s) no mês foram ignoradas)`
                        : "";
                notificarSucesso(`${res.criadas} cobrança(s) gerada(s) com sucesso!${detalheIgnoradas}`);
            }

            setValorTexto("");
            onCadastrada();
            onFechar();
        } catch (error: any) {
            console.error("Erro ao gerar cobrança:", error);
            const msg =
                error.response?.data?.erro ||
                error.message ||
                "Não foi possível gerar a(s) cobrança(s).";
            setErro(msg);
        } finally {
            setSalvando(false);
        }
    }

    return (
        <Modal
            animationType="slide"
            transparent={false}
            visible={visivel}
            onRequestClose={onFechar}
        >
            <ScrollView
                style={styles.container}
                contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 36 }}
                keyboardShouldPersistTaps="handled"
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onFechar} style={styles.botaoVoltar}>
                        <Ionicons name="arrow-back" size={20} color={cores.texto} />
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.titulo}>Gerar Taxa / Cobrança</Text>
                        <Text style={styles.subtitulo}>
                            Lance taxas condominiais em lote ou para uma unidade específica
                        </Text>
                    </View>
                </View>

                {/* Seletor de Modo: Em Lote vs Unidade Específica */}
                <View style={styles.seletorModo}>
                    <TouchableOpacity
                        style={[styles.abaModo, modo === "lote" && styles.abaModoAtiva]}
                        onPress={() => {
                            setModo("lote");
                            setErro("");
                        }}
                    >
                        <Ionicons
                            name="layers-outline"
                            size={16}
                            color={modo === "lote" ? cores.primaria : cores.textoSuave}
                        />
                        <Text style={[styles.abaModoTexto, modo === "lote" && styles.abaModoTextoAtivo]}>
                            Em Lote (Condomínio)
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.abaModo, modo === "individual" && styles.abaModoAtiva]}
                        onPress={() => {
                            setModo("individual");
                            setErro("");
                        }}
                    >
                        <Ionicons
                            name="home-outline"
                            size={16}
                            color={modo === "individual" ? cores.primaria : cores.textoSuave}
                        />
                        <Text style={[styles.abaModoTexto, modo === "individual" && styles.abaModoTextoAtivo]}>
                            Unidade Específica
                        </Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    {modo === "lote" ? (
                        <>
                            <Text style={styles.label}>Aplicar para quais unidades?</Text>
                            <View style={styles.opcoesEscopoLinha}>
                                <TouchableOpacity
                                    style={[
                                        styles.escopoCard,
                                        escopoLote === "todas" && styles.escopoCardAtivo
                                    ]}
                                    onPress={() => setEscopoLote("todas")}
                                >
                                    <Ionicons
                                        name="business-outline"
                                        size={18}
                                        color={escopoLote === "todas" ? cores.primaria : cores.textoSuave}
                                    />
                                    <Text
                                        style={[
                                            styles.escopoTitulo,
                                            escopoLote === "todas" && styles.escopoTituloAtivo
                                        ]}
                                    >
                                        Todas as Unidades
                                    </Text>
                                    <Text style={styles.escopoSub}>Ocupadas e vagas</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        styles.escopoCard,
                                        escopoLote === "ocupadas" && styles.escopoCardAtivo
                                    ]}
                                    onPress={() => setEscopoLote("ocupadas")}
                                >
                                    <Ionicons
                                        name="people-outline"
                                        size={18}
                                        color={escopoLote === "ocupadas" ? cores.primaria : cores.textoSuave}
                                    />
                                    <Text
                                        style={[
                                            styles.escopoTitulo,
                                            escopoLote === "ocupadas" && styles.escopoTituloAtivo
                                        ]}
                                    >
                                        Apenas Ocupadas
                                    </Text>
                                    <Text style={styles.escopoSub}>Com morador vinculado</Text>
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.label}>Filtrar por Bloco (Opcional)</Text>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.chipsScroll}
                                contentContainerStyle={{ gap: 8 }}
                            >
                                <TouchableOpacity
                                    style={[
                                        styles.chip,
                                        blocoFiltroLoteId === null && styles.chipAtivo
                                    ]}
                                    onPress={() => setBlocoFiltroLoteId(null)}
                                >
                                    <Text
                                        style={[
                                            styles.chipTexto,
                                            blocoFiltroLoteId === null && styles.chipTextoAtivo
                                        ]}
                                    >
                                        Todos os Blocos
                                    </Text>
                                </TouchableOpacity>

                                {blocos.map(b => {
                                    const ativo = blocoFiltroLoteId === b.id;
                                    return (
                                        <TouchableOpacity
                                            key={b.id}
                                            style={[styles.chip, ativo && styles.chipAtivo]}
                                            onPress={() => setBlocoFiltroLoteId(b.id)}
                                        >
                                            <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                                                {b.nome} ({b.unidades.length})
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        </>
                    ) : (
                        <>
                            <Text style={styles.label}>Selecione o Bloco</Text>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.chipsScroll}
                                contentContainerStyle={{ gap: 8 }}
                            >
                                {blocos.map(b => {
                                    const ativo = blocoIndividualId === b.id;
                                    return (
                                        <TouchableOpacity
                                            key={b.id}
                                            style={[styles.chip, ativo && styles.chipAtivo]}
                                            onPress={() => {
                                                setBlocoIndividualId(b.id);
                                                setUnidadeIndividualId(b.unidades[0]?.id || "");
                                            }}
                                        >
                                            <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                                                {b.nome}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>

                            <Text style={styles.label}>Selecione a Unidade</Text>
                            {!blocoSelecionadoObj || blocoSelecionadoObj.unidades.length === 0 ? (
                                <Text style={styles.textoAuxiliar}>
                                    Nenhuma unidade cadastrada neste bloco.
                                </Text>
                            ) : (
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    style={styles.chipsScroll}
                                    contentContainerStyle={{ gap: 8 }}
                                >
                                    {blocoSelecionadoObj.unidades.map(u => {
                                        const ativo = unidadeIndividualId === u.id;
                                        return (
                                            <TouchableOpacity
                                                key={u.id}
                                                style={[styles.chip, ativo && styles.chipAtivo]}
                                                onPress={() => setUnidadeIndividualId(u.id)}
                                            >
                                                <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
                                                    Unid. {u.numero}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </ScrollView>
                            )}
                        </>
                    )}

                    {/* Categoria da Cobrança */}
                    <Text style={styles.label}>Categoria da Cobrança</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.chipsScroll}
                        contentContainerStyle={{ gap: 8 }}
                    >
                        {categoriasCobranca.map(cat => {
                            const isAtiva = cat.id === (categoriaId || categoriasCobranca[0]?.id);
                            return (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[styles.chip, isAtiva && styles.chipAtivo]}
                                    onPress={() => setCategoriaId(cat.id)}
                                >
                                    <Text style={[styles.chipTexto, isAtiva && styles.chipTextoAtivo]}>
                                        {cat.nome}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    {/* Valor */}
                    <Text style={styles.label}>
                        {modo === "lote" ? "Valor por Unidade (R$)" : "Valor da Cobrança (R$)"}
                    </Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex.: 450,00"
                        placeholderTextColor={cores.textoTerciario}
                        keyboardType="decimal-pad"
                        value={valorTexto}
                        onChangeText={setValorTexto}
                    />

                    {/* Data de Vencimento */}
                    <Text style={styles.label}>Data de Vencimento (AAAA-MM-DD)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex.: 2026-11-10"
                        placeholderTextColor={cores.textoTerciario}
                        value={dataVencimento}
                        onChangeText={setDataVencimento}
                    />

                    {modo === "lote" && (
                        <View style={styles.switchLinha}>
                            <View style={{ flex: 1, paddingRight: 10 }}>
                                <Text style={styles.switchLabel}>Evitar cobranças duplicadas no mês</Text>
                                <Text style={styles.switchSub}>
                                    Ignora unidades que já possuem cobrança desta mesma categoria no mês
                                </Text>
                            </View>
                            <Switch
                                value={ignorarDuplicadas}
                                onValueChange={setIgnorarDuplicadas}
                                trackColor={{ false: cores.borda, true: cores.primaria }}
                                thumbColor={cores.branco}
                            />
                        </View>
                    )}

                    {erro ? (
                        <View style={styles.erroBox}>
                            <Ionicons name="alert-circle-outline" size={16} color={cores.erro} />
                            <Text style={styles.erroTexto}>{erro}</Text>
                        </View>
                    ) : null}
                </View>

                {/* Botão Confirmar */}
                <View style={styles.rodape}>
                    <TouchableOpacity
                        style={[styles.botaoSalvar, salvando && { opacity: 0.7 }]}
                        onPress={handleSalvar}
                        disabled={salvando}
                        activeOpacity={0.8}
                    >
                        {salvando ? (
                            <ActivityIndicator color={cores.branco} size="small" />
                        ) : (
                            <>
                                <Ionicons name="checkmark-circle-outline" size={18} color={cores.branco} />
                                <Text style={styles.botaoSalvarTexto}>
                                    {modo === "lote" ? "Gerar Cobranças em Lote" : "Gerar Cobrança para Unidade"}
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </Modal>
    );
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: cores.fundo,
            paddingHorizontal: 16,
        },
        header: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
        },
        botaoVoltar: {
            width: 38,
            height: 38,
            borderRadius: 10,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            justifyContent: "center",
            alignItems: "center",
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 20,
            fontWeight: "800",
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },
        seletorModo: {
            flexDirection: "row",
            backgroundColor: cores.abasFundo,
            borderRadius: 12,
            padding: 4,
            marginBottom: 16,
        },
        abaModo: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 10,
            borderRadius: 8,
            gap: 6,
        },
        abaModoAtiva: {
            backgroundColor: cores.superficie,
            elevation: 1,
        },
        abaModoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSuave,
        },
        abaModoTextoAtivo: {
            fontFamily: "Inter_700Bold",
            color: cores.primaria,
            fontWeight: "700",
        },
        card: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 18,
            marginBottom: 20,
        },
        label: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.texto,
            marginBottom: 8,
            marginTop: 12,
        },
        opcoesEscopoLinha: {
            flexDirection: "row",
            gap: 10,
            marginBottom: 4,
        },
        escopoCard: {
            flex: 1,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 12,
            padding: 12,
            backgroundColor: cores.superficieSecundaria,
            gap: 4,
        },
        escopoCardAtivo: {
            borderColor: cores.primaria,
            backgroundColor: cores.primariaFundo,
        },
        escopoTitulo: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.texto,
        },
        escopoTituloAtivo: {
            color: cores.primaria,
            fontWeight: "700",
        },
        escopoSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
        },
        chipsScroll: {
            flexDirection: "row",
            marginVertical: 2,
        },
        chip: {
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor: cores.superficieSutil,
            borderWidth: 1,
            borderColor: cores.borda,
        },
        chipAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        chipTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.textoSecundario,
        },
        chipTextoAtivo: {
            color: cores.branco,
        },
        textoAuxiliar: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            fontStyle: "italic",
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
        },
        switchLinha: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 18,
            paddingTop: 14,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },
        switchLabel: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
        },
        switchSub: {
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: cores.textoSuave,
            marginTop: 2,
        },
        erroBox: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            backgroundColor: ehEscuro ? cores.erroFundoSuave : "#FFF5F5",
            padding: 10,
            borderRadius: 8,
            marginTop: 14,
        },
        erroTexto: {
            color: cores.erro,
            fontSize: 12.5,
            fontFamily: "Inter_400Regular",
            flex: 1,
        },
        rodape: {
            marginTop: 4,
        },
        botaoSalvar: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: cores.primaria,
            borderRadius: 12,
            paddingVertical: 14,
            gap: 8,
            elevation: 2,
        },
        botaoSalvarTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 14,
            fontWeight: "700",
            color: cores.branco,
        },
    });
}
