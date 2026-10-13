import React, { useState } from "react";
import {
    View,
    Text,
    Modal,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CategoriaItem, cadastrarReceita } from "@/services/financeiroService";

interface ModalAdicionarSaldoProps {
    visivel: boolean;
    onFechar: () => void;
    onSaldoAdicionado: () => void;
    condominioId: string;
    categoriasReceita: CategoriaItem[];
}

export function ModalAdicionarSaldo({
    visivel,
    onFechar,
    onSaldoAdicionado,
    condominioId,
    categoriasReceita
}: ModalAdicionarSaldoProps) {
    const insets = useSafeAreaInsets();

    const [descricao, setDescricao] = useState("");
    const [valorTexto, setValorTexto] = useState("");
    const [categoriaId, setCategoriaId] = useState<string>("");
    const [dataRecebimento, setDataRecebimento] = useState(() => {
        const hoje = new Date();
        const ano = hoje.getFullYear();
        const mes = String(hoje.getMonth() + 1).padStart(2, "0");
        const dia = String(hoje.getDate()).padStart(2, "0");
        return `${ano}-${mes}-${dia}`;
    });
    const [salvando, setSalvando] = useState(false);
    const [dropdownAberto, setDropdownAberto] = useState(false);

    const categoriaSelecionadaObj = categoriasReceita.find(c => c.id === categoriaId);
    const categoriaNomeExibido = categoriaSelecionadaObj
        ? categoriaSelecionadaObj.nome
        : categoriasReceita.length > 0
        ? categoriasReceita[0].nome
        : "Entrada Geral";

    async function handleSalvar() {
        if (!descricao.trim()) {
            Alert.alert("Campo obrigatório", "Por favor, informe a descrição da entrada (ex: Aporte Financeiro).");
            return;
        }

        const valorNumerico = parseFloat(valorTexto.replace(",", "."));
        if (isNaN(valorNumerico) || valorNumerico <= 0) {
            Alert.alert("Valor inválido", "Informe um valor maior que zero.");
            return;
        }

        if (!dataRecebimento || dataRecebimento.length < 10) {
            Alert.alert("Data inválida", "Informe a data no formato AAAA-MM-DD.");
            return;
        }

        const catFinal = categoriaId || (categoriasReceita.length > 0 ? categoriasReceita[0].id : null);

        try {
            setSalvando(true);
            await cadastrarReceita({
                condominio_id: condominioId,
                categoria_id: catFinal,
                descricao: descricao.trim(),
                valor: valorNumerico,
                data_recebimento: dataRecebimento
            });

            // Limpa o formulário
            setDescricao("");
            setValorTexto("");
            setCategoriaId("");
            onSaldoAdicionado();
            onFechar();
        } catch (error: any) {
            console.error("Erro ao adicionar saldo:", error);
            const msg = error.response?.data?.erro || error.message || "Não foi possível registrar a entrada no caixa.";
            Alert.alert("Erro", msg);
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
                        <Ionicons name="arrow-back" size={20} color="#2B2B29" />
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.titulo}>Adicionar Saldo ao Caixa</Text>
                        <Text style={styles.subtitulo}>Registre um aporte ou entrada financeira no condomínio</Text>
                    </View>
                </View>

                {/* Formulário */}
                <View style={styles.card}>
                    <Text style={styles.label}>Descrição da Entrada</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex.: Aporte de Caixa, Rendimento, Saldo Inicial"
                        placeholderTextColor="#9C9A94"
                        value={descricao}
                        onChangeText={setDescricao}
                    />

                    <Text style={styles.label}>Valor (R$)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="0,00"
                        placeholderTextColor="#9C9A94"
                        keyboardType="decimal-pad"
                        value={valorTexto}
                        onChangeText={setValorTexto}
                    />

                    {/* Categoria */}
                    <Text style={styles.label}>Categoria da Receita</Text>
                    <TouchableOpacity
                        style={styles.dropdown}
                        onPress={() => setDropdownAberto(prev => !prev)}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.dropdownTexto}>{categoriaNomeExibido}</Text>
                        <Ionicons
                            name={dropdownAberto ? "chevron-up" : "chevron-down"}
                            size={18}
                            color="#8D8B84"
                        />
                    </TouchableOpacity>

                    {dropdownAberto && (
                        <View style={styles.dropdownLista}>
                            {categoriasReceita.length === 0 ? (
                                <Text style={styles.dropdownItemTexto}>Nenhuma categoria disponível</Text>
                            ) : (
                                categoriasReceita.map(cat => (
                                    <TouchableOpacity
                                        key={cat.id}
                                        style={[
                                            styles.dropdownItem,
                                            cat.id === (categoriaId || categoriasReceita[0]?.id) && styles.dropdownItemSelecionado
                                        ]}
                                        onPress={() => {
                                            setCategoriaId(cat.id);
                                            setDropdownAberto(false);
                                        }}
                                    >
                                        <Text
                                            style={[
                                                styles.dropdownItemTexto,
                                                cat.id === (categoriaId || categoriasReceita[0]?.id) && styles.dropdownItemTextoSelecionado
                                            ]}
                                        >
                                            {cat.nome}
                                        </Text>
                                    </TouchableOpacity>
                                ))
                            )}
                        </View>
                    )}

                    {/* Data de Recebimento */}
                    <Text style={styles.label}>Data da Entrada (AAAA-MM-DD)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="AAAA-MM-DD"
                        placeholderTextColor="#9C9A94"
                        value={dataRecebimento}
                        onChangeText={setDataRecebimento}
                    />

                    {/* Botões de Ação */}
                    <View style={styles.botoesLinha}>
                        <TouchableOpacity
                            style={styles.botaoCancelar}
                            onPress={onFechar}
                            disabled={salvando}
                        >
                            <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.botaoSalvar}
                            onPress={handleSalvar}
                            disabled={salvando}
                            activeOpacity={0.8}
                        >
                            {salvando ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <>
                                    <Ionicons name="add-circle" size={18} color="#FFFFFF" />
                                    <Text style={styles.botaoSalvarTexto}>Adicionar ao Caixa</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F9FC",
        paddingHorizontal: 16,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 20,
    },
    botaoVoltar: {
        paddingTop: 4,
    },
    titulo: {
        fontSize: 22,
        fontWeight: "700",
        color: "#2E7D32",
    },
    subtitulo: {
        fontSize: 13,
        color: "#8D8B84",
        marginTop: 2,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: "#E9E8E4",
        elevation: 2,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#2B2B29",
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: "#E2E0DA",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 14,
        color: "#2B2B29",
        backgroundColor: "#FBFFFF",
        marginBottom: 18,
    },
    dropdown: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E0DA",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        backgroundColor: "#FAFAF8",
        marginBottom: 18,
    },
    dropdownTexto: {
        fontSize: 14,
        color: "#2B2B29",
    },
    dropdownLista: {
        borderWidth: 1,
        borderColor: "#E2E0DA",
        borderRadius: 10,
        backgroundColor: "#FFFFFF",
        marginBottom: 18,
        overflow: "hidden",
    },
    dropdownItem: {
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#F5F4F0",
    },
    dropdownItemSelecionado: {
        backgroundColor: "#E8F5E9",
    },
    dropdownItemTexto: {
        fontSize: 14,
        color: "#2B2B29",
    },
    dropdownItemTextoSelecionado: {
        color: "#2E7D32",
        fontWeight: "700",
    },
    botoesLinha: {
        flexDirection: "row",
        gap: 12,
        marginTop: 6,
    },
    botaoCancelar: {
        flex: 1,
        borderWidth: 1.5,
        borderColor: "#CADCEC",
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    botaoCancelarTexto: {
        color: "#8D8B84",
        fontWeight: "600",
        fontSize: 14,
    },
    botaoSalvar: {
        flex: 1.5,
        backgroundColor: "#2E7D32",
        borderRadius: 10,
        paddingVertical: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    botaoSalvarTexto: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 14,
    },
});
