import { 
    TouchableOpacity,
    Text,
    StyleSheet
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ButtonAvisoProps {
    onPress?: () => void;
}  
export function ButtonAviso({onPress}: ButtonAvisoProps ){
    return(
        <TouchableOpacity 
            style={styles.botaoNovoAviso}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <Ionicons name="add" size={16} color="#FFFFFF"/>
            <Text style={styles.botaoNovoAvisoTexto}>
                Novo aviso
            </Text>
        </TouchableOpacity>
    )
}
const styles = StyleSheet.create({
    botaoNovoAviso: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: '#227dc3',
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 12,
        elevation: 2,
        justifyContent: 'center',
        flexShrink: 0,
    },
    botaoNovoAvisoTexto: {
        color: '#FFFFFF',
        fontFamily: 'Inter_700Bold',
        fontSize: 12.5,
        fontWeight: '600',
    },
})