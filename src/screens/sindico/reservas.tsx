import { 
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    TextInput
 } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export function ReservasScreen(){
    const inserts = useSafeAreaInsets()
    return(
        <ScrollView contentContainerStyle={[{paddingTop: inserts.top + 12}]}>
            <View>
                <Text>
                    Reservas
                </Text>
            </View>
        </ScrollView>
    )
}