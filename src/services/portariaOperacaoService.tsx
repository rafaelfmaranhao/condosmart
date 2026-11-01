import api from './api'

export interface AcessoItem{
    id: string;
    nome_visitante: string;
    tipo: string;
    unidade_numero: string;
    data_entrada:string;
    data_saida?: string | null;

}

export interface EncomendaItem{
    id: string;
    descricao: string;
    unidade_numero: string;
    data_recebimento: string;
}
export async function obterAcessosRecentes(condominioId: string): Promise<AcessoItem[]> {
    try{
        const response = await api.get(`/condominio/${condominioId}/acessos/recentes`);
        return response.data;
    }catch(error: any){
        if(error.response){
            throw new Error(error.response.data.erro || 'Erro ao carregar acessos recentes.')
        }
        throw new Error('Não foi possível conectar ao serivdor.')
    }
}

export async function obterEncomentasPendentes(condominioId: string): Promise<EncomendaItem[]>{
    try{
        const reponse = await api.get(`/condominio/${condominioId}/encomendas/pendentes`)
        return reponse.data;
    }catch(error: any){
        if(error.response){
            throw new Error(error.response.data.erro || 'Erro ao carregar encomendas pendentes')
        }
        throw new Error('Não foi possível conectar ao servidor.')
    }
}