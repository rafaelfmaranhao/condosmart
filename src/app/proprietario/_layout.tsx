import { Slot } from "expo-router";
import { View } from "react-native";
import { useAuth } from "@/screens/auth/AuthContext";
import { ProtecaoContexto } from "@/components/ProtecaoContexto";

export default function ProprietarioLayout() {
    const { usuario } = useAuth();

    return <ProtecaoContexto papeis={["proprietario"]}>
        <View
            key={usuario?.vinculoId}
            style={{
                flex: 1,
                backgroundColor: "#F7F9FC"
            }}
        >
            <Slot />
        </View>
    </ProtecaoContexto>;
}
