import React from "react";
import { Redirect } from "expo-router";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import TelaContingencia from "@/components/TelaContingencia";
import { useAuth } from "@/screens/auth/AuthContext";
import { destinoContexto } from "@/utils/contextoAtivo";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export function EstadoSessao({ children }: { children: React.ReactNode }) {
    const { loadingAuth, erroSessao, revalidarSessao, logout } = useAuth();
    const { cores } = useTema();
    const s = useEstilos(criarEstilos);

    if (loadingAuth) return <View style={s.container}>
        <ActivityIndicator
            size="large"
            color={cores.primaria}
        />

        <Text style={s.texto}>Verificando seus acessos…</Text>
    </View>;

    if (erroSessao) {
        return (
            <TelaContingencia
                titulo="Acesso temporariamente indisponível"
                descricao={erroSessao}
                onTentarNovamente={() => revalidarSessao()}
                onSair={logout}
            />
        );
    }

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

const criarEstilos = (cores: PaletaTema) => StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        gap: 16,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: cores.fundo
    },
    texto: {
        color: cores.texto
    }
});
