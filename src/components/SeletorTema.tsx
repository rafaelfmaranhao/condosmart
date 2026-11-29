import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ModoTema, PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

const OPCOES: {
    id: ModoTema;
    rotulo: string;
    icone: keyof typeof Ionicons.glyphMap;
}[] = [
    { id: "claro", rotulo: "Claro", icone: "sunny-outline" },
    { id: "escuro", rotulo: "Escuro", icone: "moon-outline" },
    { id: "sistema", rotulo: "Automático", icone: "phone-portrait-outline" },
];

export function SeletorTemaMenu() {
    const { modo, ehEscuro, cores, setModo } = useTema();
    const styles = useEstilos(criarEstilos);

    return (
        <View style={styles.card}>
            <View style={styles.topo}>
                <View style={styles.iconeCirculo}>
                    <Ionicons
                        name={ehEscuro ? "moon-outline" : "sunny-outline"}
                        size={18}
                        color={cores.primaria}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.titulo}>Aparência</Text>
                    <Text style={styles.subtitulo}>
                        {modo === "sistema"
                            ? `Seguindo o dispositivo (${ehEscuro ? "Escuro" : "Claro"})`
                            : modo === "escuro"
                              ? "Tema escuro ativado"
                              : "Tema claro ativado"}
                    </Text>
                </View>
            </View>

            <View style={styles.segmentado}>
                {OPCOES.map((opcao) => {
                    const ativo = modo === opcao.id;
                    return (
                        <TouchableOpacity
                            key={opcao.id}
                            accessibilityRole="button"
                            accessibilityState={{ selected: ativo }}
                            activeOpacity={0.75}
                            style={[styles.opcao, ativo && styles.opcaoAtiva]}
                            onPress={() => setModo(opcao.id)}
                        >
                            <Ionicons
                                name={opcao.icone}
                                size={15}
                                color={ativo ? cores.primaria : cores.textoSuave}
                            />
                            <Text style={[styles.opcaoTexto, ativo && styles.opcaoTextoAtivo]}>
                                {opcao.rotulo}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}

export function BotaoTema({
    compacto = false,
}: {
    compacto?: boolean;
}) {
    const { ehEscuro, cores, alternarTema } = useTema();
    const styles = useEstilos(criarEstilos);

    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={ehEscuro ? "Ativar modo claro" : "Ativar modo escuro"}
            activeOpacity={0.75}
            onPress={alternarTema}
            style={[styles.botaoRapido, compacto && styles.botaoRapidoCompacto]}
        >
            <Ionicons
                name={ehEscuro ? "sunny-outline" : "moon-outline"}
                size={compacto ? 18 : 20}
                color={cores.primaria}
            />
        </TouchableOpacity>
    );
}

const criarEstilos = (cores: PaletaTema) =>
    StyleSheet.create({
        card: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 16,
            padding: 14,
            marginBottom: 20,
            gap: 12,
        },
        topo: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
        },
        iconeCirculo: {
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: cores.primariaFundo,
            alignItems: "center",
            justifyContent: "center",
        },
        titulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 14,
            color: cores.texto,
        },
        subtitulo: {
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 1,
        },
        segmentado: {
            flexDirection: "row",
            backgroundColor: cores.abasFundo,
            borderRadius: 12,
            padding: 4,
            gap: 4,
        },
        opcao: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 9,
            paddingHorizontal: 6,
            borderRadius: 9,
            gap: 5,
        },
        opcaoAtiva: {
            backgroundColor: cores.superficie,
            elevation: 1,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
        },
        opcaoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.textoSuave,
        },
        opcaoTextoAtivo: {
            fontFamily: "Inter_700Bold",
            color: cores.primaria,
        },
        botaoRapido: {
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            alignItems: "center",
            justifyContent: "center",
            elevation: 2,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 4,
        },
        botaoRapidoCompacto: {
            width: 36,
            height: 36,
            borderRadius: 10,
        },
    });
