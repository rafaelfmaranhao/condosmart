import { View, Text } from "react-native";
import { ModalBase } from "@/components/ModalBase";
import type { CobrancaProprietario } from "@/services/proprietarioService";
import { dataCurta, moeda, Situacao, useEstilosProprietario } from "./ElementosProprietario";

export function DetalhesCobranca({item,onFechar,}: {
    item: CobrancaProprietario | null;
    onFechar: () => void;
}) {
    const p = useEstilosProprietario();

    return (
        <ModalBase
            visivel={item !== null}
            onFechar={onFechar}
            titulo="Detalhes da cobrança"
            icone="receipt-outline"
            textoCancelar="Fechar"
        >
            {item && (
                <View style={{ gap: 18 }}>
                    <Text style={p.nome}>{item.categoria}</Text>

                    <Text style={p.valor}>{moeda(item.valor)}</Text>

                    <Situacao status={item.status} />

                    <Text style={p.descricao}>
                        Bloco {item.bloco} · Unidade {item.unidade}
                    </Text>

                    <Text style={p.nome}>Vencimento: {dataCurta(item.data_vencimento)}</Text>

                    <Text style={p.descricao}>
                        Pagamento registrado: {dataCurta(item.data_pagamento)}
                    </Text>

                    <Text style={p.descricao}>
                        Os pagamentos são registrados pela gestão do condomínio. Esta tela é de
                        consulta.
                    </Text>
                </View>
            )}
        </ModalBase>
    );
}
