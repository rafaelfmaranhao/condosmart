import api from "./api";

export type CategoriaOcorrencia =
    | "barulho"
    | "manutencao"
    | "limpeza"
    | "seguranca"
    | "geral";

export type StatusOcorrencia =
    | "aberta"
    | "em_analise"
    | "resolvida"
    | "arquivada";

export interface OcorrenciaItem {
    id: string;
    condominio_id: string;
    unidade_id?: string | null;
    unidade?: string | null;
    bloco?: string | null;
    usuario_id: string;
    autor_nome?: string;
    titulo: string;
    categoria: CategoriaOcorrencia;
    descricao: string;
    status: StatusOcorrencia;
    resposta_sindico?: string | null;
    respondido_em?: string | null;
    criado_em: string;
}

export interface CriarOcorrenciaPayload {
    condominio_id: string;
    unidade_id?: string;
    titulo: string;
    categoria: CategoriaOcorrencia;
    descricao: string;
}

export interface ResponderOcorrenciaPayload {
    status: StatusOcorrencia;
    resposta_sindico?: string;
}

export const ROTULO_CATEGORIA_OCORRENCIA: Record<CategoriaOcorrencia, string> = {
    manutencao: "Manutenção",
    barulho: "Barulho",
    limpeza: "Limpeza",
    seguranca: "Segurança",
    geral: "Geral",
};

function extrairErro(error: any, mensagemPadrao: string): Error {
    if (error?.response?.data?.erro) {
        return new Error(error.response.data.erro);
    }
    if (error?.response) {
        return new Error(mensagemPadrao);
    }
    return new Error("Não foi possível conectar ao servidor.");
}

export async function listarMinhasOcorrencias(
    condominioId: string
): Promise<OcorrenciaItem[]> {
    try {
        const response = await api.get<OcorrenciaItem[]>(`/${condominioId}/ocorrencias`, {
            params: { minhas: "true" },
        });
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao carregar suas reclamações.");
    }
}

export async function listarOcorrenciasCondominio(
    condominioId: string,
    status?: StatusOcorrencia
): Promise<OcorrenciaItem[]> {
    try {
        const response = await api.get<OcorrenciaItem[]>(`/${condominioId}/ocorrencias`, {
            params: status ? { status } : undefined,
        });
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao carregar reclamações do condomínio.");
    }
}

export async function criarOcorrencia(
    payload: CriarOcorrenciaPayload
): Promise<OcorrenciaItem> {
    try {
        const { condominio_id, ...body } = payload;
        const response = await api.post<OcorrenciaItem>(`/${condominio_id}/ocorrencias`, body);
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao registrar reclamação.");
    }
}

export async function responderOcorrencia(
    ocorrenciaId: string,
    payload: ResponderOcorrenciaPayload
): Promise<OcorrenciaItem> {
    try {
        const response = await api.patch<OcorrenciaItem>(
            `/ocorrencias/${ocorrenciaId}/responder`,
            payload
        );
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao atualizar ocorrência.");
    }
}
