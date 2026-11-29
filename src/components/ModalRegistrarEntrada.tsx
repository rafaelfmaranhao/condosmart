import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Modal,
    TextInput,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
    portariaService,
    UnidadePortaria,
} from '@/services/portariaOperacaoService';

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
    const [salvando, setSalvando] = useState(false);
    const [nomeVisitante, setNomeVisitante] = useState('');
    const [documento, setDocumento] = useState('');
    const [tipo, setTipo] = useState<'visitante' | 'prestador' | 'outro'>('visitante');
    const [unidadeId, setUnidadeId] = useState<string | null>(null);
    const [buscaUnidade, setBuscaUnidade] = useState('');
    const [observacao, setObservacao] = useState('');
    const [erroForm, setErroForm] = useState('');

    const rotuloTipo = {
        visitante: 'Visitante',
        prestador: 'Prestador',
        outro: 'Outro',
    };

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
            Alert.alert('Atenção', 'Informe o nome do visitante ou prestador.');
            return;
        }

        setErroForm('');
        setSalvando(true);
        try {
            await portariaService.registrarEntrada(condominioId, {
                nome_visitante: nomeVisitante.trim(),
                documento: documento.trim() || undefined,
                tipo,
                unidade_id: unidadeId,
                observacao: observacao.trim() || undefined,
            });
            resetarCampos();
            onSucesso();
        } catch (error) {
            console.error('Erro ao registrar entrada:', error);
            setErroForm('Não foi possível registrar a entrada.');
            Alert.alert('Erro', 'Não foi possível registrar a entrada.');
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
        <Modal
            visible={visivel}
            animationType="slide"
            transparent
            onRequestClose={handleFechar}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalCard}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitulo}>Registrar Entrada</Text>
                        <TouchableOpacity onPress={handleFechar}>
                            <Ionicons name="close" size={24} color="#64748B" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {erroForm ? (
                            <View style={styles.erroBox}>
                                <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
                                <Text style={styles.erroTexto}>{erroForm}</Text>
                            </View>
                        ) : null}

                        <Text style={styles.label}>Nome completo *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex.: Carlos Silva"
                            value={nomeVisitante}
                            onChangeText={(t) => {
                                setNomeVisitante(t);
                                setErroForm('');
                            }}
                        />

                        <Text style={styles.label}>Documento (RG / CPF)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Opcional"
                            value={documento}
                            onChangeText={setDocumento}
                        />

                        <Text style={styles.label}>Tipo de acesso</Text>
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
                                        {rotuloTipo[t]}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.label}>Destino</Text>
                        <View style={styles.buscaBox}>
                            <Ionicons name="search-outline" size={16} color="#94A3B8" />
                            <TextInput
                                style={styles.buscaInput}
                                placeholder="Filtrar número do apto ou bloco..."
                                value={buscaUnidade}
                                onChangeText={setBuscaUnidade}
                            />
                            {buscaUnidade.length > 0 && (
                                <TouchableOpacity onPress={() => setBuscaUnidade('')}>
                                    <Ionicons name="close-circle" size={16} color="#94A3B8" />
                                </TouchableOpacity>
                            )}
                        </View>

                        <View style={styles.selecionadoBanner}>
                            <Ionicons name="location-outline" size={16} color="#227dc3" />
                            <Text style={styles.selecionadoTexto}>
                                {unidadeSelecionada
                                    ? `Apto ${unidadeSelecionada.numero}${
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
                                                {u.bloco ? `${u.bloco} • ` : ''}Apto {u.numero}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        </View>

                        <Text style={styles.label}>Observação / Placa</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex.: Placa ABC-1234, entrega de material..."
                            value={observacao}
                            onChangeText={setObservacao}
                        />

                        <TouchableOpacity
                            style={[styles.salvarBtn, salvando && { opacity: 0.6 }]}
                            onPress={handleSalvar}
                            disabled={salvando}
                        >
                            <Ionicons name="person-add-outline" size={18} color="#FFF" />
                            <Text style={styles.salvarBtnTexto}>
                                {salvando ? 'Registrando...' : 'Confirmar Entrada'}
                            </Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        justifyContent: 'flex-end',
    },
    modalCard: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    modalTitulo: { fontSize: 18, fontWeight: '700', color: '#1E242B' },
    erroBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        padding: 10,
        borderRadius: 10,
        marginBottom: 6,
    },
    erroTexto: { fontSize: 13, color: '#DC2626', fontWeight: '500' },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 6,
        marginTop: 12,
    },
    input: {
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: '#1E242B',
    },
    tipoRow: { flexDirection: 'row', gap: 8 },
    tipoBtn: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        alignItems: 'center',
    },
    tipoBtnAtivo: { backgroundColor: '#EBF4FC', borderColor: '#227dc3' },
    tipoBtnTexto: { fontSize: 13, fontWeight: '600', color: '#64748B' },
    tipoBtnTextoAtivo: { color: '#227dc3' },
    buscaBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 12,
        gap: 8,
    },
    buscaInput: { flex: 1, paddingVertical: 10, fontSize: 14, color: '#1E242B' },
    selecionadoBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#EBF4FC',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        marginTop: 8,
    },
    selecionadoTexto: { fontSize: 13, fontWeight: '700', color: '#227dc3' },
    listaUnidadesBox: {
        marginTop: 8,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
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
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    unidadeChipAtivo: { backgroundColor: '#227dc3', borderColor: '#227dc3' },
    unidadeChipTexto: { fontSize: 13, fontWeight: '600', color: '#475569' },
    unidadeChipTextoAtivo: { color: '#FFFFFF' },
    salvarBtn: {
        flexDirection: 'row',
        justifyContent: 'center',
        backgroundColor: '#227dc3',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        gap: 8,
        marginTop: 20,
        marginBottom: 12,
    },
    salvarBtnTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});