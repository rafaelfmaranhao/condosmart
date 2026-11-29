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
    const [salvando, setSalvando] = useState(false);
    const [descricao, setDescricao] = useState('');
    const [codigoRastreio, setCodigoRastreio] = useState('');
    const [unidadeId, setUnidadeId] = useState<string>('');
    const [buscaUnidade, setBuscaUnidade] = useState('');
    const [erroForm, setErroForm] = useState('');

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
        <Modal
            visible={visivel}
            animationType="slide"
            transparent
            onRequestClose={handleFechar}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalCard}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitulo}>Registrar Encomenda</Text>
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

                        <Text style={styles.label}>Apartamento destinatário *</Text>
                        <View style={styles.buscaBox}>
                            <Ionicons name="search-outline" size={16} color="#94A3B8" />
                            <TextInput
                                style={styles.buscaInput}
                                placeholder="Buscar por número do apto ou bloco..."
                                value={buscaUnidade}
                                onChangeText={setBuscaUnidade}
                            />
                            {buscaUnidade.length > 0 && (
                                <TouchableOpacity onPress={() => setBuscaUnidade('')}>
                                    <Ionicons name="close-circle" size={16} color="#94A3B8" />
                                </TouchableOpacity>
                            )}
                        </View>

                        {unidadeSelecionada && (
                            <View style={styles.selecionadoBanner}>
                                <Ionicons name="checkmark-circle" size={18} color="#0F766E" />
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

                        <Text style={styles.label}>Descrição do volume *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex.: Caixa Mercado Livre, Envelope, Pacote..."
                            value={descricao}
                            onChangeText={(t) => {
                                setDescricao(t);
                                setErroForm('');
                            }}
                        />

                        <Text style={styles.label}>Código de rastreio</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Opcional"
                            value={codigoRastreio}
                            onChangeText={setCodigoRastreio}
                            autoCapitalize="characters"
                        />

                        <TouchableOpacity
                            style={[styles.salvarBtn, salvando && { opacity: 0.6 }]}
                            onPress={handleSalvar}
                            disabled={salvando}
                        >
                            <Ionicons name="cube-outline" size={18} color="#FFF" />
                            <Text style={styles.salvarBtnTexto}>
                                {salvando ? 'Salvando...' : 'Salvar Encomenda'}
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
        backgroundColor: '#CCFBF1',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        marginTop: 8,
    },
    selecionadoTexto: { fontSize: 13, fontWeight: '700', color: '#0F766E' },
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
    semUnidadeTexto: { fontSize: 13, color: '#94A3B8', padding: 8 },
    unidadeChip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    unidadeChipAtivo: {
        backgroundColor: '#0F766E',
        borderColor: '#0F766E',
    },
    unidadeChipTexto: { fontSize: 13, fontWeight: '600', color: '#475569' },
    unidadeChipTextoAtivo: { color: '#FFFFFF' },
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
    salvarBtn: {
        flexDirection: 'row',
        justifyContent: 'center',
        backgroundColor: '#0F766E',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        gap: 8,
        marginTop: 20,
        marginBottom: 12,
    },
    salvarBtnTexto: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});