import { Slot } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BotaoTema } from "@/components/SeletorTema";
import { useTema } from "@/contexts/ThemeContext";

export default function AuthLayout() {
    const insets = useSafeAreaInsets();
    const { cores } = useTema();

    return (
        <View style={[styles.container, { backgroundColor: cores.fundo }]}>
            <Slot />
            <View
                pointerEvents="box-none"
                style={[styles.botaoTemaFlutuante, { top: insets.top + 14 }]}
            >
                <BotaoTema />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    botaoTemaFlutuante: {
        position: "absolute",
        right: 16,
        zIndex: 50,
    },
});
