import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
    portariaService,
    ROTULO_TIPO_ACESSO,
    TipoAcessoPortaria,
    UnidadePortaria,
} from '@/services/portariaOperacaoService';
import { PaletaTema } from '@/constants/theme';
import { useTema, useEstilos } from '@/contexts/ThemeContext';
import { formatarCpfInput, validarCpf } from '@/utils/formatadores';
import { ModalBase, useModalFormStyles } from './ModalBase';

interface ModalRegistrarEntradaProps {
    visivel: boolean;
    condominioId?: string;
    unidades: UnidadePortaria[];
    onFechar: () => void;
    onSucesso: () => void;
}

export function ModalRegistrarEntrada({
    visivel,
    condominioId,
    unidades,
    onFechar,
    onSucesso,
}: ModalRegistrarEntradaProps) {
    const { cores } = useTema();
    const styles = useEstilos(criarEstilos);
    const modalFormStyles = useModalFormStyles();

    const [salvando, setSalvando] = useState(false);
    const [nomeVisitante, setNomeVisitante] = useState('');
    const [documento, setDocumento] = useState('');
    const [tipo, setTipo] = useState<TipoAcessoPortaria>('visitante');
    const [unidadeId, setUnidadeId] = useState<string | null>(null);
    const [buscaUnidade, setBuscaUnidade] = useState('');
    const [observacao, setObservacao] = useState('');
    const [erroForm, setErroForm] = useState('');

    const resetarCampos = () => {
        setNomeVisitante('');
        setDocumento('');
        setTipo('visitante');
        setUnidadeId(null);
        setBuscaUnidade('');
        setObservacao('');
        setErroForm('');
    };

    const handleFechar = () => {
        resetarCampos();
        onFechar();
    };

    const handleSalvar = async () => {
        if (!condominioId) return;

        if (!nomeVisitante.trim()) {
            setErroForm('Informe o nome do visitante ou prestador.');
            return;
        }

        if (!documento.trim()) {
            setErroForm('Informe o CPF do visitante ou prestador.');
            return;
        }

        if (!validarCpf(documento)) {
            setErroForm('Informe um CPF com 11 dígitos (000.000.000-00).');
            return;
        }

        setErroForm('');
        setSalvando(true);
        try {
            await portariaService.registrarEntrada(condominioId, {
                nome_visitante: nomeVisitante.trim(),
                documento: formatarCpfInput(documento),
                tipo,
                unidade_id: unidadeId,
                observacao: observacao.trim() || undefined,
            });
            resetarCampos();
            onSucesso();
        } catch (error: any) {
            console.error('Erro ao registrar entrada:', error);
            setErroForm(error?.message || 'Não foi possível registrar a entrada.');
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
            titulo="Registrar Entrada"
            icone="person-add-outline"
            erro={erroForm}
            salvando={salvando}
            textoSalvar="Confirmar Entrada"
            onSalvar={handleSalvar}
            maxWidth={460}
        >
            <Text style={modalFormStyles.label}>Nome completo *</Text>
            <TextInput
                style={modalFormStyles.input}
                placeholder="Ex.: Carlos Silva"
                placeholderTextColor={cores.placeholder}
                value={nomeVisitante}
                onChangeText={(t) => {
                    setNomeVisitante(t);
                    setErroForm('');
                }}
            />

            <Text style={modalFormStyles.label}>CPF *</Text>
            <TextInput
                style={modalFormStyles.input}
                placeholder="000.000.000-00"
                placeholderTextColor={cores.placeholder}
                keyboardType="numeric"
                maxLength={14}
                value={documento}
                onChangeText={(t) => {
                    setDocumento(formatarCpfInput(t));
                    setErroForm('');
                }}
            />

            <Text style={modalFormStyles.label}>Tipo de acesso</Text>
            <View style={styles.tipoRow}>
                {(['visitante', 'prestador', 'outro'] as const).map((t) => (
                    <TouchableOpacity
                        key={t}
                        style={[
                            styles.tipoBtn,
                            tipo === t && styles.tipoBtnAtivo,
                        ]}
                        onPress={() => setTipo(t)}
                    >
                        <Text
                            style={[
                                styles.tipoBtnTexto,
                                tipo === t && styles.tipoBtnTextoAtivo,
                            ]}
                        >
                            {ROTULO_TIPO_ACESSO[t]}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={modalFormStyles.label}>Destino</Text>
            <View style={styles.buscaBox}>
                <Ionicons name="search-outline" size={16} color={cores.placeholder} />
                <TextInput
                    style={styles.buscaInput}
                    placeholder="Filtrar número do apto ou bloco..."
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

            <View style={styles.selecionadoBanner}>
                <Ionicons name="location-outline" size={16} color={cores.primaria} />
                <Text style={styles.selecionadoTexto}>
                    {unidadeSelecionada
                        ? `${unidadeSelecionada.numero}${
                              unidadeSelecionada.bloco
                                  ? ` • Bloco ${unidadeSelecionada.bloco}`
                                  : ''
                          }`
                        : 'Administração / Área Geral'}
                </Text>
            </View>

            <View style={styles.listaUnidadesBox}>
                <ScrollView
                    nestedScrollEnabled
                    style={{ maxHeight: 135 }}
                    contentContainerStyle={styles.unidadesGrid}
                >
                    <TouchableOpacity
                        style={[
                            styles.unidadeChip,
                            unidadeId === null && styles.unidadeChipAtivo,
                        ]}
                        onPress={() => setUnidadeId(null)}
                    >
                        <Text
                            style={[
                                styles.unidadeChipTexto,
                                unidadeId === null && styles.unidadeChipTextoAtivo,
                            ]}
                        >
                            Administração / Geral
                        </Text>
                    </TouchableOpacity>

                    {unidadesFiltradas.map((u) => {
                        const ativo = unidadeId === u.id;
                        return (
                            <TouchableOpacity
                                key={u.id}
                                style={[
                                    styles.unidadeChip,
                                    ativo && styles.unidadeChipAtivo,
                                ]}
                                onPress={() => setUnidadeId(u.id)}
                            >
                                <Text
                                    style={[
                                        styles.unidadeChipTexto,
                                        ativo && styles.unidadeChipTextoAtivo,
                                    ]}
                                >
                                    {u.bloco ? `${u.bloco} • ` : ''}{u.numero}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            <Text style={modalFormStyles.label}>Observação / Placa</Text>
            <TextInput
                style={modalFormStyles.input}
                placeholder="Ex.: Placa ABC-1234, entrega de material..."
                placeholderTextColor={cores.placeholder}
                value={observacao}
                onChangeText={setObservacao}
            />
        </ModalBase>
    );
}

function criarEstilos(cores: PaletaTema) {
    return StyleSheet.create({
        tipoRow: {
            flexDirection: 'row',
            gap: 8,
            marginBottom: 14,
        },
        tipoBtn: {
            flex: 1,
            paddingVertical: 10,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: cores.bordaForte,
            backgroundColor: cores.superficieSecundaria,
            alignItems: 'center',
        },
        tipoBtnAtivo: {
            backgroundColor: cores.primariaFundo,
            borderColor: cores.primaria,
        },
        tipoBtnTexto: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: 13,
            color: cores.textoSecundario,
        },
        tipoBtnTextoAtivo: {
            color: cores.primaria,
        },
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
            backgroundColor: cores.primariaFundo,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            marginTop: 8,
        },
        selecionadoTexto: {
            fontFamily: 'Inter_700Bold',
            fontSize: 13,
            color: cores.primaria,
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
        unidadeChip: {
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 8,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.bordaForte,
        },
        unidadeChipAtivo: {
            backgroundColor: cores.primaria,
            borderColor: cores.primaria,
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
