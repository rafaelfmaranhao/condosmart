import { getPerfil } from '@/services/authService';
import { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { useRouter } from "expo-router";
import { useAuth } from "./AuthContext";
import { cadastrarCondominio } from "@/services/condominioService";
import { formatarCNPJ, validarTamanhoCNPJ } from "@/utils/formatadores";
import { PaletaTema } from "@/constants/theme";
import { useEstilos, useTema } from "@/contexts/ThemeContext";

export default function CriarCondominio() {
    const router = useRouter();
    const { usuario, selecionarContexto, loadingAuth } = useAuth();
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);

    const [nome, setNome] = useState("");
    const [endereco, setEndereco] = useState("");
    const [cnpj, setCnpj] = useState("");
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    useEffect(() => {
        if (!loadingAuth && !usuario) {
            router.replace('/auth/login');
        }
    }, [usuario, loadingAuth]);

    if (loadingAuth) {
        return (
            <View style={styles.container}>
                <ActivityIndicator
                    size="large"
                    color={ehEscuro ? cores.primaria : '#3A5A8C'}
                />
            </View>
        );
    }

    if (!usuario) {
        return null;
    }

    async function handleCriar() {
        if (!nome.trim() || !endereco.trim()) {
            setErro('Nome e endereço são obrigatórios');

            return;
        }

        if (cnpj.trim() && !validarTamanhoCNPJ(cnpj.trim())) {
            setErro('O CNPJ deve ter 14 dígitos (tamanho de CNPJ real).');

            return;
        }

        if (!usuario?.usuarioId) {
            setErro('Utilizador não autenticado');

            return;
        }

        setErro("");
        setCarregando(true);

        try {
            const novoCondo = await cadastrarCondominio(
                usuario.usuarioId,
                nome.trim(),
                endereco.trim(),
                cnpj.trim() || undefined
            );
            const perfil = await getPerfil();
            const vinculo = perfil.vinculos.find(v => v.condominio_id === novoCondo.id && v.papel === 'sindico');

            if (!vinculo) throw new Error('Atualize seus acessos para selecionar o novo condominio.');

            await selecionarContexto(vinculo.vinculo_id);
            router.replace('/sindico/inicio');
        } catch (erro: any) {
            setErro(erro.message || 'Não foi possível criar o condomínio');
        } finally {
            setCarregando(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.card}>
                <Text style={styles.titulo}>Vamos cadastrar seu condomínio</Text>

                <Text style={styles.subtitulo}>
                    Você ainda não está vinculado a nenhum condomínio.
                    Preencha os dados abaixo para criar o seu - você será
                    automaticamente o síndico responsável.
                </Text>

                <Text style={styles.label}>Nome do condomínio</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Ex.: Residencial Jardim das Flores"
                    placeholderTextColor={cores.textoTerciario}
                    value={nome}
                    onChangeText={setNome}
                />

                <Text style={styles.label}>Endereço</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Rua, número, bairro, cidade"
                    placeholderTextColor={cores.textoTerciario}
                    value={endereco}
                    onChangeText={setEndereco}
                />

                <Text style={styles.label}>CNPJ</Text>

                <TextInput
                    style={styles.input}
                    placeholder="00.000.000/0000-00"
                    placeholderTextColor={cores.textoTerciario}
                    keyboardType="numeric"
                    maxLength={18}
                    value={cnpj}
                    onChangeText={(txt) => setCnpj(formatarCNPJ(txt))}
                />

                {erro ? <Text style={styles.erro}>{erro}</Text> : null}

                <TouchableOpacity
                    style={[styles.botao, carregando && { opacity: 0.7 }]}
                    onPress={handleCriar}
                    disabled={carregando}
                    activeOpacity={0.8}
                >
                    {carregando ? (
                        <ActivityIndicator color={cores.branco} />
                    ) : (
                        <Text style={styles.botaoTexto}>Criar condomínio</Text>
                    )}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const criarEstilos = (cores: PaletaTema, ehEscuro: boolean) => StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: ehEscuro ? cores.fundo : '#FAFAF8',
        padding: 24,
    },

    card: {
        width: '100%',
        maxWidth: 340,
        backgroundColor: cores.superficie,
        borderRadius: 16,
        padding: 24,
        borderWidth: 1,
        borderColor: ehEscuro ? cores.borda : '#E2E0DA',
    },

    titulo: {
        fontSize: 18,
        fontFamily: "Inter_700Bold",
        color: cores.texto,
        marginBottom: 8,
    },

    subtitulo: {
        fontSize: 12.5,
        color: cores.textoSuave,
        marginBottom: 20,
        lineHeight: 18,
    },

    label: {
        fontSize: 12,
        fontFamily: "Inter_600SemiBold",
        color: cores.texto,
        marginBottom: 6,
    },

    input: {
        borderWidth: 1,
        borderColor: ehEscuro ? cores.borda : '#E2E0DA',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: cores.texto,
        backgroundColor: ehEscuro ? cores.superficieSecundaria : 'transparent',
        marginBottom: 14,
    },

    erro: {
        color: cores.erro,
        fontSize: 12,
        marginBottom: 10,
    },

    botao: {
        backgroundColor: ehEscuro ? cores.primariaEscura : '#3A5A8C',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        marginTop: 6,
        ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
    },

    botaoTexto: {
        color: cores.branco,
        fontFamily: "Inter_600SemiBold",
        fontSize: 14,
    },
});
