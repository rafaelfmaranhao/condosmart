import {
    TouchableOpacity,
    Text,
    StyleSheet
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";


interface ButtonEnqueteProps {
    onPress?: () => void;
}

export function ButtonEnquete({ onPress }: ButtonEnqueteProps) {
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);

    return (
        <TouchableOpacity
            style={styles.botaoNovoAviso}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <Ionicons name="list-outline" size={16} color={cores.primaria} />
            <Text style={styles.botaoNovoAvisoTexto}>
                Nova Enquete
            </Text>
        </TouchableOpacity>
    );
}
const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        botaoNovoAviso: {
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            backgroundColor: cores.superficie,
            borderColor: ehEscuro ? cores.primariaBorda : "#67a2d0",
            borderWidth: 1,
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 8,
            elevation: 2,
            width: 160,
            justifyContent: "center",
        },
        botaoNovoAvisoTexto: {
            color: ehEscuro ? cores.primaria : "#67a2d0",
            fontFamily: "Inter_700Bold",
            fontSize: 12.5,
        },
    });