import { useCallback, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "@/screens/auth/AuthContext";
import { useConsultaProprietario } from "@/hooks/use-consulta-proprietario";
import { getPainelProprietario } from "@/services/proprietarioService";
import {
    PaginaProprietario,
    Vazio,
    moeda,
    p,
} from "@/components/proprietario/ElementosProprietario";

export default function UnidadesProprietario() {
    const { usuario, selecionarPerfil } = useAuth();

    const condominio = usuario!.condominioId;

    const consulta = useConsultaProprietario(
        condominio,
        useCallback(() => getPainelProprietario(condominio), [condominio]),
    );

    const router = useRouter();

    const [busca, setBusca] = useState("");
    const [selecionando, setSelecionando] = useState<string | null>(null);
    const [erro, setErro] = useState("");

    const normalizar = (s: string) =>
        s
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("pt-BR");
    const unidades =
        consulta.dados?.unidades.filter((u) =>
            normalizar(`${u.bloco} ${u.numero}`).includes(normalizar(busca.trim())),
        ) ?? [];

    async function selecionar(id: string) {
        const vinculo = usuario!.vinculos.find(
            (v) =>
                v.condominio_id === condominio && v.papel === "proprietario" && v.unidade_id === id,
        );

        if (!vinculo) {
            setErro("Atualize seus acessos no Menu para selecionar esta unidade.");

            return;
        }

        setSelecionando(id);
        setErro("");

        try {
            await selecionarPerfil(vinculo.vinculo_id);
            router.replace("/proprietario/inicio");
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível selecionar a unidade.");
        } finally {
            setSelecionando(null);
        }
    }

    return (
        <PaginaProprietario
            titulo="Minhas unidades"
            descricao="Consulte seus imóveis neste condomínio e escolha qual deseja acompanhar."
            {...consulta}
            atualizar={consulta.atualizar}
        >
            <TextInput
                accessibilityLabel="Buscar unidade ou bloco"
                placeholder="Buscar por bloco ou unidade"
                placeholderTextColor="#8D8B84"
                style={p.input}
                value={busca}
                onChangeText={setBusca}
            />

            {erro ? (
                <Text accessibilityRole="alert" style={p.erroTexto}>
                    {erro}
                </Text>
            ) : null}

            {consulta.dados && (
                <Text style={p.descricao}>
                    {unidades.length} de {consulta.dados.unidades.length} unidade(s) vinculada(s)
                </Text>
            )}

            {consulta.dados && unidades.length === 0 && (
                <Vazio
                    titulo="Nenhuma unidade encontrada"
                    descricao="Tente buscar por outro bloco ou número."
                    icone="home-outline"
                />
            )}

            {unidades.map((u) => {
                const ativa = u.id === usuario?.unidadeId;

                return (
                    <View
                        key={u.id}
                        style={[
                            p.card,
                            ativa && { borderColor: "#227dc3", backgroundColor: "#F4F9FE" },
                        ]}
                    >
                        <View style={p.linha}>
                            <View style={p.icone}>
                                <Ionicons name="home-outline" size={23} color="#227dc3" />
                            </View>

                            <View style={p.flex}>
                                <Text style={p.nome}>Unidade {u.numero}</Text>

                                <Text style={p.descricao}>Bloco {u.bloco}</Text>
                            </View>

                            {ativa && (
                                <View style={[p.badge, { backgroundColor: "#DBEBF9" }]}>
                                    <Text style={[p.badgeTexto, { color: "#227dc3" }]}>
                                        Em acompanhamento
                                    </Text>
                                </View>
                            )}
                        </View>

                        <View style={p.linha}>
                            <View style={p.flex}>
                                <Text style={p.descricao}>Cobranças em aberto</Text>

                                <Text style={p.valor}>{moeda(u.em_aberto)}</Text>
                            </View>

                            <Text style={p.descricao}>{u.quantidade_abertas} cobrança(s)</Text>
                        </View>

                        <TouchableOpacity
                            accessibilityRole="button"
                            disabled={selecionando !== null}
                            style={[p.primario, selecionando !== null && { opacity: 0.6 }]}
                            onPress={() => void selecionar(u.id)}
                        >
                            {selecionando === u.id ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <>
                                    <Text style={p.primarioTexto}>
                                        {ativa ? "Acessar unidade" : "Acompanhar esta unidade"}
                                    </Text>

                                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                );
            })}
        </PaginaProprietario>
    );
}
