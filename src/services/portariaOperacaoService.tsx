import api from "./api";

export interface UnidadePortaria {
    id: string;
    numero: string;
    bloco: string;
}

export interface AcessoItem {
    id: string;
    nome_visitante: string;
    documento?: string | null;
    tipo: "visitante" | "prestador" | "outro";
    observacao?: string | null;
    unidade_id?: string | null;
    unidade_numero: string;
    bloco?: string;
    data_entrada: string;
    data_saida?: string | null;
}

export interface EncomendaPendenteItem {
    id: string;
    descricao: string;
    codigo_rastreio: string;
    unidade_id: string;
    unidade_numero: string;
    bloco?: string;
    data_recebimento: string;
}

export interface CriarAcessoPayload {
    nome_visitante: string;
    documento?: string;
    tipo: "visitante" | "prestador" | "outro";
    unidade_id?: string | null;
    observacao?: string;
}

export interface CriarEncomendaPayload {
    descricao: string;
    codigo_rastreio?: string;
    unidade_id: string;
}

export const portariaService = {
    async listarUnidades(condominioId: string): Promise<UnidadePortaria[]> {
        const { data } = await api.get(`/condominio/${condominioId}/portaria/unidades`);
        return data;
    },

    async listarAcessosRecentes(condominioId: string): Promise<AcessoItem[]> {
        const { data } = await api.get(`/condominio/${condominioId}/acessos/recentes`);
        return data;
    },

    async registrarEntrada(condominioId: string, payload: CriarAcessoPayload) {
        const { data } = await api.post(`/condominio/${condominioId}/acessos`, payload);
        return data;
    },

    async registrarSaida(condominioId: string, acessoId: string) {
        const { data } = await api.patch(`/condominio/${condominioId}/acessos/${acessoId}/saida`);
        return data;
    },

    async listarEncomendasPendentes(condominioId: string): Promise<EncomendaPendenteItem[]> {
        const { data } = await api.get(`/condominio/${condominioId}/encomendas/pendentes`);
        return data;
    },

    async registrarEncomenda(condominioId: string, payload: CriarEncomendaPayload) {
        const { data } = await api.post(`/condominio/${condominioId}/encomendas`, payload);
        return data;
    },

    async registrarEntregaEncomenda(
        condominioId: string,
        encomendaId: string,
        retiradoPor?: string
    ) {
        const { data } = await api.patch(
            `/condominio/${condominioId}/encomendas/${encomendaId}/entregar`,
            { retirado_por: retiradoPor }
        );
        return data;
    },
};