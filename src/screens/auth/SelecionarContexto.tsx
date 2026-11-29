import { useState, useEffect } from "react";
import { Redirect, useRouter } from "expo-router";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/screens/auth/AuthContext";
import { candidatoUnico, destinoContexto, nomePapel, vinculosDoPerfil } from "@/utils/contextoAtivo";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

type Icone = keyof typeof Ionicons.glyphMap;

const perfis: Record<string, {
    icone: Icone;
    descricao: string
}> = {
    sindico: {
        icone: "business-outline",
        descricao: "Acompanhe a gestão e as atividades do condomínio."
    },

    proprietario: {
        icone: "key-outline",
        descricao: "Acesse sua área de proprietário e suas unidades."
    },

    morador: {
        icone: "home-outline",
        descricao: "Acesse os serviços e o dia a dia da sua unidade."
    },

    porteiro: {
        icone: "shield-checkmark-outline",
        descricao: "Acesse o perfil vinculado à portaria."
    },
};

function OpcaoContexto({ titulo, descricao, icone, atual, carregando, desabilitado, onPress }: {
    titulo: string;
    descricao: string;
    icone: Icone;
    atual?: boolean;
    carregando?: boolean;
    desabilitado: boolean;
    onPress: () => void;
}) {
    const { cores, ehEscuro } = useTema();
    const s = useEstilos(criarEstilos);

    return <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${titulo}. ${descricao}${atual ? ". Seleção atual" : ""}`}
        accessibilityState={{
            selected: Boolean(atual),
            disabled: desabilitado,
            busy: Boolean(carregando)
        }}
        disabled={desabilitado}
        activeOpacity={0.7}
        style={[s.opcao, atual && s.opcaoAtiva, desabilitado && !carregando && s.opcaoDesabilitada]}
        onPress={onPress}
    >
        <View style={[s.iconeOpcao, atual && s.iconeOpcaoAtivo]}>
            <Ionicons
                name={icone}
                size={23}
                color={atual ? cores.branco : cores.primaria}
            />
        </View>

        <View style={s.opcaoCorpo}>
            <View style={s.opcaoTituloLinha}>
                <Text style={s.nome}>{titulo}</Text>

                {atual && <View style={s.badge}>
                    <Text style={s.badgeTexto}>Atual</Text>
                </View>}
            </View>

            <Text style={s.opcaoDescricao}>{descricao}</Text>
        </View>

        {carregando ? <ActivityIndicator
            color={cores.primaria}
            size="small"
        /> : <Ionicons
            name={atual ? "checkmark-circle" : "chevron-forward"}
            size={atual ? 22 : 18}
            color={atual ? cores.primaria : (ehEscuro ? cores.textoSuave : "#8D9CAD")}
        />}
    </TouchableOpacity>;
}

export default function SelecionarContexto() {
    const { usuario, selecionarContexto, selecionarPerfil, revalidarSessao, logout } = useAuth();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { cores, ehEscuro } = useTema();
    const s = useEstilos(criarEstilos);

    const [condominioInicial, setCondominioInicial] = useState<string | null>(null);
    const [papelEscolhido, setPapelEscolhido] = useState<string | null>(null);
    const [selecionando, setSelecionando] = useState<string | null>(null);
    const [erro, setErro] = useState("");

    useEffect(() => {
        void revalidarSessao(false);
    }, [revalidarSessao]);

    if (!usuario) return <Redirect href="/auth/login" />;

    const trocaPerfil = Boolean(usuario.vinculoId);
    const condominios = [...new Map(usuario.vinculos.map(v => [v.condominio_id, v.condominio_nome])).entries()];
    const condominioFiltro = trocaPerfil ? usuario.condominioId : condominioInicial ?? (condominios.length === 1 ? condominios[0][0] : null);
    const vinculos = usuario.vinculos.filter(v => v.condominio_id === condominioFiltro);
    const papeis = [...new Set(vinculos.map(v => v.papel))];
    const candidatos = papelEscolhido && condominioFiltro ? vinculosDoPerfil(vinculos, condominioFiltro, papelEscolhido) : [];
    const nomeCondominio = condominios.find(([id]) => id === condominioFiltro)?.[1];
    const primeiroNome = usuario.nome.trim().split(/\s+/)[0] || "";
    const ocupado = selecionando !== null;
    const semVinculos = usuario.vinculos.length === 0;
    const podeVoltar = trocaPerfil || Boolean(papelEscolhido || condominioInicial);

    function voltar() {
        setErro("");

        if (papelEscolhido) setPapelEscolhido(null);
        else if (!trocaPerfil && condominioInicial) setCondominioInicial(null);
        else if (router.canGoBack()) router.back();
        else router.replace(destinoContexto(usuario));
    }

    async function selecionar(id: string) {
        setErro("");
        setSelecionando(id);

        try {
            const sessao = await (trocaPerfil ? selecionarPerfil(id) : selecionarContexto(id));

            router.replace(destinoContexto(sessao));
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível selecionar o acesso.");
        } finally {
            setSelecionando(null);
        }
    }

    return <ScrollView
        style={s.fundo}
        contentContainerStyle={[s.pagina, {
            paddingTop: insets.top + 28,
            paddingBottom: insets.bottom + 28
        }]}
        showsVerticalScrollIndicator={false}
    >
        <View style={s.conteudo}>
            <View style={s.topo}>
                <View style={s.marcaLinha}>
                    <Image
                        source={require("@/assets/images/icon-192.png")}
                        style={s.marcaLogo}
                        resizeMode="contain"
                        accessibilityLabel="Logo CondoSmart"
                    />

                    <Text style={s.marca}>CondoSmart</Text>
                </View>

                {podeVoltar && <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Voltar"
                    disabled={ocupado}
                    onPress={voltar}
                    style={s.voltar}
                >
                    <Ionicons
                        name="arrow-back"
                        size={17}
                        color={cores.neutroBadge}
                    />

                    <Text style={s.voltarTexto}>Voltar</Text>
                </TouchableOpacity>}
            </View>

            <View style={s.cabecalho}>
                <Text style={s.avatarTexto}>{primeiroNome}</Text>

                <Text style={s.sobretitulo}>SEU ESPAÇO NO CONDOMÍNIO</Text>

                <Text
                    accessibilityRole="header"
                    style={s.titulo}
                >{papelEscolhido ? "Escolha a unidade" : trocaPerfil ? "Como deseja acessar?" : "Bem-vindo ao CondoSmart"}</Text>

                <Text style={s.descricao}>{papelEscolhido ? `Selecione a unidade para continuar como ${nomePapel(papelEscolhido).toLocaleLowerCase("pt-BR")}.` : trocaPerfil ? "Escolha o perfil que deseja utilizar neste condomínio." : "Selecione seu acesso para acompanhar o condomínio."}</Text>
            </View>

            <View style={s.painel}>
                {nomeCondominio && <View style={s.contexto}>
                    <View style={s.predioIcone}>
                        <Ionicons
                            name="business-outline"
                            size={21}
                            color={cores.primaria}
                        />
                    </View>

                    <View style={s.opcaoCorpo}>
                        <Text style={s.contextoRotulo}>{trocaPerfil ? "CONDOMÍNIO ATUAL" : "CONDOMÍNIO SELECIONADO"}</Text>

                        <Text style={s.contextoNome}>{nomeCondominio}</Text>
                    </View>

                    {trocaPerfil && <Ionicons
                        name="lock-closed-outline"
                        size={16}
                        color={ehEscuro ? cores.textoSuave : "#7890A5"}
                    />}
                </View>}

                <View style={s.painelCorpo}>
                    <View style={s.secaoTopo}>
                        <Text style={s.secaoTitulo}>{semVinculos ? "Seus acessos" : !condominioFiltro ? "Seus condomínios" : papelEscolhido ? "Unidades vinculadas" : "Perfis disponíveis"}</Text>

                        {!semVinculos && <Text style={s.contagem}>{!condominioFiltro ? condominios.length : papelEscolhido ? candidatos.length : papeis.length}</Text>}
                    </View>

                    {erro ? <View
                        accessibilityRole="alert"
                        style={s.erro}
                    >
                        <Ionicons
                            name="alert-circle-outline"
                            size={19}
                            color={cores.erro}
                        />

                        <Text style={s.erroTexto}>{erro}</Text>
                    </View> : null}

                    {!condominioFiltro && condominios.map(([id, nome]) => <OpcaoContexto
                        key={id}
                        titulo={nome}
                        descricao="Selecionar este condomínio"
                        icone="business-outline"
                        desabilitado={ocupado}
                        onPress={() => {
                            setErro("");
                            setCondominioInicial(id);
                        }}
                    />)}

                    {!papelEscolhido && papeis.map(p => {
                        const info = perfis[p] ?? {
                            icone: "person-outline" as Icone,
                            descricao: "Acesse sua área no condomínio."
                        };

                        return <OpcaoContexto
                            key={p}
                            titulo={nomePapel(p)}
                            descricao={info.descricao}
                            icone={info.icone}
                            atual={trocaPerfil && usuario.papel === p}
                            carregando={vinculos.some(v => v.papel === p && v.vinculo_id === selecionando)}
                            desabilitado={ocupado}
                            onPress={() => {
                                const opcoes = vinculosDoPerfil(vinculos, condominioFiltro!, p);
                                const unico = candidatoUnico(opcoes, trocaPerfil ? usuario.unidadeId : undefined);

                                if (unico) void selecionar(unico.vinculo_id);
                                else {
                                    setErro("");
                                    setPapelEscolhido(p);
                                }
                            }}
                        />;
                    })}

                    {candidatos.map(v => <OpcaoContexto
                        key={v.vinculo_id}
                        titulo={`Unidade ${v.unidade}`}
                        descricao={`Bloco ${v.bloco} · ${nomePapel(v.papel)}`}
                        icone="home-outline"
                        atual={usuario.vinculoId === v.vinculo_id}
                        carregando={selecionando === v.vinculo_id}
                        desabilitado={ocupado}
                        onPress={() => void selecionar(v.vinculo_id)}
                    />)}

                    {semVinculos && <View style={s.vazio}>
                        <View style={s.vazioIcone}>
                            <Ionicons
                                name="people-outline"
                                size={30}
                                color={ehEscuro ? cores.textoSuave : "#7890A5"}
                            />
                        </View>

                        <Text style={s.nome}>Seu acesso ainda não foi vinculado</Text>

                        <Text style={s.descricao}>Peça ao síndico para associar seu e-mail à unidade. Quando estiver pronto, atualize seus acessos abaixo.</Text>
                    </View>}

                    {trocaPerfil && <View style={s.nota}>
                        <Ionicons
                            name="information-circle-outline"
                            size={17}
                            color={ehEscuro ? cores.textoSuave : "#7890A5"}
                        />

                        <Text style={s.notaTexto}>A troca de perfil mantém o condomínio atual. Para trocar de condomínio, acesse o Menu.</Text>
                    </View>}
                </View>

                <View style={s.painelRodape}>
                    {trocaPerfil && <TouchableOpacity
                        accessibilityRole="button"
                        disabled={ocupado}
                        onPress={() => router.replace(destinoContexto(usuario))}
                        activeOpacity={0.8}
                        style={[s.primario, ocupado && s.opcaoDesabilitada]}
                    >
                        <Text style={s.primarioTexto}>Continuar como {nomePapel(usuario.papel ?? "").toLocaleLowerCase("pt-BR")}</Text>

                        <Ionicons
                            name="arrow-forward"
                            size={17}
                            color={cores.branco}
                        />
                    </TouchableOpacity>}

                    {papelEscolhido && <TouchableOpacity
                        accessibilityRole="button"
                        disabled={ocupado}
                        style={s.secundario}
                        onPress={() => {
                            setErro("");
                            setPapelEscolhido(null);
                        }}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={16}
                            color={cores.primaria}
                        />

                        <Text style={s.secundarioTexto}>Voltar aos perfis</Text>
                    </TouchableOpacity>}

                    {!trocaPerfil && condominioInicial && !papelEscolhido && <TouchableOpacity
                        accessibilityRole="button"
                        disabled={ocupado}
                        style={s.secundario}
                        onPress={() => setCondominioInicial(null)}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={16}
                            color={cores.primaria}
                        />

                        <Text style={s.secundarioTexto}>Voltar aos condomínios</Text>
                    </TouchableOpacity>}

                    {semVinculos && <TouchableOpacity
                        accessibilityRole="button"
                        style={s.secundario}
                        onPress={() => router.push("/auth/condominio")}
                    >
                        <Text style={s.secundarioTexto}>Quero cadastrar um condomínio</Text>
                    </TouchableOpacity>}

                    <TouchableOpacity
                        accessibilityRole="button"
                        disabled={ocupado}
                        style={s.secundario}
                        onPress={() => void revalidarSessao()}
                    >
                        <Ionicons
                            name="refresh-outline"
                            size={16}
                            color={cores.neutroBadge}
                        />

                        <Text style={s.atualizarTexto}>Atualizar acessos</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={s.rodape}>
                <View style={s.conta}>
                    <Ionicons
                        name="person-circle-outline"
                        size={18}
                        color={ehEscuro ? cores.textoSuave : "#7890A5"}
                    />

                    <Text style={s.contaTexto}>{usuario.email || primeiroNome}</Text>
                </View>

                <TouchableOpacity
                    accessibilityRole="button"
                    disabled={ocupado}
                    style={s.sair}
                    onPress={() => void logout()}
                >
                    <Ionicons
                        name="log-out-outline"
                        size={17}
                        color={cores.erro}
                    />

                    <Text style={s.sairTexto}>Sair</Text>
                </TouchableOpacity>
            </View>
        </View>
    </ScrollView>;
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) => StyleSheet.create({
    fundo: {
        flex: 1,
        backgroundColor: cores.fundo
    },

    pagina: {
        flexGrow: 1,
        paddingHorizontal: 20,
        justifyContent: "center"
    },

    conteudo: {
        width: "100%",
        maxWidth: 600,
        alignSelf: "center",
        gap: 24
    },

    topo: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 12
    },

    marcaLinha: {
        flexDirection: "row",
        alignItems: "center",
        gap: 9
    },

    marcaLogo: {
        width: 36,
        height: 36,
        borderRadius: 9
    },

    marca: {
        fontFamily: "Inter_700Bold",
        fontSize: 19,
        color: ehEscuro ? cores.primaria : cores.primariaEscura
    },

    voltar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        minHeight: 44,
        paddingHorizontal: 8
    },

    voltarTexto: {
        fontFamily: "Inter_500Medium",
        fontSize: 12,
        color: cores.neutroBadge
    },

    cabecalho: {
        alignItems: "center",
        gap: 10,
        paddingVertical: 2
    },

    avatarTexto: {
        fontFamily: "Inter_700Bold",
        fontSize: 24,
        color: cores.primaria,
        textAlign: "center"
    },

    sobretitulo: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 10,
        letterSpacing: 1.5,
        color: ehEscuro ? cores.textoSuave : "#7890A5",
        textAlign: "center"
    },

    titulo: {
        fontFamily: "Inter_700Bold",
        fontSize: 25,
        color: ehEscuro ? cores.texto : "#24374B",
        textAlign: "center"
    },

    descricao: {
        fontFamily: "Inter_400Regular",
        fontSize: 13,
        lineHeight: 21,
        color: cores.neutroBadge,
        textAlign: "center",
        maxWidth: 410
    },

    painel: {
        backgroundColor: cores.superficie,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: ehEscuro ? cores.borda : "#DDE6EF",
        shadowColor: ehEscuro ? cores.sombra : "#24374B",

        shadowOffset: {
            width: 0,
            height: 4
        },
        shadowOpacity: 0.04,
        shadowRadius: 12,
        elevation: 2
    },

    contexto: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: ehEscuro ? cores.borda : "#E7EEF5",
        backgroundColor: ehEscuro ? cores.superficieSecundaria : "#F0F6FC",
        borderTopLeftRadius: 18,
        borderTopRightRadius: 18
    },

    predioIcone: {
        width: 40,
        height: 40,
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: ehEscuro ? cores.primariaFundo : "#E0EDF9"
    },

    contextoRotulo: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 9,
        letterSpacing: 1,
        color: ehEscuro ? cores.primariaTextoSuave : "#6B88A1"
    },

    contextoNome: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 14,
        color: ehEscuro ? cores.texto : "#24374B"
    },

    painelCorpo: {
        padding: 18,
        gap: 12
    },

    secaoTopo: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 2
    },

    secaoTitulo: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 12,
        color: cores.neutroBadge
    },

    contagem: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 10,
        color: ehEscuro ? cores.textoSuave : "#7890A5",
        backgroundColor: ehEscuro ? cores.chipFundo : "#F0F4F8",
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 6
    },

    opcao: {
        minHeight: 88,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 14,
        paddingVertical: 16,
        borderWidth: 1,
        borderColor: ehEscuro ? cores.borda : "#E1E8EF",
        borderRadius: 12
    },

    opcaoAtiva: {
        borderColor: ehEscuro ? cores.primaria : "#8CBDE1",
        backgroundColor: ehEscuro ? cores.primariaFundo : "#F0F7FD"
    },

    opcaoDesabilitada: { opacity: 0.5 },

    iconeOpcao: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: ehEscuro ? cores.superficieSutil : "#EDF4FA",
        justifyContent: "center",
        alignItems: "center"
    },

    iconeOpcaoAtivo: { backgroundColor: cores.primaria },

    opcaoCorpo: {
        flex: 1,
        minWidth: 0,
        gap: 5
    },

    opcaoTituloLinha: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 8
    },

    nome: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 15,
        color: ehEscuro ? cores.texto : "#24374B",
        flexShrink: 1
    },

    badge: {
        backgroundColor: ehEscuro ? cores.primariaBorda : "#DBEBF9",
        borderRadius: 5,
        paddingHorizontal: 7,
        paddingVertical: 3
    },

    badgeTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 9,
        color: ehEscuro ? cores.primariaTextoSuave : cores.primaria
    },

    opcaoDescricao: {
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        lineHeight: 18,
        color: cores.neutroBadge
    },

    nota: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 7,
        paddingTop: 6
    },

    notaTexto: {
        flex: 1,
        fontFamily: "Inter_400Regular",
        fontSize: 11,
        lineHeight: 17,
        color: ehEscuro ? cores.textoSuave : "#7890A5"
    },

    painelRodape: {
        padding: 18,
        gap: 6,
        borderTopWidth: 1,
        borderTopColor: ehEscuro ? cores.bordaSutil : "#EDF1F5"
    },

    primario: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: 14,
        minHeight: 48,
        borderRadius: 9,
        backgroundColor: cores.primaria
    },

    primarioTexto: {
        fontFamily: "Inter_600SemiBold",
        fontSize: 13,
        color: cores.branco,
        textAlign: "center",
        flexShrink: 1
    },

    secundario: {
        minHeight: 44,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
        padding: 8
    },

    secundarioTexto: {
        fontFamily: "Inter_500Medium",
        fontSize: 12,
        color: cores.primaria,
        textAlign: "center"
    },

    atualizarTexto: {
        fontFamily: "Inter_500Medium",
        fontSize: 12,
        color: cores.neutroBadge
    },

    rodape: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 4
    },

    conta: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        minWidth: 130
    },

    contaTexto: {
        flex: 1,
        fontFamily: "Inter_400Regular",
        fontSize: 11,
        color: ehEscuro ? cores.textoSuave : "#7890A5"
    },

    sair: {
        minHeight: 44,
        paddingHorizontal: 8,
        flexDirection: "row",
        alignItems: "center",
        gap: 5
    },

    sairTexto: {
        fontFamily: "Inter_500Medium",
        fontSize: 12,
        color: cores.erro
    },

    erro: {
        flexDirection: "row",
        gap: 8,
        padding: 12,
        backgroundColor: ehEscuro ? cores.erroFundo : "#FCEEEE",
        borderRadius: 9
    },

    erroTexto: {
        flex: 1,
        fontFamily: "Inter_400Regular",
        fontSize: 12,
        lineHeight: 19,
        color: cores.erro
    },

    vazio: {
        alignItems: "center",
        paddingVertical: 20,
        gap: 12
    },

    vazioIcone: {
        width: 64,
        height: 64,
        backgroundColor: cores.superficieSutil,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center"
    },
});
