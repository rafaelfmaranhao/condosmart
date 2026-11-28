import api from "./api";

export interface OpcaoEnqueteItem {
    id: string;
    texto: string;
    total_votos: number;
    percentual?: number;
}

export interface EnqueteItem {
    id: string;
    pergunta: string;
    condominio_id: string;
    usuario_id: string;
    criada_em?: string | null;
    encerra_em?: string | null;
    encerrada?: boolean;
    meu_voto_opcao_id?: string | null;
    ja_votei?: boolean;
    total_votos_enquetes: number;
    opcoes: OpcaoEnqueteItem[];
}

export interface CriarEnquetePayload {
    condominio_id: string;
    pergunta: string;
    encerra_em: string;
    opcoes: string[];
}


export async function listarEnquetes(condominioId: string): Promise<EnqueteItem[]> {
    const response = await api.get<EnqueteItem[]>(`/comunicacao/enquetes/listar/${condominioId}`);
    return response.data;
}


export async function criarEnquete(dados: CriarEnquetePayload): Promise<any> {
    try {
        const response = await api.post("/comunicacao/enquetes/cadastrar", dados);
        return response.data;
    } catch (err: any) {
        const msg = err?.response?.data?.erro || "Erro ao criar enquete.";
        throw new Error(msg);
    }
}


export async function votarEnquete(enqueteId: string, opcaoId: string): Promise<any> {
    try {
        const response = await api.post("/comunicacao/enquetes/votar", {
            enquete_id: enqueteId,
            opcao_id: opcaoId
        });
        return response.data;
    } catch (err: any) {
        const msg = err?.response?.data?.erro || "Erro ao registrar voto.";
        throw new Error(msg);
    }
}

export async function deletarEnquete(enqueteId: string): Promise<any> {
    try {
        const response = await api.delete(`/comunicacao/enquetes/deletar/${enqueteId}`);
        return response.data;
    } catch (err: any) {
        const msg = err?.response?.data?.erro || "Erro ao excluir enquete.";
        throw new Error(msg);
    }
}
