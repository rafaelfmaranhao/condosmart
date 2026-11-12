import React from "react";
import { Redirect } from "expo-router";
import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from "react-native";
import { useAuth } from "@/screens/auth/AuthContext";
import { destinoContexto } from "@/utils/contextoAtivo";

export function EstadoSessao({ children }: { children: React.ReactNode }) {
    const { loadingAuth, erroSessao, revalidarSessao, logout } = useAuth();

    if (loadingAuth) return <View style={s.container}>
        <ActivityIndicator
            size="large"
            color="#227dc3"
        />

        <Text>Verificando seus acessos…</Text>
    </View>;

    if (erroSessao) return <View style={s.container}>
        <Text
            accessibilityRole="alert"
            style={s.texto}
        >{erroSessao}</Text>

        <TouchableOpacity
            style={s.botao}
            onPress={() => void revalidarSessao()}
        >
            <Text style={s.link}>Tentar novamente</Text>
        </TouchableOpacity>

        <TouchableOpacity
            style={s.botao}
            onPress={() => void logout()}
        >
            <Text style={s.link}>Sair da conta</Text>
        </TouchableOpacity>
    </View>;

    return <>{children}</>;
}

export function ProtecaoContexto({ papeis, children }: {
    papeis: string[];
    children: React.ReactNode
}) {
    const { usuario } = useAuth();

    if (!usuario?.vinculoId || !papeis.includes(usuario.papel ?? "")) return <Redirect href={destinoContexto(usuario)} />;

    return <>{children}</>;
}

const s = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        gap: 16,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F7F9FC"
    },

    texto: {
        fontSize: 16,
        textAlign: "center"
    },

    botao: {
        padding: 14,
        minHeight: 44,
        backgroundColor: "#EBF3FA",
        borderRadius: 8
    },

    link: { color: "#227dc3" }
});
