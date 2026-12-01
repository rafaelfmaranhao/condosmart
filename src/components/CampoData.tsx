import React from "react";
import {
    StyleProp,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    TextStyle,
    View,
    ViewStyle,
} from "react-native";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { formatarDataBrInput } from "@/utils/formatadores";

export interface CampoDataProps
    extends Omit<
        TextInputProps,
        "value" | "onChangeText" | "keyboardType" | "maxLength"
    > {
    label?: string;
    value: string;
    onChangeText: (valorFormatado: string) => void;
    containerStyle?: StyleProp<ViewStyle>;
    labelStyle?: StyleProp<TextStyle>;
}

export function CampoData({
    label,
    value,
    onChangeText,
    placeholder = "DD/MM/AAAA",
    placeholderTextColor,
    accessibilityLabel,
    containerStyle,
    labelStyle,
    style,
    ...rest
}: CampoDataProps) {
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);

    const input = (
        <TextInput
            accessibilityLabel={accessibilityLabel ?? label ?? "Data"}
            placeholder={placeholder}
            placeholderTextColor={placeholderTextColor ?? cores.textoTerciario}
            keyboardType="numeric"
            maxLength={10}
            value={value}
            onChangeText={(texto) => onChangeText(formatarDataBrInput(texto))}
            style={[styles.input, style]}
            {...rest}
        />
    );

    if (!label && !containerStyle) {
        return input;
    }

    return (
        <View style={containerStyle}>
            {label ? <Text style={[styles.label, labelStyle]}>{label}</Text> : null}
            {input}
        </View>
    );
}

function criarEstilos(cores: PaletaTema) {
    return StyleSheet.create({
        label: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSecundario,
            marginBottom: 6,
        },
        input: {
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 14,
            paddingVertical: 11,
            fontFamily: "Inter_400Regular",
            fontSize: 13.5,
            color: cores.texto,
            backgroundColor: cores.superficieSecundaria,
            marginBottom: 14,
        },
    });
}
