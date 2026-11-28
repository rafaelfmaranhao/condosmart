import {
    TouchableOpacity,
    Text,
    StyleSheet
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

interface ButtonAvisoProps {
    onPress?: () => void;
}
export function ButtonAviso({ onPress }: ButtonAvisoProps) {
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);

    return (
        <TouchableOpacity
            style={styles.botaoNovoAviso}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <Ionicons name="add" size={16} color={cores.branco} />
            <Text style={styles.botaoNovoAvisoTexto}>
                Novo aviso
            </Text>
        </TouchableOpacity>
    );
}
const criarEstilos = (cores: PaletaTema) =>
    StyleSheet.create({
        botaoNovoAviso: {
            flexDirection: "row",
            alignItems: "center",
            gap: 5,
            backgroundColor: cores.primaria,
            borderRadius: 8,
            paddingVertical: 10,
            paddingHorizontal: 12,
            elevation: 2,
            justifyContent: "center",
            flexShrink: 0,
        },
        botaoNovoAvisoTexto: {
            color: cores.branco,
            fontFamily: "Inter_700Bold",
            fontSize: 12.5,
        },
    });