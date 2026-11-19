import  api  from "./api"; // Ajuste para o seu cliente HTTP (ex: apiFetch ou axios)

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

export async function listarMinhasOcorrencias(
  condominioId: string
): Promise<OcorrenciaItem[]> {
  const response = await api.get(`/${condominioId}/ocorrencias`, {
    params: { minhas: "true" },
  });
  return response.data;
}

export async function criarOcorrencia(
  payload: CriarOcorrenciaPayload
): Promise<OcorrenciaItem> {
  const { condominio_id, ...body } = payload;
  const response = await api.post(`/${condominio_id}/ocorrencias`, body);
  return response.data;
}