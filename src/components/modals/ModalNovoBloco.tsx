import React, { useState, useEffect } from "react";
import { Text, TextInput } from "react-native";
import { ModalBase, useModalFormStyles } from "./ModalBase";
import { criarBloco } from "@/services/unidadeService";
import { useTema } from "@/contexts/ThemeContext";

interface ModalNovoBlocoProps {
    visivel: boolean;
    onFechar: () => void;
    onSucesso: () => void;
    condominioId: string;
}

export function ModalNovoBloco({
    visivel,
    onFechar,
    onSucesso,
    condominioId,
}: ModalNovoBlocoProps) {
    const { cores } = useTema();
    const formStyles = useModalFormStyles();
    const [nome, setNome] = useState("");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (visivel) {
            setNome("");
            setErro("");
        }
    }, [visivel]);

    function handleFechar() {
        setNome("");
        setErro("");
        onFechar();
    }

    async function handleSalvar() {
        if (!nome.trim()) {
            setErro("Por favor, informe o nome ou identificação do bloco.");
            return;
        }

        try {
            setSalvando(true);
            setErro("");
            await criarBloco(condominioId, nome.trim());
            handleFechar();
            onSucesso();
        } catch (error: any) {
            setErro(error.message || "Não foi possível cadastrar o bloco.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <ModalBase
            visivel={visivel}
            onFechar={handleFechar}
            titulo="Novo Bloco / Torre"
            subtitulo="Organize os grupos de unidades do condomínio"
            icone="business-outline"
            erro={erro}
            salvando={salvando}
            onSalvar={handleSalvar}
            textoSalvar="Cadastrar Bloco"
            maxWidth={420}
        >
            <Text style={formStyles.label}>Nome do Bloco *</Text>
            <TextInput
                style={[formStyles.input, erro ? formStyles.inputErro : null]}
                placeholder="Ex.: Bloco A, Torre Sul, Edifício Solar"
                placeholderTextColor={cores.textoTerciario}
                value={nome}
                onChangeText={(txt) => {
                    setNome(txt);
                    if (erro) setErro("");
                }}
                autoFocus
            />
        </ModalBase>
    );
}
