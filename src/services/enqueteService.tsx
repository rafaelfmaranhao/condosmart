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

// 1. Listar todas as enquetes do condomínio
export async function listarEnquetes(condominioId: string): Promise<EnqueteItem[]> {
    try {
        const response = await api.get<EnqueteItem[]>(`/comunicacao/enquetes/listar/${condominioId}`);
        return response.data;
    } catch {
        // Fallback para rota direta
        const fallback = await api.get<EnqueteItem[]>(`/enquetes/listar/${condominioId}`);
        return fallback.data;
    }
}

// 2. Criar uma nova enquete com opções
export async function criarEnquete(dados: CriarEnquetePayload): Promise<any> {
    try {
        const response = await api.post("/comunicacao/enquetes/cadastrar", dados);
        return response.data;
    } catch (err: any) {
        try {
            const fallback = await api.post("/enquetes/cadastrar", dados);
            return fallback.data;
        } catch (fallbackErr: any) {
            const msg = fallbackErr?.response?.data?.erro || err?.response?.data?.erro || "Erro ao criar enquete.";
            throw new Error(msg);
        }
    }
}

// 3. Registrar voto do usuário
export async function votarEnquete(enqueteId: string, opcaoId: string): Promise<any> {
    try {
        const response = await api.post("/comunicacao/enquetes/votar", {
            enquete_id: enqueteId,
            opcao_id: opcaoId
        });
        return response.data;
    } catch (err: any) {
        try {
            const fallback = await api.post("/enquetes/votar", {
                enquete_id: enqueteId,
                opcao_id: opcaoId
            });
            return fallback.data;
        } catch (fallbackErr: any) {
            const msg = fallbackErr?.response?.data?.erro || err?.response?.data?.erro || "Erro ao registrar voto.";
            throw new Error(msg);
        }
    }
}

// 4. Deletar enquete
export async function deletarEnquete(enqueteId: string): Promise<any> {
    try {
        const response = await api.delete(`/comunicacao/enquetes/deletar/${enqueteId}`);
        return response.data;
    } catch (err: any) {
        try {
            const fallback = await api.delete(`/enquetes/deletar/${enqueteId}`);
            return fallback.data;
        } catch (fallbackErr: any) {
            const msg = fallbackErr?.response?.data?.erro || err?.response?.data?.erro || "Erro ao excluir enquete.";
            throw new Error(msg);
        }
    }
}
