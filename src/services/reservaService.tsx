import api from "./api";

export interface EspacoComumItem {
    id: string;
    condominio_id: string;
    nome: string;
    descricao: string | null;
    capacidade: number | null;
    valor_taxa: number;
    requer_aprovacao: boolean;
    horario_abertura: string;
    horario_fechamento: string;
    ativo: boolean;
}

export type StatusReserva = "pendente" | "aprovada" | "recusada" | "cancelada";

export interface ReservaItem {
    id: string;
    espaco_id: string;
    espaco_nome: string;
    unidade_id: string;
    unidade: string;
    bloco: string;
    usuario_id: string;
    morador_nome: string;
    inicio: string;
    fim: string;
    status: StatusReserva;
    motivo_recusa: string | null;
    cobranca_id: string | null;
    criado_em: string | null;
}

export interface NovoEspacoPayload {
    nome: string;
    descricao?: string | null;
    capacidade?: number | null;
    valor_taxa?: number;
    requer_aprovacao?: boolean;
    horario_abertura?: string;
    horario_fechamento?: string;
}

export interface AtualizarEspacoPayload extends Partial<NovoEspacoPayload> {
    ativo?: boolean;
}

export interface NovaReservaPayload {
    espaco_id: string;
    unidade_id: string;
    inicio: string;
    fim: string;
}

function extrairErro(error: any, mensagemPadrao: string): Error {
    if (error?.response?.data?.erro) {
        return new Error(error.response.data.erro);
    }
    return new Error(mensagemPadrao);
}

export async function listarEspacos(
    condominioId: string,
    apenasAtivos: boolean = true
): Promise<EspacoComumItem[]> {
    try {
        const response = await api.get<EspacoComumItem[]>(
            `/reservas/condominio/${condominioId}/espacos`,
            { params: { apenas_ativos: apenasAtivos } }
        );
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao carregar espaços comuns.");
    }
}

export async function criarEspaco(
    condominioId: string,
    dados: NovoEspacoPayload
): Promise<EspacoComumItem & { mensagem: string }> {
    try {
        const response = await api.post(
            `/reservas/condominio/${condominioId}/espacos`,
            dados
        );
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao cadastrar espaço comum.");
    }
}

export async function atualizarEspaco(
    espacoId: string,
    dados: AtualizarEspacoPayload
): Promise<EspacoComumItem & { mensagem: string }> {
    try {
        const response = await api.put(`/reservas/espacos/${espacoId}`, dados);
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao atualizar espaço comum.");
    }
}

export async function desativarEspaco(
    espacoId: string
): Promise<{ id: string; ativo: boolean; mensagem: string }> {
    try {
        const response = await api.delete(`/reservas/espacos/${espacoId}`);
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao desativar espaço comum.");
    }
}

export async function listarReservas(
    condominioId: string,
    params?: {
        status?: StatusReserva;
        data?: string;
        espaco_id?: string;
    }
): Promise<ReservaItem[]> {
    try {
        const response = await api.get<ReservaItem[]>(
            `/reservas/condominio/${condominioId}`,
            { params }
        );
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao carregar reservas.");
    }
}

export async function criarReserva(
    dados: NovaReservaPayload
): Promise<ReservaItem & { mensagem: string }> {
    try {
        const response = await api.post("/reservas", dados);
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao solicitar reserva.");
    }
}

export async function aprovarReserva(
    reservaId: string
): Promise<ReservaItem & { mensagem: string }> {
    try {
        const response = await api.patch(`/reservas/${reservaId}/aprovar`);
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao aprovar reserva.");
    }
}

export async function recusarReserva(
    reservaId: string,
    motivoRecusa?: string
): Promise<ReservaItem & { mensagem: string }> {
    try {
        const response = await api.patch(`/reservas/${reservaId}/recusar`, {
            motivo_recusa: motivoRecusa,
        });
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao recusar reserva.");
    }
}

export async function cancelarReserva(
    reservaId: string
): Promise<ReservaItem & { mensagem: string }> {
    try {
        const response = await api.patch(`/reservas/${reservaId}/cancelar`);
        return response.data;
    } catch (error: any) {
        throw extrairErro(error, "Erro ao cancelar reserva.");
    }
}

