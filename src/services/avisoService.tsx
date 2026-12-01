import api from "./api";

export interface Aviso {
    id: string;
    titulo: string;
    conteudo: string;
    prioridade?: string;
    condominio_id: string;
    usuario_id?: string;
    destinatario_id?: string | null;
    destinatario_nome?: string | null;
    criado_em?: string;
}

export interface DestinatarioAviso {
    usuario_id: string;
    nome: string;
    email: string;
    detalhes: string;
}

export interface CriarAvisoDTO {
    titulo: string;
    conteudo: string;
    condominio_id: string;
    prioridade?: string;
    destinatario_id?: string | null;
}

export async function criarAviso(dados: CriarAvisoDTO): Promise<Aviso> {
    try {
        const response = await api.post("/comunicacao/aviso/cadastrar", dados);
        return response.data;
    } catch (error: any) {
        if (error.response) throw new Error(error.response.data.erro || "Erro ao publicar o aviso.");
        throw new Error("Não foi possível conectar ao servidor.");
    }
}

export async function listarAviso(condominioId: string): Promise<Aviso[]> {
    try {
        const response = await api.get(`/comunicacao/aviso/listar/${condominioId}`);
        return response.data;
    } catch (error: any) {
        console.error("Erro ao listar avisos:", error);
        return [];
    }
}

export async function listarDestinatariosAviso(
    condominioId: string
): Promise<DestinatarioAviso[]> {
    try {
        const response = await api.get<DestinatarioAviso[]>(
            `/comunicacao/aviso/destinatarios/${condominioId}`
        );
        return response.data;
    } catch (error: any) {
        if (error.response) {
            throw new Error(error.response.data.erro || "Erro ao carregar usuários do condomínio.");
        }
        throw new Error("Não foi possível conectar ao servidor.");
    }
}

export async function deletarAviso(id: string): Promise<void> {
    try {
        await api.delete(`/comunicacao/aviso/deletar/${id}`);
    } catch (error: any) {
        if (error.response) throw new Error(error.response.data.erro || "Erro ao deletar o aviso.");
        throw new Error("Não foi possível se conectar ao servidor.");
    }
}

export async function editarAviso(id: string, dados: CriarAvisoDTO): Promise<Aviso> {
    try {
        const response = await api.put(`/comunicacao/aviso/editar/${id}`, dados);
        return response.data;
    } catch (error: any) {
        if (error.response) throw new Error(error.response.data.erro || "Erro ao editar o aviso.");
        throw new Error("Não foi possível conectar ao servidor.");
    }
}
