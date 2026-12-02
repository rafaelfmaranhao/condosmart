import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { BottomTabBarProps } from "expo-router/build/react-navigation/bottom-tabs";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export function BarraLateralPerfil({ state, descriptors, navigation }: BottomTabBarProps) {
    const [expandida, setExpandida] = useState(false);
    const { cores, ehEscuro, alternarTema } = useTema();
    const s = useEstilos(criarEstilos);

    return (
        <View
            onPointerEnter={() => setExpandida(true)}
            onPointerLeave={() => setExpandida(false)}
            style={[s.barra, expandida ? s.barraExpandida : s.barraRecolhida]}
        >
            <View style={[s.topoMarca, expandida && s.topoMarcaExpandida]}>
                <View style={s.logoBox}>
                    <Image
                        source={require("@/assets/images/icon-192.png")}
                        style={s.logo}
                        resizeMode="contain"
                        accessibilityLabel="Logo CondoSmart"
                    />
                </View>
                {expandida && (
                    <Text numberOfLines={1} style={s.marcaTexto}>
                        CondoSmart
                    </Text>
                )}
            </View>

            <View style={[s.itens, expandida ? s.itensExpandidos : s.itensRecolhidos]}>
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];

                    if (("href" in options && options.href === null) || !options.tabBarIcon) return null;

                    const ativo = state.index === index;
                    const label =
                        typeof options.tabBarLabel === "string"
                            ? options.tabBarLabel
                            : (options.title ?? route.name);

                    return (
                        <TouchableOpacity
                            key={route.key}
                            accessibilityRole="tab"
                            accessibilityLabel={label}
                            accessibilityState={{ selected: ativo }}
                            activeOpacity={0.7}
                            style={[s.item, expandida && s.itemExpandido, ativo && s.itemAtivo]}
                            onPress={() => {
                                const event = navigation.emit({
                                    type: "tabPress",
                                    target: route.key,
                                    canPreventDefault: true,
                                });

                                if (!ativo && !event.defaultPrevented) navigation.navigate(route.name);
                            }}
                        >
                            <View style={s.icone}>
                                {options.tabBarIcon({
                                    color: ativo ? cores.primaria : cores.textoSuave,
                                    size: 24,
                                    focused: ativo,
                                })}
                            </View>

                            {expandida && (
                                <Text
                                    numberOfLines={1}
                                    style={[s.label, ativo && s.labelAtivo]}
                                >
                                    {label}
                                </Text>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>

            <View style={[s.rodapeTema, expandida && s.rodapeTemaExpandido]}>
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={ehEscuro ? "Ativar modo claro" : "Ativar modo escuro"}
                    activeOpacity={0.7}
                    style={[s.item, expandida && s.itemExpandido]}
                    onPress={alternarTema}
                >
                    <View style={s.icone}>
                        <Ionicons
                            name={ehEscuro ? "sunny-outline" : "moon-outline"}
                            size={22}
                            color={cores.primaria}
                        />
                    </View>
                    {expandida && (
                        <Text numberOfLines={1} style={s.label}>
                            {ehEscuro ? "Modo claro" : "Modo escuro"}
                        </Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        barra: {
            position: "absolute",
            left: 12,
            top: 12,
            bottom: 12,
            borderRadius: 25,
            backgroundColor: cores.superficie,
            borderWidth: ehEscuro ? 1 : 0,
            borderColor: cores.borda,
            paddingTop: 14,
            paddingBottom: 12,
            paddingHorizontal: 8,
            zIndex: 100,
            overflow: "hidden",
            shadowColor: cores.sombra,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: ehEscuro ? 0.35 : 0.08,
            shadowRadius: 10,
            elevation: 4,
            transitionProperty: "width",
            transitionDuration: "200ms",
            transitionTimingFunction: "ease-in-out",
        },

        barraRecolhida: { width: 64, alignItems: "center" },

        barraExpandida: { width: 204, alignItems: "stretch" },

        topoMarca: {
            width: 48,
            flexDirection: "row",
            alignItems: "center",
            paddingBottom: 12,
            borderBottomWidth: 1,
            borderBottomColor: cores.bordaSutil,
        },

        topoMarcaExpandida: { width: "100%", paddingRight: 14 },

        logoBox: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },

        logo: { width: 34, height: 34, borderRadius: 9 },

        marcaTexto: {
            fontFamily: "Inter_700Bold",
            fontSize: 16,
            color: cores.textoMarca,
            marginLeft: 4,
        },

        itens: { flex: 1, justifyContent: "center", gap: 12 },

        itensRecolhidos: { alignItems: "center" },

        itensExpandidos: { alignItems: "stretch" },

        rodapeTema: {
            width: 48,
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
            alignItems: "center",
        },

        rodapeTemaExpandido: {
            width: "100%",
            alignItems: "stretch",
        },

        item: { width: 48, height: 48, flexDirection: "row", alignItems: "center", borderRadius: 12 },

        itemExpandido: { width: "100%", paddingRight: 14 },

        itemAtivo: { backgroundColor: cores.superficieDestaque },

        icone: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },

        label: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 14,
            color: cores.textoSuave,
            marginLeft: 4,
        },

        labelAtivo: { color: cores.primaria, fontFamily: "Inter_700Bold", },
    });
