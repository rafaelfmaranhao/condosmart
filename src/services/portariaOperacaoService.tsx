import api from "./api";

export interface UnidadePortaria {
    id: string;
    numero: string;
    bloco: string;
}

export type TipoAcessoPortaria = "visitante" | "prestador" | "outro";

export const ROTULO_TIPO_ACESSO: Record<TipoAcessoPortaria, string> = {
    visitante: "Visitante",
    prestador: "Prestador",
    outro: "Outro",
};

export interface AcessoItem {
    id: string;
    nome_visitante: string;
    documento?: string | null;
    tipo: TipoAcessoPortaria;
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
    tipo: TipoAcessoPortaria;
    unidade_id?: string | null;
    observacao?: string;
}

export interface CriarEncomendaPayload {
    descricao: string;
    codigo_rastreio?: string;
    unidade_id: string;
}

function extrairErroPortaria(error: any, mensagemPadrao: string): Error {
    if (error?.response) {
        return new Error(error.response.data?.erro || mensagemPadrao);
    }
    return new Error("Não foi possível conectar ao servidor.");
}

export const portariaService = {
    async listarUnidades(condominioId: string): Promise<UnidadePortaria[]> {
        try {
            const { data } = await api.get(`/condominio/${condominioId}/portaria/unidades`);
            return data;
        } catch (error: any) {
            throw extrairErroPortaria(error, "Erro ao carregar unidades do condomínio.");
        }
    },

    async listarAcessosRecentes(condominioId: string): Promise<AcessoItem[]> {
        try {
            const { data } = await api.get(`/condominio/${condominioId}/acessos/recentes`);
            return data;
        } catch (error: any) {
            throw extrairErroPortaria(error, "Erro ao carregar acessos recentes.");
        }
    },

    async registrarEntrada(condominioId: string, payload: CriarAcessoPayload) {
        try {
            const { data } = await api.post(`/condominio/${condominioId}/acessos`, payload);
            return data;
        } catch (error: any) {
            throw extrairErroPortaria(error, "Não foi possível registrar a entrada.");
        }
    },

    async registrarSaida(condominioId: string, acessoId: string) {
        try {
            const { data } = await api.patch(`/condominio/${condominioId}/acessos/${acessoId}/saida`);
            return data;
        } catch (error: any) {
            throw extrairErroPortaria(error, "Não foi possível registrar a saída.");
        }
    },

    async listarEncomendasPendentes(condominioId: string): Promise<EncomendaPendenteItem[]> {
        try {
            const { data } = await api.get(`/condominio/${condominioId}/encomendas/pendentes`);
            return data;
        } catch (error: any) {
            throw extrairErroPortaria(error, "Erro ao carregar encomendas pendentes.");
        }
    },

    async registrarEncomenda(condominioId: string, payload: CriarEncomendaPayload) {
        try {
            const { data } = await api.post(`/condominio/${condominioId}/encomendas`, payload);
            return data;
        } catch (error: any) {
            throw extrairErroPortaria(error, "Não foi possível registrar a encomenda.");
        }
    },

    async registrarEntregaEncomenda(
        condominioId: string,
        encomendaId: string,
        retiradoPor?: string
    ) {
        try {
            const { data } = await api.patch(
                `/condominio/${condominioId}/encomendas/${encomendaId}/entregar`,
                { retirado_por: retiradoPor }
            );
            return data;
        } catch (error: any) {
            throw extrairErroPortaria(error, "Não foi possível confirmar a entrega.");
        }
    },
};