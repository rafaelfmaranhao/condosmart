import { 
    View,
    TouchableOpacity,
    Text,
    StyleSheet
} from "react-native"
import { Ionicons } from "@expo/vector-icons"


interface ButtonEnqueteProps {
    onPress?: () => void;
}

export function ButtonEnquete({ onPress }: ButtonEnqueteProps){
    return(
        <TouchableOpacity 
            style={styles.botaoNovoAviso}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <Ionicons name="list-outline" size={16} color='#227dc3'/>
            <Text style={styles.botaoNovoAvisoTexto}>
                Nova Enquete
            </Text>
        </TouchableOpacity>
    )
}
const styles = StyleSheet.create({
    botaoNovoAviso: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#FFFF',
        borderColor: '#67a2d0',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
        elevation: 2,
        width: 160,
        justifyContent: 'center'
    },
    botaoNovoAvisoTexto: {
        color: '#67a2d0',
        fontFamily: 'Inter_700Bold',
        fontSize: 12.5,
        fontWeight: '600',
    },
})