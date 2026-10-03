import api from "./api";
import { getAccessToken, salvarTokens } from "./authStorage";
export async function login(
    email: string,
    senha: string
) {
    try {
        const response = await api.post('/auth/login', {
            email,
            senha
        })
        const { access_token, refresh_token } = response.data;
        await salvarTokens(access_token, refresh_token);

        return response.data
    } catch (error: any) {
        if (error.response) {
            throw new Error(error.response.data.erro || 'Dados indisponiveis')
        }
        throw new Error("Não foi possivel conectar ao servidor")
    }
}

export async function cadastro(dados: {
    nome: string,
    email: string,
    senha: string,
    telefone?: string
}) {
    try {
        const response = await api.post('/auth/cadastrar', dados)
        return response.data;
    } catch (error: any) {
        if (error.response) {
            throw new Error(error.response.data.erro || 'Erro ao cadastrar usuário')
        }
        throw new Error('Não foi possivel conectar ao servidor')
    }
}

export async function recuperarSenha(email: string) {
    const response = await api.post('/auth/recuperar-senha', { email });
    return response.data;
}

export async function redefinirSenha(email: string, codigo: string, novaSenha: string) {
    const response = await api.post('/auth/redefinir-senha', {
        email,
        codigo,
        nova_senha: novaSenha
    });
    return response.data;
}

export async function getPerfil() {
    try {
        const token = await getAccessToken();

        if (!token) return;

        const perfil = await api.get('/auth/perfil')

        return perfil.data;
    } catch (error: any) {
        if (error.response) {
            throw new Error(error.response.data.erro || 'Dados indisponiveis')
        }
        throw new Error("Não foi possivel conectar ao servidor")
    }
}

export async function verificarAuth(): Promise<boolean> {
    try {
        const token = await getAccessToken();

        if (!token) return false;

        const response = await api.get('/auth/perfil');

        if (response.status == 200) {
            return true;
        } else {
            return false;
        }
    } catch {
        return false;
    }
}