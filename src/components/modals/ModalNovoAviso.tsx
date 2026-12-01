import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
    DestinatarioAviso,
    criarAviso,
    listarDestinatariosAviso,
} from "@/services/avisoService";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";
import { normalizarTexto } from "@/utils/formatadores";

interface ModalAvisoComponentProps {
    visivel: boolean;
    condominioId: string;
    onFechar: () => void;
    onSucesso: () => void;
}

export default function ModalAvisoComponent({
    visivel,
    condominioId,
    onFechar,
    onSucesso,
}: ModalAvisoComponentProps) {
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
    const modalFormStyles = useModalFormStyles();

    const [titulo, setTitulo] = useState("");
    const [conteudo, setConteudo] = useState("");
    const [escopo, setEscopo] = useState<"todos" | "particular">("todos");
    const [destinatarios, setDestinatarios] = useState<DestinatarioAviso[]>([]);
    const [carregandoDestinatarios, setCarregandoDestinatarios] = useState(false);
    const [destinatarioId, setDestinatarioId] = useState<string>("");
    const [buscaDestinatario, setBuscaDestinatario] = useState("");
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    useEffect(() => {
        if (!visivel || escopo !== "particular" || !condominioId || condominioId === "undefined") {
            return;
        }

        let ativo = true;
        async function carregarUsuarios() {
            setCarregandoDestinatarios(true);
            try {
                const lista = await listarDestinatariosAviso(condominioId);
                if (ativo) {
                    setDestinatarios(lista || []);
                }
            } catch (error: any) {
                if (ativo) {
                    setErro(error?.message || "Não foi possível carregar os usuários do condomínio.");
                }
            } finally {
                if (ativo) {
                    setCarregandoDestinatarios(false);
                }
            }
        }

        void carregarUsuarios();
        return () => {
            ativo = false;
        };
    }, [visivel, escopo, condominioId]);

    const resetFormulario = () => {
        setTitulo("");
        setConteudo("");
        setEscopo("todos");
        setDestinatarioId("");
        setBuscaDestinatario("");
        setErro(null);
    };

    const handleFechar = () => {
        resetFormulario();
        onFechar();
    };

    const destinatarioSelecionado = destinatarios.find(
        (d) => d.usuario_id === destinatarioId
    );

    const destinatariosFiltrados = destinatarios.filter((d) => {
        const termo = normalizarTexto(buscaDestinatario);
        if (!termo) return true;
        return (
            normalizarTexto(d.nome).includes(termo) ||
            normalizarTexto(d.email).includes(termo) ||
            normalizarTexto(d.detalhes).includes(termo)
        );
    });

    async function handlePublicarAviso() {
        setErro(null);

        if (!condominioId || condominioId === "undefined") {
            setErro("Sessão inválida: não foi possível identificar o condomínio.");
            return;
        }

        if (!titulo.trim() || !conteudo.trim()) {
            setErro("Por favor, preencha o título e o conteúdo do aviso.");
            return;
        }

        if (escopo === "particular" && !destinatarioId) {
            setErro("Selecione o usuário destinatário do aviso particular.");
            return;
        }

        try {
            setCarregando(true);
            await criarAviso({
                titulo: titulo.trim(),
                conteudo: conteudo.trim(),
                condominio_id: condominioId,
                prioridade: "normal",
                destinatario_id: escopo === "particular" ? destinatarioId : null,
            });

            resetFormulario();
            if (onSucesso) onSucesso();
            if (onFechar) onFechar();
        } catch (error: any) {
            setErro(error.message || "Não foi possível publicar o aviso.");
        } finally {
            setCarregando(false);
        }
    }

    const ehParticular = escopo === "particular";

    return (
        <ModalBase
            visivel={visivel}
            onFechar={handleFechar}
            titulo={ehParticular ? "Novo aviso particular" : "Novo aviso"}
            subtitulo={
                ehParticular
                    ? "Visível apenas para o usuário selecionado e a administração"
                    : "Compartilhe uma informação com todos do condomínio"
            }
            icone={ehParticular ? "lock-closed-outline" : "megaphone-outline"}
            corDestaque={ehParticular ? cores.roxo : cores.primaria}
            corIconeFundo={ehParticular ? cores.roxoFundo : cores.primariaFundo}
            salvando={carregando}
            textoSalvar={ehParticular ? "Enviar aviso" : "Publicar aviso"}
            textoCancelar="Cancelar"
            onSalvar={handlePublicarAviso}
            erro={erro}
            maxWidth={480}
        >
            <Text style={modalFormStyles.label}>Destinatário *</Text>
            <View style={styles.escopoLinha}>
                <TouchableOpacity
                    style={[
                        styles.escopoPill,
                        escopo === "todos" && styles.escopoPillAtivo,
                    ]}
                    onPress={() => {
                        setEscopo("todos");
                        setDestinatarioId("");
                        setErro(null);
                    }}
                    disabled={carregando}
                    activeOpacity={0.8}
                >
                    <Ionicons
                        name="people-outline"
                        size={15}
                        color={escopo === "todos" ? cores.branco : cores.textoSecundario}
                    />
                    <Text
                        style={[
                            styles.escopoTexto,
                            escopo === "todos" && styles.escopoTextoAtivo,
                        ]}
                    >
                        Todos
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.escopoPill,
                        escopo === "particular" && styles.escopoPillParticularAtivo,
                    ]}
                    onPress={() => {
                        setEscopo("particular");
                        setErro(null);
                    }}
                    disabled={carregando}
                    activeOpacity={0.8}
                >
                    <Ionicons
                        name="lock-closed-outline"
                        size={15}
                        color={escopo === "particular" ? cores.branco : cores.textoSecundario}
                    />
                    <Text
                        style={[
                            styles.escopoTexto,
                            escopo === "particular" && styles.escopoTextoAtivo,
                        ]}
                    >
                        Particular (1 usuário)
                    </Text>
                </TouchableOpacity>
            </View>

            {ehParticular && (
                <View style={styles.seletorUsuarioBloco}>
                    <View style={styles.buscaBox}>
                        <Ionicons name="search-outline" size={16} color={cores.placeholder} />
                        <TextInput
                            style={styles.buscaInput}
                            placeholder="Buscar por nome, e-mail, unidade ou perfil..."
                            placeholderTextColor={cores.placeholder}
                            value={buscaDestinatario}
                            onChangeText={setBuscaDestinatario}
                            editable={!carregando}
                        />
                        {buscaDestinatario.length > 0 && (
                            <TouchableOpacity onPress={() => setBuscaDestinatario("")}>
                                <Ionicons name="close-circle" size={16} color={cores.placeholder} />
                            </TouchableOpacity>
                        )}
                    </View>

                    {destinatarioSelecionado && (
                        <View style={styles.selecionadoBanner}>
                            <Ionicons name="checkmark-circle" size={16} color={cores.roxo} />
                            <Text style={styles.selecionadoTexto} numberOfLines={1}>
                                Para: {destinatarioSelecionado.nome}
                                {destinatarioSelecionado.detalhes
                                    ? ` • ${destinatarioSelecionado.detalhes}`
                                    : ""}
                            </Text>
                        </View>
                    )}

                    <View style={styles.listaBox}>
                        {carregandoDestinatarios ? (
                            <ActivityIndicator
                                size="small"
                                color={cores.roxo}
                                style={{ paddingVertical: 18 }}
                            />
                        ) : destinatariosFiltrados.length === 0 ? (
                            <Text style={styles.listaVaziaTexto}>
                                Nenhum usuário encontrado neste condomínio.
                            </Text>
                        ) : (
                            <ScrollView nestedScrollEnabled style={{ maxHeight: 160 }}>
                                {destinatariosFiltrados.map((item, idx) => {
                                    const ativo = destinatarioId === item.usuario_id;
                                    return (
                                        <TouchableOpacity
                                            key={item.usuario_id}
                                            style={[
                                                styles.usuarioItem,
                                                idx > 0 && styles.usuarioItemDivisor,
                                                ativo && styles.usuarioItemAtivo,
                                            ]}
                                            onPress={() => {
                                                setDestinatarioId(item.usuario_id);
                                                setErro(null);
                                            }}
                                            activeOpacity={0.75}
                                        >
                                            <View style={{ flex: 1, minWidth: 0 }}>
                                                <Text
                                                    style={[
                                                        styles.usuarioNome,
                                                        ativo && styles.usuarioNomeAtivo,
                                                    ]}
                                                    numberOfLines={1}
                                                >
                                                    {item.nome}
                                                </Text>
                                                <Text style={styles.usuarioDetalhes} numberOfLines={1}>
                                                    {item.detalhes || item.email}
                                                </Text>
                                            </View>
                                            {ativo && (
                                                <Ionicons
                                                    name="checkmark-circle"
                                                    size={18}
                                                    color={cores.roxo}
                                                />
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        )}
                    </View>
                </View>
            )}

            {/* Título */}
            <Text style={modalFormStyles.label}>Título *</Text>
            <TextInput
                style={modalFormStyles.input}
                placeholder={
                    ehParticular
                        ? "Ex.: Aviso sobre sua vaga de garagem"
                        : "Ex.: Manutenção na caixa d'água"
                }
                placeholderTextColor={cores.textoTerciario}
                value={titulo}
                onChangeText={(t) => {
                    setTitulo(t);
                    if (erro) setErro(null);
                }}
                editable={!carregando}
            />

            {/* Conteúdo */}
            <Text style={modalFormStyles.label}>Conteúdo *</Text>
            <TextInput
                style={[modalFormStyles.input, { height: 110, textAlignVertical: "top" }]}
                placeholder="Escreva os detalhes do aviso..."
                placeholderTextColor={cores.textoTerciario}
                value={conteudo}
                onChangeText={(t) => {
                    setConteudo(t);
                    if (erro) setErro(null);
                }}
                multiline
                editable={!carregando}
            />
        </ModalBase>
    );
}

function criarEstilos(cores: PaletaTema) {
    return StyleSheet.create({
        escopoLinha: {
            flexDirection: "row",
            gap: 8,
            marginBottom: 14,
        },
        escopoPill: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            paddingVertical: 10,
            paddingHorizontal: 10,
            borderRadius: 10,
            backgroundColor: cores.chipFundo,
            borderWidth: 1,
            borderColor: cores.bordaForte,
        },
        escopoPillAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
        },
        escopoPillParticularAtivo: {
            backgroundColor: cores.roxo,
            borderColor: cores.roxo,
        },
        escopoTexto: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 12.5,
            color: cores.textoSecundario,
        },
        escopoTextoAtivo: {
            color: cores.branco,
        },
        seletorUsuarioBloco: {
            marginBottom: 14,
        },
        buscaBox: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 12,
            gap: 8,
        },
        buscaInput: {
            flex: 1,
            paddingVertical: 9,
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: cores.texto,
        },
        selecionadoBanner: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            backgroundColor: cores.roxoFundo,
            borderWidth: 1,
            borderColor: cores.roxoBorda,
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 7,
            marginTop: 8,
        },
        selecionadoTexto: {
            flex: 1,
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: cores.roxo,
        },
        listaBox: {
            marginTop: 8,
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            overflow: "hidden",
        },
        listaVaziaTexto: {
            fontFamily: "Inter_400Regular",
            fontSize: 12.5,
            color: cores.textoSuave,
            textAlign: "center",
            padding: 14,
        },
        usuarioItem: {
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingHorizontal: 12,
            paddingVertical: 9,
        },
        usuarioItemDivisor: {
            borderTopWidth: 1,
            borderTopColor: cores.bordaSutil,
        },
        usuarioItemAtivo: {
            backgroundColor: cores.roxoFundo,
        },
        usuarioNome: {
            fontFamily: "Inter_600SemiBold",
            fontSize: 13,
            color: cores.texto,
        },
        usuarioNomeAtivo: {
            color: cores.roxo,
        },
        usuarioDetalhes: {
            fontFamily: "Inter_400Regular",
            fontSize: 11.5,
            color: cores.textoSuave,
            marginTop: 1,
        },
    });
}
