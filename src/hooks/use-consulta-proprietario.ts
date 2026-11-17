import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

export function useConsultaProprietario<T>(chave: string, consultar: () => Promise<T>) {
    const [resultado, setResultado] = useState<{ chave: string; dados: T } | null>(null);
    const [falha, setFalha] = useState<{ chave: string; mensagem: string } | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);
    const requisicao = useRef(0);

    const carregar = useCallback(
        async (refresh = false) => {
            const numero = ++requisicao.current;

            setFalha(null);
            setCarregando(!refresh);
            setAtualizando(refresh);

            try {
                const dados = await consultar();

                if (numero === requisicao.current) setResultado({ chave, dados });
            } catch (e: unknown) {
                if (numero !== requisicao.current) return;

                const erro = e as { response?: { data?: { erro?: string } }; message?: string };

                setFalha({
                    chave,
                    mensagem:
                        erro.response?.data?.erro ??
                        "Não foi possível carregar os dados. Tente novamente.",
                });
            } finally {
                if (numero === requisicao.current) {
                    setCarregando(false);
                    setAtualizando(false);
                }
            }
        },
        [chave, consultar],
    );

    useFocusEffect(
        useCallback(() => {
            void carregar();

            return () => {
                requisicao.current += 1;
            };
        }, [carregar]),
    );

    const dados = resultado?.chave === chave ? resultado.dados : null;
    const erro = falha?.chave === chave ? falha.mensagem : null;

    return {
        dados,
        erro,
        carregando: carregando || (!dados && !erro),
        atualizando,
        atualizar: () => carregar(true),
    };
}
