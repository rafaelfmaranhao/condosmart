import React, {useState} from "react";
import {Text, TextInput} from 'react-native'
import { ModalBase, useModalFormStyles } from "./ModalBase";
import { cadastrarPorteiro } from "@/services/porteiroService";
import { useTema } from "@/contexts/ThemeContext";

interface ModalAvisoComponentProps{
    visivel: boolean;
    condominioId: string;
    onFechar: () => void;
    onSucesso: () => void;
}
export function ModalCadastrarPorteiro({visivel, condominioId, onFechar, onSucesso}:ModalAvisoComponentProps){
    const { cores } = useTema();
    const modalFormStyles = useModalFormStyles();
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    const resetFormulario = ()=>{
        setNome('');
        setEmail('');
        setErro(null)
    }
    const handleFechar = () => {
        resetFormulario();
        onFechar();
    };

    const handleSalvar = async ()=>{
        if(!nome.trim()){
            setErro('Informe o nome completo o porteiro.');
            return
        }
        if(!email.trim()){
            setErro('informe o e-mail do porteiro.')
            return
        }
        try{
            setSalvando(true);
            setErro(null);

            await cadastrarPorteiro(condominioId,{
                nome: nome.trim(),
                email: email.trim().toLowerCase()
            })
            resetFormulario();
            onSucesso();
            onFechar();
        }catch(error: any){
            setErro(error.message || 'Erro ao cadastrar porteiro.')

        }finally{
            setSalvando(false)
        }
    }
    return (
    <ModalBase
        visivel={visivel}
        onFechar={handleFechar}
        titulo="Cadastrar Porteiro"
        subtitulo="Dê acesso ao colaborador para registrar entradas e encomendas"
        icone="shield-checkmark-outline"
        corDestaque={cores.primaria}
        salvando={salvando}
        textoSalvar="Cadastrar Porteiro"
        textoCancelar="Cancelar"
        onSalvar={handleSalvar}
        erro={erro}
        maxWidth={460}
    >
        <Text style={modalFormStyles.label}>Nome Completo *</Text>
        <TextInput
            style={[modalFormStyles.input, erro ? modalFormStyles.inputErro : null]}
            placeholder="Ex.: Carlos Souza"
            placeholderTextColor={cores.textoTerciario}
            value={nome}
            onChangeText={(txt) => {
            setNome(txt);
            if (erro) setErro(null);
            }}
            editable={!salvando}
        />

        <Text style={modalFormStyles.label}>E-mail de Acesso *</Text>
        <TextInput
            style={[modalFormStyles.input, erro ? modalFormStyles.inputErro : null]}
            placeholder="Ex.: porteiro.carlos@email.com"
            placeholderTextColor={cores.textoTerciario}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(txt) => {
            setEmail(txt);
            if (erro) setErro(null);
            }}
            editable={!salvando}
        />
    </ModalBase>
  );
}