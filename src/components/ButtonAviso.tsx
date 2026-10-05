import { 
    View,
    TouchableOpacity,
    Text,
    StyleSheet,
    Modal,
    Pressable
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useState } from "react";

interface ButtonAvisoProps {
    onPress: () => void;
}  
export function ButtonAviso({onPress}: ButtonAvisoProps ){
 
     
    return(
        <View>
            <TouchableOpacity 
                style={styles.botaoNovoAviso}
                onPress={onPress}
            >
            <Ionicons name="add" size={16} color="#FFFFFF"/>
            <Text style={styles.botaoNovoAvisoTexto}>
                Novo aviso
            </Text>
            </TouchableOpacity>
        </View>
        
    )
}
const styles = StyleSheet.create({
    botaoNovoAviso: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#227dc3',
        borderRadius: 8,
        paddingVertical: 14,
        elevation: 2,
        width: 150,
        justifyContent: 'center'
    },
    botaoNovoAvisoTexto: {
        color: '#FFFFFF',
        fontFamily: 'Inter_700Bold',
        fontSize: 12.5,
        fontWeight: '600',
    },
})