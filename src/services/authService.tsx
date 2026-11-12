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
    try {
        const response = await api.post('/auth/recuperar-senha', { email });

        return response.data;
    } catch (error: any) {
        if (error.response) {
            throw new Error(error.response.data.erro || 'Erro ao recuperar senha')
        }

        throw new Error('Não foi possivel conectar ao servidor')
    }
}

export async function redefinirSenha(email: string, codigo: string, novaSenha: string) {
    const response = await api.post('/auth/redefinir-senha', {
        email,
        codigo,
        nova_senha: novaSenha
    });

    return response.data;
}

export interface VinculoUsuario {
    vinculo_id: string;
    condominio_id: string;
    condominio_nome: string;
    papel: 'sindico' | 'porteiro' | 'administrador' | 'proprietario' | 'morador' | string;
    tipo: 'condominio' | 'unidade';
    unidade_id?: string;
    unidade?: string;
    bloco?: string;
}

export interface PerfilUsuario {
    id: string;
    nome: string;
    email: string;
    telefone?: string | null;
    vinculos: VinculoUsuario[];
}

export async function getPerfil(): Promise<PerfilUsuario> {
    try {
        const token = await getAccessToken();

        if (!token) {
            throw Object.assign(new Error("Token de acesso não encontrado"), { status: 401 });
        }

        const perfil = await api.get<PerfilUsuario>('/auth/perfil');

        return perfil.data;
    } catch (error: any) {
        if (error.response) {
            throw Object.assign(new Error(error.response.data.erro || 'Dados indisponíveis'), { status: error.response.status });
        }

        if (error.status === 401) throw error;

        throw new Error("Não foi possível se conectar ao servidor");
    }
}

export type AuthStatus = 'autenticado' | 'deslogado' | 'offline';

export async function verificarAuth(): Promise<AuthStatus> {
    try {
        const token = await getAccessToken();

        if (!token) return 'deslogado';

        const response = await api.get('/auth/perfil');

        if (response.status === 200) {
            return 'autenticado';
        }

        return 'deslogado';
    } catch (error: any) {
        if (!error.response) {
            return 'offline';
        }

        return 'deslogado';
    }
}
