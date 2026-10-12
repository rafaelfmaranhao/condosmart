import api from "./api";

export interface MoradorVinculado {
    vinculo_id: string;
    usuario_id: string;
    nome: string;
    email: string;
    telefone?: string | null;
    tipo_vinculo: 'proprietario' | 'morador' | string;
}

export interface UnidadeItem {
    id: string;
    numero: string;
    ocupada: boolean;
    moradores: MoradorVinculado[];
}

export interface BlocoItem {
    id: string;
    nome: string;
    total_unidades: number;
    unidades: UnidadeItem[];
}

export async function obterEstruturaCondominio(condominioId: string): Promise<BlocoItem[]> {
    try {
        const response = await api.get<BlocoItem[]>(`/condominio/${condominioId}/estrutura`);
        return response.data;
    } catch (error: any) {
        if (error.response) {
            throw new Error(error.response.data.erro || 'Erro ao carregar estrutura de unidades');
        }
        throw new Error('Não foi possível conectar ao servidor');
    }
}

export async function criarBloco(condominioId: string, nome: string): Promise<{ id: string; nome: string }> {
    try {
        const response = await api.post(`/condominio/${condominioId}/blocos`, { nome });
        return response.data;
    } catch (error: any) {
        if (error.response) {
            throw new Error(error.response.data.erro || 'Erro ao criar bloco');
        }
        throw new Error('Não foi possível conectar ao servidor');
    }
}

export async function criarUnidade(
    condominioId: string, 
    blocoId: string, 
    numero: string
): Promise<{ id: string; numero: string; bloco_id: string }> {
    try {
        const response = await api.post(`/condominio/${condominioId}/blocos/${blocoId}/unidades`, { numero });
        return response.data;
    } catch (error: any) {
        if (error.response) {
            throw new Error(error.response.data.erro || 'Erro ao criar unidade');
        }
        throw new Error('Não foi possível conectar ao servidor');
    }
}

export async function vincularMoradorUnidade(
    condominioId: string,
    unidadeId: string,
    dados: { email: string; tipo_vinculo: 'morador' | 'proprietario'; nome?: string }
): Promise<any> {
    try {
        const response = await api.post(`/condominio/${condominioId}/unidades/${unidadeId}/vinculos`, dados);
        return response.data;
    } catch (error: any) {
        if (error.response) {
            throw new Error(error.response.data.erro || 'Erro ao vincular morador');
        }
        throw new Error('Não foi possível conectar ao servidor');
    }
}

export async function removerVinculoMorador(
    condominioId: string,
    vinculoId: string
): Promise<void> {
    try {
        await api.delete(`/condominio/${condominioId}/vinculos/${vinculoId}`);
    } catch (error: any) {
        if (error.response) {
            throw new Error(error.response.data.erro || 'Erro ao desvincular morador');
        }
        throw new Error('Não foi possível conectar ao servidor');
    }
}
