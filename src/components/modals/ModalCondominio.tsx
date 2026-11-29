import React, { useState, useEffect } from "react";
import { Text, TextInput } from "react-native";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import { Condominio, cadastrarCondominio } from "@/services/condominioService";
import { formatarCNPJ, validarTamanhoCNPJ } from "@/utils/cnpjValidator";
import { useTema } from "@/contexts/ThemeContext";

interface ModalCondominioProps {
    visivel: boolean;
    onFechar: () => void;
    onSalvo: (condominio: Condominio) => void;
    usuarioId: string;
}

export function ModalCondominio({
    visivel,
    onFechar,
    onSalvo,
    usuarioId,
}: ModalCondominioProps) {
    const { cores } = useTema();
    const formStyles = useModalFormStyles();

    const [nome, setNome] = useState("");
    const [endereco, setEndereco] = useState("");
    const [cnpj, setCnpj] = useState("");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (visivel) {
            setNome("");
            setEndereco("");
            setCnpj("");
            setErro("");
        }
    }, [visivel]);

    function handleFechar() {
        setErro("");
        onFechar();
    }

    async function handleSalvar() {
        if (!nome.trim() || !endereco.trim()) {
            setErro("Nome e endereço são obrigatórios.");
            return;
        }

        if (cnpj.trim() && !validarTamanhoCNPJ(cnpj.trim())) {
            setErro("O CNPJ deve ter 14 dígitos (tamanho de CNPJ real).");
            return;
        }

        try {
            setSalvando(true);
            setErro("");
            const resultado = await cadastrarCondominio(
                usuarioId,
                nome.trim(),
                endereco.trim(),
                cnpj.trim() || undefined,
            );
            onSalvo(resultado);
            handleFechar();
        } catch (error: any) {
            setErro(error.message || "Erro ao salvar condomínio.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <ModalBase
            visivel={visivel}
            onFechar={handleFechar}
            titulo="Novo Condomínio"
            subtitulo="Cadastre um novo condomínio para sua gestão"
            icone="business-outline"
            erro={erro}
            salvando={salvando}
            onSalvar={handleSalvar}
            textoSalvar="Cadastrar Condomínio"
        >
            <Text style={formStyles.label}>Nome do Condomínio *</Text>
            <TextInput
                style={formStyles.input}
                placeholder="Ex.: Residencial Flores do Campo"
                placeholderTextColor={cores.textoTerciario}
                value={nome}
                onChangeText={(txt) => {
                    setNome(txt);
                    if (erro) setErro("");
                }}
            />

            <Text style={formStyles.label}>Endereço Completo *</Text>
            <TextInput
                style={formStyles.input}
                placeholder="Ex.: Rua das Palmeiras, 150 - Bairro Centro"
                placeholderTextColor={cores.textoTerciario}
                value={endereco}
                onChangeText={(txt) => {
                    setEndereco(txt);
                    if (erro) setErro("");
                }}
            />

            <Text style={formStyles.label}>CNPJ (Opcional)</Text>
            <TextInput
                style={formStyles.input}
                placeholder="Ex.: 00.000.000/0001-00"
                placeholderTextColor={cores.textoTerciario}
                keyboardType="numeric"
                maxLength={18}
                value={cnpj}
                onChangeText={(txt) => {
                    setCnpj(formatarCNPJ(txt));
                    if (erro) setErro("");
                }}
            />
        </ModalBase>
    );
}
