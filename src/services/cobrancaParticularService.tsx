import api from "./api";

const rota = "/cobrancas-particulares";

export interface Particular {
    id: string;
    descricao: string;
    valor: string;
    unidade: string;
    referencia: string | null;
    observacao: string | null;
    emitida: boolean;
    emissor: string;
    responsavel: string;
    data_vencimento: string;
    status: "pendente" | "atrasada" | "paga" | "cancelada";
    data_pagamento: string | null;
    forma_pagamento: string | null;
    motivo_cancelamento: string | null;
}

export interface OpcoesLancamento {
    lancamento_id: string;
    moradores: { id: string; nome: string }[];
}

export async function listarParticulares(vinculo?: string) {
    return (await api.get<Particular[]>(rota, { params: { vinculo_id: vinculo } })).data;
}

export async function buscarResponsaveis(vinculo: string) {
    return (await api.get<OpcoesLancamento>(rota + "/responsaveis/" + vinculo)).data;
}

export async function lancarParticular(dados: {
    lancamento_id: string;
    vinculo_proprietario_id: string;
    vinculo_responsavel_id: string;
    descricao: string;
    valor: string;
    data_vencimento: string;
    referencia: string;
    observacao: string;
}) {
    await api.post(rota, dados);
}

export async function confirmarRecebimento(
    id: string,
    data_pagamento: string,
    forma_pagamento: string,
) {
    await api.post(rota + "/" + id + "/baixa", { data_pagamento, forma_pagamento });
}

export async function cancelarParticular(id: string, motivo: string) {
    await api.post(rota + "/" + id + "/cancelamento", { motivo });
}
