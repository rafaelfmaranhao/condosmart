import { 
    View,
    TouchableOpacity,
    Text,
    StyleSheet,
    Modal,
    Pressable
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useState } from "react"
export function ButtonAviso(){
    const [modalVisivel, setModalVisivel] = useState(false)
    return(
        <View>
            <TouchableOpacity 
            style={styles.botaoNovoAviso}
            onPress={()=>setModalVisivel(true)}
            >
            <Ionicons name="add" size={16} color="#FFFFFF"/>
            <Text style={styles.botaoNovoAvisoTexto}>
                Novo aviso
            </Text>
            </TouchableOpacity>
            <Modal
            animationType="slide"
            transparent={true}
            visible={modalVisivel}
            onRequestClose={() => setModalVisivel(false)}
            >
                <Text>
                    ola
                </Text>
            </Modal>
        </View>
        
    )
}
const styles = StyleSheet.create({
    botaoNovoAviso: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#67a2d0',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 8,
        elevation: 2,
        width: 160,
        justifyContent: 'center'
    },
    botaoNovoAvisoTexto: {
        color: '#FFFFFF',
        fontFamily: 'Inter_700Bold',
        fontSize: 12.5,
        fontWeight: '600',
    },
})