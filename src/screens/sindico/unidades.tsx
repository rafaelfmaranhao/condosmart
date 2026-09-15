import { 
    ScrollView,
    View,
    Text,
    TouchableOpacity
 } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function UnidadesScreen(){
    const inserts = useSafeAreaInsets();
    return(
        <ScrollView contentContainerStyle={[{paddingTop: inserts.top + 12}]}>
            <View>
                <Text>
                    Unidades
                </Text>
            </View>
        </ScrollView>
    )

}