import api from "./api";

export interface DashboardData {
    condominio: {
        id: string;
        nome: string;
        endereco: string;
    }
    sindico_nome : string;
    total_blocos: number;
    total_unidades: number;
    unidades_ocupadas: number;
    unidades_vagas: number;
    total_moradores: number;
    inadimplencia: {
        taxa_percentual: number;
        cobrancas_atrasadas: number;
        total_cobrancas: number;
    };
}
export async function getDashboardData(condominioId: string, usuarioId: string) {
    const response = await api.get<DashboardData>('/dashboard', {
        params: {
            condominio_id: condominioId,
            usuario_id: usuarioId
        }
    });
    return response.data;
}