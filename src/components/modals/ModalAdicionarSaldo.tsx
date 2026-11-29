import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CategoriaItem, cadastrarReceita } from "@/services/financeiroService";
import { PaletaTema } from "@/constants/theme";
import { useTema, useEstilos } from "@/contexts/ThemeContext";
import { ModalBase, useModalFormStyles } from "./ModalBase";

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
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const formStyles = useModalFormStyles();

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
        <ModalBase
            visivel={visivel}
            onFechar={onFechar}
            titulo="Adicionar Saldo ao Caixa"
            subtitulo="Registre um aporte ou entrada financeira no condomínio"
            icone="add-circle-outline"
            corDestaque={ehEscuro ? "#15803D" : "#2E7D32"}
            corIconeFundo={cores.sucessoFundo}
            salvando={salvando}
            textoSalvar="Adicionar ao Caixa"
            onSalvar={handleSalvar}
        >
            <Text style={formStyles.label}>Descrição da Entrada</Text>
            <TextInput
                style={formStyles.input}
                placeholder="Ex.: Aporte de Caixa, Rendimento, Saldo Inicial"
                placeholderTextColor={cores.textoTerciario}
                value={descricao}
                onChangeText={setDescricao}
            />

            <Text style={formStyles.label}>Valor (R$)</Text>
            <TextInput
                style={formStyles.input}
                placeholder="0,00"
                placeholderTextColor={cores.textoTerciario}
                keyboardType="decimal-pad"
                value={valorTexto}
                onChangeText={setValorTexto}
            />

            {/* Categoria */}
            <Text style={formStyles.label}>Categoria da Receita</Text>
            <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setDropdownAberto(prev => !prev)}
                activeOpacity={0.8}
            >
                <Text style={styles.dropdownTexto}>{categoriaNomeExibido}</Text>
                <Ionicons
                    name={dropdownAberto ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={cores.textoSuave}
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
            <Text style={formStyles.label}>Data da Entrada (AAAA-MM-DD)</Text>
            <TextInput
                style={formStyles.input}
                placeholder="AAAA-MM-DD"
                placeholderTextColor={cores.textoTerciario}
                value={dataRecebimento}
                onChangeText={setDataRecebimento}
            />
        </ModalBase>
    );
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    return StyleSheet.create({
        dropdown: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 14,
            paddingVertical: 11,
            backgroundColor: cores.superficieSecundaria,
            marginBottom: 14,
        },
        dropdownTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            color: cores.texto,
        },
        dropdownLista: {
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            backgroundColor: cores.superficie,
            marginBottom: 14,
            overflow: "hidden",
        },
        dropdownItem: {
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: ehEscuro ? cores.bordaSutil : "#F5F4F0",
        },
        dropdownItemSelecionado: {
            backgroundColor: cores.sucessoFundo,
        },
        dropdownItemTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            color: cores.texto,
        },
        dropdownItemTextoSelecionado: {
            color: cores.sucesso,
            fontFamily: "Inter_700Bold",
        },
    });
}
