import api from './api';

export interface PorteiroItem{
    vinculo_id: string;
    usuario_id: string;
    nome: string;
    email: string;
    data_inicio?: string;
}

export async function listarPorteiro(condominioId: string): Promise<PorteiroItem[]>{
    try{
        const response = await api.get(`/condominio/${condominioId}/porteiros`);
        return response.data;
    }catch(error: any){
        if(error.response){
            throw new Error(error.response.data.erro || 'Erro ao carregar porteiros.');
        }
        throw new Error('Não foi possível conectar ao servidor.')
    }
}
export async function cadastrarPorteiro(
    condominioId: string,
    dados: { nome: string; email: string }
    ): Promise<any> {
    try {
        const response = await api.post(`/condominio/${condominioId}/porteiros`, dados);
        return response.data;
    } catch (error: any) {
        if (error.response) {
        throw new Error(error.response.data.erro || 'Erro ao cadastrar porteiro.');
        }
        throw new Error('Não foi possível conectar ao servidor.');
    }
}