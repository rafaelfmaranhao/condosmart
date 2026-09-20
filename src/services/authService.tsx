import api from "./api";

export async function login(email :string , senha:string){
    try{
        const response = await api.post('/auth/login', {
            email,
            senha
        })
        return response.data;// data = json
    }catch(error: any){
        if(error.response){
            throw new Error(error.response.data.erro || 'Dados indisponiveis')
        }
        throw new Error("Não foi possivel conectar ao servidor")
    }
}
export async function cadastro(dados : {
    nome: string,
    email: string,
    senha: string,
    telefone?: string 
}) {
    try{
        const response = await api.post('/auth/cadastro', dados)
        return response.data;
    }catch(error: any){
        if(error.response){
            throw new Error(error.response.data.error || 'Erro ao cadastrar usuário')
        }
        throw new Error('Não foi possivel conectar ao servidor')
    }
}