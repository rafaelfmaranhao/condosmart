import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

const documents = [
    { id: 1, nome: "Regras da área gourmet" },
    { id: 2, nome: "Convenção do Condominio" },
    { id: 3, nome: "Araiá do Condominio" },
];
export function DocumentCard() {
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);

    return (
        <View style={styles.card}>
            <View style={styles.headerCard}>
                <Text style={styles.cardTitulo}>
                    Documentos
                </Text>
                <TouchableOpacity style={styles.inserir}>
                    <Ionicons name="add" style={styles.subtitulo} color={cores.textoSuave} />
                    <Text style={styles.subtitulo}>
                        Inserir
                    </Text>
                </TouchableOpacity>
            </View>
            {documents.map((doc) => {
                return (
                    <View key={doc.id} style={styles.linhaComBorda}>
                        <Ionicons name="document-outline" size={20} style={styles.icono} />
                        <Text style={styles.nomeDocumento}>
                            {doc.nome}
                        </Text>
                        <TouchableOpacity>
                            <Ionicons
                                name="download-outline"
                                size={20}
                                color={ehEscuro ? cores.primaria : cores.primariaEscura}
                            />
                        </TouchableOpacity>
                    </View>
                );
            })}
        </View>
    );
}
const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        inserir: {
            flexDirection: "row",
            justifyContent: "center",
        },
        card: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 14,
            marginBottom: 14,
            elevation: 2,
        },
        linhaComBorda: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: 8,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },
        cardTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 14,
            fontWeight: "700",
            color: cores.texto,
            marginBottom: 8,
        },
        nomeDocumento: {
            color: cores.texto,
        },
        icono: {
            borderColor: ehEscuro ? cores.primariaBorda : "#d1e6f7",
            borderWidth: 1,
            borderRadius: 11,
            backgroundColor: ehEscuro ? cores.primariaFundo : "#d1e6f7",
            color: ehEscuro ? cores.primaria : cores.primariaEscura,
            padding: 10,
        },
        headerCard: {
            flexDirection: "row",
            justifyContent: "space-between",
        },
        subtitulo: {
            fontFamily: "Inter",
            fontSize: 12.5,
            color: cores.textoSuave,
            marginTop: 2,
        },
    });