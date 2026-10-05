import api from "./api";

export interface Condominio {
    id: string;
    nome: string;
    endereco: string;
    cnpj: string | null;
}

export async function listarCondominios(): Promise<Condominio[]>{
    try{
        const response = await api.get('/condominio/listar');
        return response.data;
    }catch(error: any){
        if(error.response){
            throw new Error(error.response.data.erro || 'Erro ao buscar condomínios')
        }
        throw new Error('Não foi possicel conectar ao servidor')
    }
}

export async function cadastrarCondominio(usuarioId: string, nome: string, endereco: string, cnpj?: string):  Promise<Condominio>{
    try{
        const response = await api.post('/condominio/cadastrar', {usuario_id: usuarioId, nome, endereco, cnpj });
        return response.data;
    }catch(error:any){
        if(error.response){
            
            throw new Error(error.response.data.erro  || 'Erro: Não possivel realizar o cadastro do condominio')
            
        }
        throw new Error('Não foi possivel conectar a servidor')
    }
}