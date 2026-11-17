import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { BottomTabBarProps } from "expo-router/build/react-navigation/bottom-tabs";

export function BarraLateralPerfil({ state, descriptors, navigation }: BottomTabBarProps) {
    const [expandida, setExpandida] = useState(false);

    return (
        <View
            onPointerEnter={() => setExpandida(true)}
            onPointerLeave={() => setExpandida(false)}
            style={[s.barra, { width: expandida ? 204 : 64 }]}
        >
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];

                if ((options as { href?: unknown }).href === null) return null;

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
                        activeOpacity={0.75}
                        style={[s.item, ativo && s.itemAtivo]}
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
                            {options.tabBarIcon?.({
                                color: ativo ? "#227dc3" : "#8D8B84",
                                size: 24,
                                focused: ativo,
                            })}
                        </View>

                        {expandida && (
                            <Text
                                numberOfLines={1}
                                style={[s.label, ativo && { color: "#227dc3" }]}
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
    },

    item: { height: 48, flexDirection: "row", alignItems: "center", borderRadius: 12 },

    itemAtivo: { backgroundColor: "#EBF3FA" },

    icone: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },

    label: {
        flex: 1,
        fontFamily: "Inter_600SemiBold",
        fontSize: 14,
        color: "#8D8B84",
        paddingRight: 8,
    },
});
