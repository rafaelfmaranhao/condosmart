import { 
    View,
    Text,
    ScrollView
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export function PortariaScreen(){
    const inserts = useSafeAreaInsets()
    return(
        <ScrollView contentContainerStyle={[{paddingTop:inserts.top + 12 }]}>
            <View >
                <Text>
                    Portaria
                </Text>
            </View>
        </ScrollView>
        
    )
}