import axios from 'axios'

const api = axios.create({
    baseURL: '',
    timeout: 10000
})

export async function login(id :string , senha:string){
    try{
        const response = await api.post('/login', {id,senha})
        return response.data
    }catch(error: any){
        if(error.response){
            throw new Error(error.response.data.message || 'Dados indisponiveis')
        }
        throw new Error("Não foi possivel conectar ao servidor")
    }
}