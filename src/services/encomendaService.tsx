import api from "./api";

export interface Encomendas{
    id: string;
    descricao: string;
    codigo_rastreio?: string;
    data_recebimento: string;
    data_retirada?: string;
    status: 'aguardando' | 'entregue';
    porteiro_nome?: string;
    quem_retirou?: string;
}

export async function listarMinhasEncomendas(condominioId:string): Promise<Encomendas[]> {
    try{
        const response = await api.get<Encomendas[]>(`/portaria/${condominioId}/encomendas/pendentes`)
        return response.data;
    }catch(error: any){
        if(error.response){
            throw new Error(error.response.data.erro || 'Erro ao carregar encomendas')
        }
        throw new Error("Não foi possivél conectar o servidor.")
    }
}