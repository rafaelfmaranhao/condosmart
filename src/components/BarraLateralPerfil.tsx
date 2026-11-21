import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { BottomTabBarProps } from "expo-router/build/react-navigation/bottom-tabs";

export function BarraLateralPerfil({ state, descriptors, navigation }: BottomTabBarProps) {
    const [expandida, setExpandida] = useState(false);

    return (
        <View
            onPointerEnter={() => setExpandida(true)}
            onPointerLeave={() => setExpandida(false)}
            style={[s.barra, expandida ? s.barraExpandida : s.barraRecolhida]}
        >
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
                                color: ativo ? "#227dc3" : "#8D8B84",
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
    );
}

const s = StyleSheet.create({
    barra: {
        position: "absolute",
        left: 12,
        top: 12,
        bottom: 12,
        borderRadius: 25,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        gap: 12,
        paddingHorizontal: 8,
        zIndex: 100,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
        transitionProperty: "width",
        transitionDuration: "200ms",
        transitionTimingFunction: "ease-in-out",
    },

    barraRecolhida: { width: 64, alignItems: "center" },

    barraExpandida: { width: 204, alignItems: "stretch" },

    item: { width: 48, height: 48, flexDirection: "row", alignItems: "center", borderRadius: 12 },

    itemExpandido: { width: "100%", paddingRight: 14 },

    itemAtivo: { backgroundColor: "#EBF3FA" },

    icone: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },

    label: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 14,
        color: "#8D8B84",
        marginLeft: 4,
    },

    labelAtivo: { color: "#227dc3", fontWeight: "700" },
});
