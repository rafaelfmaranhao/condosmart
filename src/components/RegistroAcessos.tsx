import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { AcessoItem } from "@/services/portariaOperacaoService";

interface RegistroAcessComponentProps {
    acessos: AcessoItem[];
    carregando?: boolean;
}
export function RegistroAcessComponent({ acessos, carregando }: RegistroAcessComponentProps) {
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);

    return (
        <View style={styles.card}>
            <View style={styles.headerCard}>
                <Text style={styles.cardTitulo}>
                    Registro de Acessos
                </Text>
                <TouchableOpacity>
                    <Text style={styles.subtitulo}>
                        Ver mais
                    </Text>
                </TouchableOpacity>
            </View>
            {carregando ? (
                <ActivityIndicator
                    color={ehEscuro ? cores.primaria : cores.primariaEscura}
                    style={{ marginVertical: 16 }}
                />
            ) : acessos.length === 0 ? (
                <Text style={styles.textoVazio}>Nenhum acesso registrado hoje.</Text>
            ) : (
                acessos.map((visitante) => (
                    <TouchableOpacity key={visitante.id} style={styles.linhaComBorda} activeOpacity={0.7}>
                        <View style={styles.textBox}>
                            <Ionicons name="person" size={18} style={styles.icono} />
                            <View>
                                <Text style={styles.nomeVisitante}>{visitante.nome_visitante}</Text>
                                <Text style={styles.subtitulo}>
                                    Apto {visitante.unidade_numero} • {visitante.tipo}
                                </Text>
                            </View>
                        </View>
                        <Text style={styles.horaTexto}>{visitante.data_entrada}</Text>
                    </TouchableOpacity>
                ))
            )}
        </View>
    );
}
const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) =>
    StyleSheet.create({
        card: {
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 18,
            padding: 14,
            marginBottom: 14,
            elevation: 2,
        },
        headerCard: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
        },
        cardTitulo: {
            fontFamily: "Inter_700Bold",
            fontSize: 14,
            fontWeight: "700",
            color: cores.texto,
        },
        subtituloAction: {
            fontFamily: "Inter",
            fontSize: 12.5,
            color: ehEscuro ? cores.primaria : cores.primariaEscura,
            fontWeight: "600",
        },
        linhaComBorda: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: 10,
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },
        textBox: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
        },
        icono: {
            borderColor: ehEscuro ? cores.primariaBorda : "#d1e6f7",
            borderWidth: 1,
            borderRadius: 11,
            backgroundColor: ehEscuro ? cores.primariaFundo : "#d1e6f7",
            color: ehEscuro ? cores.primaria : cores.primariaEscura,
            padding: 8,
        },
        nomeVisitante: {
            fontSize: 13.5,
            fontWeight: "600",
            color: cores.texto,
        },
        subtitulo: {
            fontSize: 12,
            color: cores.textoSuave,
            marginTop: 2,
        },
        horaTexto: {
            fontSize: 12.5,
            color: cores.texto,
            fontWeight: "500",
        },
        textoVazio: {
            fontSize: 13,
            color: cores.textoSuave,
            textAlign: "center",
            marginVertical: 14,
        },
    });