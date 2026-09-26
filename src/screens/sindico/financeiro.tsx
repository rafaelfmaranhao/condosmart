import { 
    View,
    Text,
    ScrollView,
    StyleSheet
 } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function FinacasSindico(){
    const insets = useSafeAreaInsets()
    return(
        <ScrollView style={styles.container} contentContainerStyle={[styles.container,{paddingTop:insets.top + 12}]} >
            <View>
                <Text>
                    Tela de Finanças
                </Text>
            </View>
        </ScrollView>
        
    )
}
const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor: '#F7F9FC',
    }
})