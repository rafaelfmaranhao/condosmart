import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { VinculoUsuario } from "@/services/authService";
import { limparTokens } from "@/services/authStorage";

export interface UserData {
    usuarioId: string;
    condominioId: string;
    condominioNome?: string;
    nome: string;
    email?: string;
    papel?: string;
    vinculos?: VinculoUsuario[];
}

interface AuthContextData {
    usuario: UserData | null;
    loadingAuth: boolean;
    login: (dadosLogin: UserData) => Promise<void>;
    logout: () => Promise<void>;
    atualizarSessao: (novosDados: Partial<UserData>) => Promise<void>;
    trocarCondominio: (condominioId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [usuario, setUsuario] = useState<UserData | null>(null);
    const [loadingAuth, setLoadingAuth] = useState(true);

    useEffect(() => {
        async function carregarDadosSalvos() {
            try {
                const dadosArmazenados = await AsyncStorage.getItem("@app_condominio:user");
                if (dadosArmazenados) {
                    setUsuario(JSON.parse(dadosArmazenados));
                }
            } catch (error) {
                console.error("Erro ao carregar dados do armazenamento", error);
            } finally {
                setLoadingAuth(false);
            }
        }

        carregarDadosSalvos();
    }, []);

    const login = async (dadosLogin: UserData) => {
        setUsuario(dadosLogin);
        await AsyncStorage.setItem("@app_condominio:user", JSON.stringify(dadosLogin));
    };

    const atualizarSessao = async (novosDados: Partial<UserData>) => {
        if (!usuario) return;
        const usuarioAtualizado: UserData = { ...usuario, ...novosDados };
        setUsuario(usuarioAtualizado);
        await AsyncStorage.setItem("@app_condominio:user", JSON.stringify(usuarioAtualizado));
    };

    const trocarCondominio = async (condominioId: string) => {
        if (!usuario) return;
        let vinculos = usuario.vinculos || [];
        let vinculoEncontrado = vinculos.find(v => v.condominio_id === condominioId);

        if (!vinculoEncontrado) {
            try {
                const { getPerfil } = await import("@/services/authService");
                const perfil = await getPerfil();
                vinculos = perfil.vinculos || [];
                vinculoEncontrado = vinculos.find(v => v.condominio_id === condominioId);
            } catch (err) {
                console.error("Erro ao sincronizar vínculos ao trocar condomínio:", err);
            }
        }

        if (!vinculoEncontrado) return;

        const usuarioAtualizado: UserData = {
            ...usuario,
            condominioId: vinculoEncontrado.condominio_id,
            condominioNome: vinculoEncontrado.condominio_nome,
            papel: vinculoEncontrado.papel,
            vinculos: vinculos,
        };

        setUsuario(usuarioAtualizado);
        await AsyncStorage.setItem("@app_condominio:user", JSON.stringify(usuarioAtualizado));
    };

    const logout = async () => {
        setUsuario(null);
        await AsyncStorage.removeItem("@app_condominio:user");
        await limparTokens();
    };

    return (
        <AuthContext.Provider value={{ usuario, loadingAuth, login, logout, atualizarSessao, trocarCondominio }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
