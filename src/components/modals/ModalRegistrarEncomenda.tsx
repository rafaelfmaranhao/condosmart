import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
    portariaService,
    UnidadePortaria,
} from '@/services/portariaOperacaoService';
import { PaletaTema } from '@/constants/theme';
import { useTema, useEstilos } from '@/contexts/ThemeContext';
import { ModalBase, useModalFormStyles } from './ModalBase';

interface ModalRegistrarEncomendaProps {
    visivel: boolean;
    condominioId?: string;
    unidades: UnidadePortaria[];
    onFechar: () => void;
    onSucesso: () => void;
}

export function ModalRegistrarEncomenda({
    visivel,
    condominioId,
    unidades,
    onFechar,
    onSucesso,
}: ModalRegistrarEncomendaProps) {
    const { cores, ehEscuro } = useTema();
    const styles = useEstilos(criarEstilos);
    const modalFormStyles = useModalFormStyles();

    const [salvando, setSalvando] = useState(false);
    const [descricao, setDescricao] = useState('');
    const [codigoRastreio, setCodigoRastreio] = useState('');
    const [unidadeId, setUnidadeId] = useState<string>('');
    const [buscaUnidade, setBuscaUnidade] = useState('');
    const [erroForm, setErroForm] = useState('');

    const corTeal = ehEscuro ? '#14B8A6' : '#0F766E';
    const corTealFundo = ehEscuro ? '#134E4A' : '#CCFBF1';

    const resetarCampos = () => {
        setDescricao('');
        setCodigoRastreio('');
        setUnidadeId('');
        setBuscaUnidade('');
        setErroForm('');
    };

    const handleFechar = () => {
        resetarCampos();
        onFechar();
    };

    const handleSalvar = async () => {
        if (!condominioId) return;

        if (!unidadeId) {
            setErroForm('Selecione o apartamento destinatário.');
            Alert.alert('Atenção', 'Selecione o apartamento destinatário.');
            return;
        }

        if (!descricao.trim()) {
            setErroForm('Informe uma descrição para a encomenda.');
            Alert.alert('Atenção', 'Informe uma descrição para a encomenda.');
            return;
        }

        setErroForm('');
        setSalvando(true);
        try {
            await portariaService.registrarEncomenda(condominioId, {
                descricao: descricao.trim(),
                codigo_rastreio: codigoRastreio.trim() || undefined,
                unidade_id: unidadeId,
            });
            resetarCampos();
            onSucesso();
        } catch (error) {
            console.error('Erro ao registrar encomenda:', error);
            setErroForm('Não foi possível registrar a encomenda.');
            Alert.alert('Erro', 'Não foi possível registrar a encomenda.');
        } finally {
            setSalvando(false);
        }
    };

    const unidadesFiltradas = unidades.filter((u) => {
        const termo = buscaUnidade.toLowerCase().trim();
        if (!termo) return true;
        return (
            u.numero.toLowerCase().includes(termo) ||
            (u.bloco && u.bloco.toLowerCase().includes(termo))
        );
    });

    const unidadeSelecionada = unidades.find((u) => u.id === unidadeId);

    return (
        <ModalBase
            visivel={visivel}
            onFechar={handleFechar}
            titulo="Registrar Encomenda"
            icone="cube-outline"
            corDestaque={corTeal}
            corIconeFundo={corTealFundo}
            erro={erroForm}
            salvando={salvando}
            textoSalvar="Salvar Encomenda"
            onSalvar={handleSalvar}
            maxWidth={460}
        >
            <Text style={modalFormStyles.label}>Apartamento destinatário *</Text>
            <View style={styles.buscaBox}>
                <Ionicons name="search-outline" size={16} color={cores.placeholder} />
                <TextInput
                    style={styles.buscaInput}
                    placeholder="Buscar por número do apto ou bloco..."
                    placeholderTextColor={cores.placeholder}
                    value={buscaUnidade}
                    onChangeText={setBuscaUnidade}
                />
                {buscaUnidade.length > 0 && (
                    <TouchableOpacity onPress={() => setBuscaUnidade('')}>
                        <Ionicons name="close-circle" size={16} color={cores.placeholder} />
                    </TouchableOpacity>
                )}
            </View>

            {unidadeSelecionada && (
                <View style={styles.selecionadoBanner}>
                    <Ionicons name="checkmark-circle" size={18} color={corTeal} />
                    <Text style={styles.selecionadoTexto}>
                        Destino: Apto {unidadeSelecionada.numero}
                        {unidadeSelecionada.bloco
                            ? ` • Bloco ${unidadeSelecionada.bloco}`
                            : ''}
                    </Text>
                </View>
            )}

            <View style={styles.listaUnidadesBox}>
                <ScrollView
                    nestedScrollEnabled
                    style={{ maxHeight: 150 }}
                    contentContainerStyle={styles.unidadesGrid}
                >
                    {unidadesFiltradas.length === 0 ? (
                        <Text style={styles.semUnidadeTexto}>
                            Nenhum apartamento encontrado.
                        </Text>
                    ) : (
                        unidadesFiltradas.map((u) => {
                            const ativo = unidadeId === u.id;
                            return (
                                <TouchableOpacity
                                    key={u.id}
                                    style={[
                                        styles.unidadeChip,
                                        ativo && styles.unidadeChipAtivo,
                                    ]}
                                    onPress={() => {
                                        setUnidadeId(u.id);
                                        setErroForm('');
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.unidadeChipTexto,
                                            ativo && styles.unidadeChipTextoAtivo,
                                        ]}
                                    >
                                        {u.bloco ? `${u.bloco} • ` : ''}Apto {u.numero}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })
                    )}
                </ScrollView>
            </View>

            <Text style={modalFormStyles.label}>Descrição do volume *</Text>
            <TextInput
                style={modalFormStyles.input}
                placeholder="Ex.: Caixa Mercado Livre, Envelope, Pacote..."
                placeholderTextColor={cores.placeholder}
                value={descricao}
                onChangeText={(t) => {
                    setDescricao(t);
                    setErroForm('');
                }}
            />

            <Text style={modalFormStyles.label}>Código de rastreio</Text>
            <TextInput
                style={modalFormStyles.input}
                placeholder="Opcional"
                placeholderTextColor={cores.placeholder}
                value={codigoRastreio}
                onChangeText={setCodigoRastreio}
                autoCapitalize="characters"
            />
        </ModalBase>
    );
}

function criarEstilos(cores: PaletaTema, ehEscuro: boolean) {
    const corTeal = ehEscuro ? '#14B8A6' : '#0F766E';
    const corTealFundo = ehEscuro ? '#134E4A' : '#CCFBF1';

    return StyleSheet.create({
        buscaBox: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            paddingHorizontal: 12,
            gap: 8,
        },
        buscaInput: {
            flex: 1,
            paddingVertical: 10,
            fontFamily: 'Inter_400Regular',
            fontSize: 13.5,
            color: cores.texto,
        },
        selecionadoBanner: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            backgroundColor: corTealFundo,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            marginTop: 8,
        },
        selecionadoTexto: {
            fontFamily: 'Inter_700Bold',
            fontSize: 13,
            color: ehEscuro ? '#5EEAD4' : corTeal,
        },
        listaUnidadesBox: {
            marginTop: 8,
            marginBottom: 14,
            backgroundColor: cores.superficieSecundaria,
            borderWidth: 1,
            borderColor: cores.borda,
            borderRadius: 10,
            padding: 8,
        },
        unidadesGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
        },
        semUnidadeTexto: {
            fontFamily: 'Inter_400Regular',
            fontSize: 13,
            color: cores.textoSuave,
            padding: 8,
        },
        unidadeChip: {
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 8,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.bordaForte,
        },
        unidadeChipAtivo: {
            backgroundColor: corTeal,
            borderColor: corTeal,
        },
        unidadeChipTexto: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: 12.5,
            color: cores.textoSecundario,
        },
        unidadeChipTextoAtivo: {
            color: cores.branco,
        },
    });
}
