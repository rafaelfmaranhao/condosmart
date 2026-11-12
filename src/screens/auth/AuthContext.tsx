import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getPerfil, PerfilUsuario } from "@/services/authService";
import { getAccessToken, limparTokens } from "@/services/authStorage";
import { construirSessao, UserData } from "@/utils/contextoAtivo";

export type { UserData } from "@/utils/contextoAtivo";

const STORAGE_KEY = "@app_condominio:user";

interface AuthContextData {
    usuario: UserData | null;
    loadingAuth: boolean;
    erroSessao: string | null;
    login: (perfil: PerfilUsuario) => Promise<void>;
    logout: () => Promise<void>;
    revalidarSessao: (exibirCarregamento?: boolean) => Promise<void>;
    selecionarContexto: (vinculoId: string) => Promise<UserData>;
    selecionarPerfil: (vinculoId: string) => Promise<UserData>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [usuario, setUsuario] = useState<UserData | null>(null);
    const [loadingAuth, setLoadingAuth] = useState(true);
    const [erroSessao, setErroSessao] = useState<string | null>(null);

    const atual = useRef<UserData | null>(null);
    const operacao = useRef(0);
    const filaStorage = useRef(Promise.resolve());

    const persistir = useCallback(async (sessao: UserData | null, numero: number) => {
        filaStorage.current = filaStorage.current.catch(() => { }).then(async () => {
            if (numero !== operacao.current) return;

            if (sessao) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sessao));
            else await AsyncStorage.removeItem(STORAGE_KEY);
        });
        await filaStorage.current;

        if (numero !== operacao.current) return;

        atual.current = sessao;
        setUsuario(sessao);
    }, []);

    const logout = useCallback(async () => {
        const numero = ++operacao.current;

        atual.current = null;
        setUsuario(null);
        setErroSessao(null);
        setLoadingAuth(false);
        await limparTokens();
        await persistir(null, numero);
    }, [persistir]);

    const revalidarSessao = useCallback(async (exibirCarregamento = true) => {
        const numero = ++operacao.current;

        if (exibirCarregamento) setLoadingAuth(true);

        setErroSessao(null);

        try {
            if (!await getAccessToken()) {
                await persistir(null, numero);

                return;
            }

            let anterior = atual.current;

            if (!anterior) {
                const salvo = await AsyncStorage.getItem(STORAGE_KEY);

                try {
                    anterior = salvo ? JSON.parse(salvo) : null;
                } catch {
                    anterior = null;
                }
            }

            const perfil = await getPerfil();

            if (numero === operacao.current) await persistir(construirSessao(perfil, anterior ?? undefined), numero);
        } catch (erro: unknown) {
            if (numero !== operacao.current) return;

            if ((erro as { status?: number }).status === 401) {
                await limparTokens();
                await persistir(null, numero);
            } else setErroSessao("Não foi possível verificar seus acessos. Confira sua conexão e tente novamente.");
        } finally {
            if (numero === operacao.current) setLoadingAuth(false);
        }
    }, [persistir]);

    useEffect(() => {
        void revalidarSessao();

        const assinatura = AppState.addEventListener("change", estado => {
            if (estado === "active" && atual.current) void revalidarSessao();
        });

        const foco = () => {
            if (atual.current && document.visibilityState === "visible") void revalidarSessao();
        };

        if (typeof document !== "undefined") document.addEventListener("visibilitychange", foco);

        return () => {
            operacao.current += 1;
            assinatura.remove();

            if (typeof document !== "undefined") document.removeEventListener("visibilitychange", foco);
        };
    }, [revalidarSessao]);

    const login = async (perfil: PerfilUsuario) => {
        const numero = ++operacao.current;

        await persistir(construirSessao(perfil), numero);

        if (numero === operacao.current) {
            setErroSessao(null);
            setLoadingAuth(false);
        }
    };

    const selecionarContexto = async (vinculoId: string, somentePerfil = false) => {
        const numero = ++operacao.current;
        const condominioOrigem = atual.current?.condominioId;

        try {
            const perfil = await getPerfil();

            if (numero !== operacao.current) throw new Error("A seleção foi substituída por outra operação.");

            const sessao = construirSessao(perfil, undefined, vinculoId);

            if (somentePerfil && (!condominioOrigem || sessao.condominioId !== condominioOrigem)) {
                throw new Error("A troca de perfil deve manter o condomínio atual. Use o Menu para trocar de condomínio.");
            }

            await persistir(sessao, numero);

            if (numero !== operacao.current) throw new Error("A seleção foi substituída por outra operação.");

            setErroSessao(null);

            if (!sessao.vinculoId) throw new Error("Este vínculo não está mais disponível. Escolha outro acesso.");

            return sessao;
        } catch (erro) {
            if (numero === operacao.current && (erro as { status?: number }).status === 401) await logout();

            throw erro;
        }
    };

    const selecionarPerfil = (vinculoId: string) => selecionarContexto(vinculoId, true);

    return <AuthContext.Provider
        value={{
            usuario,
            loadingAuth,
            erroSessao,
            login,
            logout,
            revalidarSessao,
            selecionarContexto,
            selecionarPerfil
        }}
    >
        {children}
    </AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
