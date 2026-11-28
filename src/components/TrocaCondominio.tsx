import { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ModalBase } from "./modals/ModalBase";
import { getPerfil, VinculoUsuario } from "@/services/authService";
import { useAuth } from "@/screens/auth/AuthContext";
import { candidatoUnico, destinoContexto, nomePapel, vinculosDoPerfil } from "@/utils/contextoAtivo";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export function TrocaCondominio({ condominioIdInicial, aoFechar, exibirBotao = true }: {
    condominioIdInicial?: string | null;
    aoFechar?: () => void;
    exibirBotao?: boolean
}) {
    const { usuario, selecionarContexto } = useAuth();
    const router = useRouter();
    const { cores } = useTema();
    const s = useEstilos(criarEstilos);

    const [visivel, setVisivel] = useState(false);
    const [vinculos, setVinculos] = useState<VinculoUsuario[]>([]);
    const [condominio, setCondominio] = useState<string | null>(null);
    const [papel, setPapel] = useState<string | null>(null);
    const [carregando, setCarregando] = useState(false);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    const pedido = useRef(0);

    async function abrir(id?: string) {
        const numero = ++pedido.current;

        setVisivel(true);
        setCarregando(true);
        setErro(null);
        setCondominio(id ?? null);
        setPapel(null);

        try {
            const perfil = await getPerfil();

            if (numero !== pedido.current) return;

            setVinculos(perfil.vinculos);

            if (id) setPapel(perfil.vinculos.some(v => v.condominio_id === id && v.papel === usuario?.papel) ? usuario!.papel! : null);
        } catch (e) {
            if (numero === pedido.current) setErro(e instanceof Error ? e.message : "Não foi possível consultar os condomínios.");
        }
        finally {
            if (numero === pedido.current) setCarregando(false);
        }
    }

    useEffect(() => {
        if (condominioIdInicial) void abrir(condominioIdInicial);
    }, [condominioIdInicial]);
    useEffect(() => () => {
        pedido.current += 1;
    }, []);

    function fechar() {
        pedido.current += 1;
        setVisivel(false);
        aoFechar?.();
    }

    async function selecionar(vinculo: VinculoUsuario) {
        setSalvando(true);
        setErro(null);

        try {
            const sessao = await selecionarContexto(vinculo.vinculo_id);

            fechar();
            router.replace(destinoContexto(sessao));
        }
        catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível trocar de condomínio.");
        }
        finally {
            setSalvando(false);
        }
    }

    const condominios = [...new Map(vinculos.map(v => [v.condominio_id, v.condominio_nome])).entries()];
    const papeis = [...new Set(vinculos.filter(v => v.condominio_id === condominio).map(v => v.papel))];
    const candidatos = papel && condominio ? vinculosDoPerfil(vinculos, condominio, papel) : [];
    const unico = candidatoUnico(candidatos);

    return <>
        {exibirBotao && <TouchableOpacity
            accessibilityRole="button"
            style={s.botao}
            onPress={() => void abrir()}
        >
            <Text style={s.link}>Trocar condomínio</Text>
        </TouchableOpacity>}
        <ModalBase
            visivel={visivel}
            onFechar={fechar}
            titulo="Trocar condomínio"
            subtitulo="Escolha o condomínio que deseja acompanhar"
            salvando={salvando}
            erro={erro}
        >
            {carregando ? <ActivityIndicator color={cores.primaria} /> : erro && vinculos.length === 0 ? <TouchableOpacity
                style={s.botao}
                onPress={() => void abrir(condominio ?? undefined)}
            >
                <Text style={s.link}>Tentar novamente</Text>
            </TouchableOpacity> : <View style={s.lista}>
                {!condominio ? condominios.map(([id, nome]) => <TouchableOpacity
                    key={id}
                    style={s.card}
                    accessibilityRole="button"
                    onPress={() => {
                        setCondominio(id);
                        setPapel(vinculos.some(v => v.condominio_id === id && v.papel === usuario?.papel) ? usuario!.papel! : null);
                    }}
                >
                    <Text style={s.nome}>{nome}</Text>

                    {id === usuario?.condominioId && <Text style={s.descricao}>Condomínio atual</Text>}
                </TouchableOpacity>) : <>
                    <Text style={s.nome}>{condominios.find(([id]) => id === condominio)?.[1] ?? "Condomínio indisponível"}</Text>
                    {papel ? <Text style={s.descricao}>Perfil: {nomePapel(papel)}. Seu perfil foi mantido quando disponível.</Text> : <Text style={s.descricao}>Seu perfil atual não está disponível aqui. Escolha um perfil vinculado para continuar.</Text>}
                    {!papel && papeis.map(p => <TouchableOpacity
                        key={p}
                        style={s.card}
                        onPress={() => setPapel(p)}
                    >
                        <Text style={s.link}>{nomePapel(p)}</Text>
                    </TouchableOpacity>)}
                    {unico ? <TouchableOpacity
                        disabled={salvando}
                        style={s.card}
                        accessibilityRole="button"
                        onPress={() => void selecionar(unico)}
                    >
                        <Text style={s.link}>Continuar como {nomePapel(unico.papel)}</Text>

                        {unico.tipo === "unidade" && <Text style={s.descricao}>Bloco {unico.bloco} · Unidade {unico.unidade}</Text>}
                    </TouchableOpacity> : candidatos.map(v => <TouchableOpacity
                        key={v.vinculo_id}
                        disabled={salvando}
                        style={s.card}
                        onPress={() => void selecionar(v)}
                    >
                        <Text style={s.link}>Bloco {v.bloco} · Unidade {v.unidade}</Text>
                    </TouchableOpacity>)}
                    {candidatos.length > 1 && <Text style={s.descricao}>Escolha uma unidade para este perfil.</Text>}
                    <TouchableOpacity
                        style={s.botao}
                        disabled={salvando}
                        onPress={() => {
                            setCondominio(null);
                            setPapel(null);
                            setErro(null);
                        }}
                    >
                        <Text style={s.link}>Voltar aos condomínios</Text>
                    </TouchableOpacity>
                </>}

                {condominios.length === 0 && <Text style={s.descricao}>Nenhum vínculo ativo encontrado. Atualize seus acessos.</Text>}
            </View>}
        </ModalBase>
    </>;
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) => StyleSheet.create({
    lista: { gap: 12 },

    card: {
        padding: 16,
        minHeight: 52,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: ehEscuro ? cores.borda : "#DDE6EF",
        backgroundColor: ehEscuro ? cores.superficieSecundaria : "transparent",
        gap: 6
    },

    botao: {
        minHeight: 44,
        padding: 12,
        justifyContent: "center"
    },

    link: {
        fontSize: 14,
        color: cores.primaria,
        fontFamily: "Inter_500Medium"
    },

    nome: {
        fontSize: 16,
        fontFamily: "Inter_600SemiBold",
        color: ehEscuro ? cores.texto : "#24374B"
    },

    descricao: {
        fontSize: 13,
        lineHeight: 20,
        color: cores.neutroBadge
    }
});
