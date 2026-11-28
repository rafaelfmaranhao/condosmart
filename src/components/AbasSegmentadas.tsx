import React from "react";
import {
    StyleProp,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export interface OpcaoAba<T extends string> {
    id: T;
    titulo: string;
    icone?: keyof typeof Ionicons.glyphMap;
    badge?: number;
}

export interface AbasSegmentadasProps<T extends string> {
    abas: readonly OpcaoAba<T>[];
    ativa: T;
    aoSelecionar: (id: T) => void;
    style?: StyleProp<ViewStyle>;
}

export function AbasSegmentadas<T extends string>({
    abas,
    ativa,
    aoSelecionar,
    style,
}: AbasSegmentadasProps<T>) {
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);

    return (
        <View style={[styles.containerAbas, style]}>
            {abas.map((aba) => {
                const selecionada = ativa === aba.id;
                return (
                    <TouchableOpacity
                        key={aba.id}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: selecionada }}
                        style={[styles.abaItem, selecionada && styles.abaItemAtiva]}
                        onPress={() => aoSelecionar(aba.id)}
                        activeOpacity={0.75}
                    >
                        {aba.icone ? (
                            <Ionicons
                                name={aba.icone}
                                size={16}
                                color={selecionada ? cores.primaria : cores.textoSuave}
                            />
                        ) : null}
                        <Text
                            numberOfLines={1}
                            style={[styles.abaTexto, selecionada && styles.abaTextoAtivo]}
                        >
                            {aba.titulo}
                        </Text>
                        {aba.badge !== undefined && aba.badge > 0 ? (
                            <View style={styles.badge}>
                                <Text style={styles.badgeTexto}>{aba.badge}</Text>
                            </View>
                        ) : null}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const criarEstilos = (cores: PaletaTema) =>
    StyleSheet.create({
        containerAbas: {
            flexDirection: "row",
            backgroundColor: cores.abasFundo,
            borderRadius: 12,
            padding: 4,
            marginBottom: 14,
            gap: 4,
        },
        abaItem: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 10,
            paddingHorizontal: 8,
            borderRadius: 8,
            gap: 6,
        },
        abaItemAtiva: {
            backgroundColor: cores.superficie,
            elevation: 1,
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.08,
            shadowRadius: 2,
        },
        abaTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSuave,
            flexShrink: 1,
        },
        abaTextoAtivo: {
            fontFamily: "Inter_700Bold",
            color: cores.primaria,
        },
        badge: {
            backgroundColor: cores.erro,
            borderRadius: 10,
            minWidth: 18,
            height: 18,
            paddingHorizontal: 5,
            alignItems: "center",
            justifyContent: "center",
        },
        badgeTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 10.5,
            color: cores.branco,
        },
    });
