import api from "./api";

export interface Condominio {
    id: string;
    nome: string;
    endereco: string;
    cnpj: string | null;
}

export async function listarCondominios(): Promise<Condominio[]>{
    try{
        const reponse = await api.get('/condominio/listar');
        return reponse.data;
    }catch(error: any){
        if(error.reponse){
            throw new Error(error.reponse.data.erro || 'Erro ao buscar condomínios')
        }
        throw new Error('Não foi possicel conectar ao servidor')
    }
}

export async function cadastrarCondominio(nome: string, endereco: string, cnpj?: string):  Promise<Condominio[]>{
    try{
        const reponse = await api.get('/condominio/listar');
        return reponse.data;
    }catch(error:any){
        if(error.reponse){
            throw new Error(error.reponse.data.erro  || 'Erro: Não possivel realizar o cadastro do condominio')
        }
        throw new Error('Não foi possivel conectar a servidor')
    }
}