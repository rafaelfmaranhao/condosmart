import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Platform, useColorScheme as useRNColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import {
    ModoTema,
    PaletaTema,
    TEMA_CLARO,
    TEMA_ESCURO,
    TemaEfetivo,
} from "@/constants/theme";

const CHAVE_STORAGE = "condosmart_tema";

function modoValido(valor: string | null): valor is ModoTema {
    return valor === "claro" || valor === "escuro" || valor === "sistema";
}

function lerModoWebInicial(): ModoTema {
    if (Platform.OS !== "web" || typeof window === "undefined") {
        return "sistema";
    }
    try {
        const salvo = window.localStorage.getItem(CHAVE_STORAGE);
        return modoValido(salvo) ? salvo : "sistema";
    } catch {
        return "sistema";
    }
}

export interface ThemeContextValue {
    modo: ModoTema;
    temaEfetivo: TemaEfetivo;
    ehEscuro: boolean;
    cores: PaletaTema;
    setModo: (novoModo: ModoTema) => void;
    alternarTema: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
    modo: "sistema",
    temaEfetivo: "light",
    ehEscuro: false,
    cores: TEMA_CLARO,
    setModo: () => {},
    alternarTema: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const esquemaDispositivo = useRNColorScheme();
    const [modo, setModoEstado] = useState<ModoTema>(lerModoWebInicial);

    useEffect(() => {
        if (Platform.OS === "web") return;
        let ativo = true;
        AsyncStorage.getItem(CHAVE_STORAGE)
            .then((salvo) => {
                if (ativo && modoValido(salvo)) {
                    setModoEstado(salvo);
                }
            })
            .catch(() => {});
        return () => {
            ativo = false;
        };
    }, []);

    const temaEfetivo: TemaEfetivo =
        modo === "sistema"
            ? esquemaDispositivo === "dark"
                ? "dark"
                : "light"
            : modo === "escuro"
              ? "dark"
              : "light";

    const ehEscuro = temaEfetivo === "dark";
    const cores = ehEscuro ? TEMA_ESCURO : TEMA_CLARO;

    useEffect(() => {
        if (Platform.OS === "web" && typeof document !== "undefined") {
            document.documentElement.style.colorScheme = ehEscuro ? "dark" : "light";
            document.documentElement.dataset.theme = temaEfetivo;
            document.body.style.backgroundColor = cores.fundo;
            const meta = document.querySelector('meta[name="theme-color"]');
            if (meta) {
                meta.setAttribute("content", cores.fundo);
            }
            return;
        }
        SystemUI.setBackgroundColorAsync(cores.fundo).catch(() => {});
    }, [ehEscuro, temaEfetivo, cores.fundo]);

    const setModo = useCallback((novoModo: ModoTema) => {
        setModoEstado(novoModo);
        if (Platform.OS === "web" && typeof window !== "undefined") {
            try {
                window.localStorage.setItem(CHAVE_STORAGE, novoModo);
            } catch {}
            return;
        }
        AsyncStorage.setItem(CHAVE_STORAGE, novoModo).catch(() => {});
    }, []);

    const alternarTema = useCallback(() => {
        setModo(ehEscuro ? "claro" : "escuro");
    }, [ehEscuro, setModo]);

    const valor = useMemo<ThemeContextValue>(
        () => ({
            modo,
            temaEfetivo,
            ehEscuro,
            cores,
            setModo,
            alternarTema,
        }),
        [modo, temaEfetivo, ehEscuro, cores, setModo, alternarTema],
    );

    return (
        <ThemeContext.Provider value={valor}>
            <StatusBar style={ehEscuro ? "light" : "dark"} />
            {children}
        </ThemeContext.Provider>
    );
}

export function useTema(): ThemeContextValue {
    return useContext(ThemeContext);
}

export function useEstilos<T>(criar: (cores: PaletaTema, ehEscuro: boolean) => T): T {
    const { cores, ehEscuro } = useTema();
    return useMemo(() => criar(cores, ehEscuro), [criar, cores, ehEscuro]);
}
