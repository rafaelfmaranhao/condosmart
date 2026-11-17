import api from "./api";
import type { Aviso } from "./avisoService";
import type { EnqueteItem } from "./enqueteService";

export type SituacaoCobranca = "pendente" | "atrasado" | "pago" | "cancelado";

export interface UnidadeProprietario {
    id: string;
    numero: string;
    bloco: string;
    condominio_id: string;
    em_aberto: number;
    quantidade_abertas: number;
}

export interface CobrancaProprietario {
    id: string;
    unidade_id: string;
    unidade: string;
    bloco: string;
    categoria: string;
    valor: number;
    data_vencimento: string;
    data_pagamento: string | null;
    status: SituacaoCobranca;
}

export interface PainelProprietario {
    unidades: UnidadeProprietario[];
    resumo: Record<SituacaoCobranca, { valor: number; quantidade: number }>;
    itens: CobrancaProprietario[];
    proximas: CobrancaProprietario[];
    total: number;
    pagina: number;
    paginas: number;
    unidade_id: string | null;
}

export interface FiltrosProprietario {
    unidade_id?: string;
    mes?: number;
    ano?: number;
    status?: SituacaoCobranca | "todos";
    pagina?: number;
}

export async function getPainelProprietario(
    condominioId: string,
    filtros: FiltrosProprietario = {},
) {
    return (
        await api.get<PainelProprietario>(`/proprietario/${condominioId}/painel`, {
            params: filtros,
        })
    ).data;
}

export async function getAvisosProprietario(condominioId: string) {
    return (await api.get<Aviso[]>(`/comunicacao/aviso/listar/${condominioId}`)).data;
}

export async function getEnquetesProprietario(condominioId: string) {
    return (await api.get<EnqueteItem[]>(`/comunicacao/enquetes/listar/${condominioId}`)).data;
}

export async function votarComoProprietario(enqueteId: string, opcaoId: string) {
    await api.post("/comunicacao/enquetes/votar", { enquete_id: enqueteId, opcao_id: opcaoId });
}
