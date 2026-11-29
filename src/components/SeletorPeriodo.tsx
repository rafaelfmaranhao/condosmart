import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { NOMES_MESES } from "@/utils/formatadores";

export interface PeriodoMes {
    mes: number;
    ano: number;
}

export interface SeletorPeriodoProps {
    periodo: PeriodoMes | null;
    onChange: (novoPeriodo: PeriodoMes | null) => void;
    mesAbreviado?: boolean;
}

function periodoAtual(): PeriodoMes {
    const hoje = new Date();
    return { mes: hoje.getMonth() + 1, ano: hoje.getFullYear() };
}

export function SeletorPeriodo({
    periodo,
    onChange,
    mesAbreviado = false,
}: SeletorPeriodoProps) {
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);

    function handleMesAnterior() {
        if (!periodo) {
            onChange(periodoAtual());
            return;
        }
        if (periodo.mes === 1) {
            onChange({ mes: 12, ano: periodo.ano - 1 });
            return;
        }
        onChange({ mes: periodo.mes - 1, ano: periodo.ano });
    }

    function handleProximoMes() {
        if (!periodo) {
            onChange(periodoAtual());
            return;
        }
        if (periodo.mes === 12) {
            onChange({ mes: 1, ano: periodo.ano + 1 });
            return;
        }
        onChange({ mes: periodo.mes + 1, ano: periodo.ano });
    }

    function handleAlternar() {
        onChange(periodo ? null : periodoAtual());
    }

    const textoPeriodo = periodo
        ? `${mesAbreviado ? NOMES_MESES[periodo.mes - 1].slice(0, 3) : NOMES_MESES[periodo.mes - 1]}, ${periodo.ano}`
        : "Todos";

    return (
        <View style={styles.seletorMes}>
            <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Mês anterior"
                onPress={handleMesAnterior}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                <Ionicons name="chevron-back" size={18} color={cores.texto} />
            </TouchableOpacity>

            <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={
                    periodo ? "Exibir todo o período" : "Filtrar pelo mês atual"
                }
                onPress={handleAlternar}
            >
                <Text style={styles.mesTexto}>{textoPeriodo}</Text>
            </TouchableOpacity>

            <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Próximo mês"
                onPress={handleProximoMes}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                <Ionicons name="chevron-forward" size={18} color={cores.texto} />
            </TouchableOpacity>
        </View>
    );
}

const criarEstilos = (cores: PaletaTema) =>
    StyleSheet.create({
        seletorMes: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 10,
            paddingVertical: 6,
            gap: 6,
        },
        mesTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 11.5,
            color: cores.texto,
        },
    });
