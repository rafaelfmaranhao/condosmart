import api from "./api";

// Formato retornado por GET /financeiro/condominio/<id>/resumo
export interface ResumoFinanceiro {
    mes: number;
    ano: number;
    saldo_mes: number;
    receitas_pagas: number;
    despesas_pagas: number;
    despesas_pendentes: number;
    despesas_total: number;
    inadimplencia: {
        taxa_percentual: number;
        total_cobrancas: number;
        unidades_atrasadas: number;
        valor_total_atrasado: number;
    };
}

// Formato retornado por GET /financeiro/condominio/<id>/despesas
export interface DespesaItem {
    id: string;
    condominio_id: string;
    categoria_id: string;
    categoria_nome: string;
    descricao: string;
    valor: number;
    data_vencimento: string;
    data_pagamento: string | null;
    status: "pago" | "pendente";
}

// Formato retornado por GET /financeiro/condominio/<id>/cobrancas
export interface CobrancaItem {
    id: string;
    unidade_id: string;
    unidade: string;
    bloco: string;
    morador: string;
    categoria_nome: string;
    valor: number;
    data_vencimento: string;
    data_pagamento: string | null;
    status: "pago" | "pendente" | "atrasado" | "cancelado";
}

export interface CategoriaItem {
    id: string;
    nome: string;
    tipo: "despesa" | "receita";
}

export interface NovaDespesaPayload {
    condominio_id: string;
    categoria_id: string;
    descricao: string;
    valor: number;
    data_vencimento: string;
    data_pagamento?: string | null;
}

export interface NovaCobrancaPayload {
    unidade_id: string;
    categoria_id: string;
    valor: number;
    data_vencimento: string;
}

export interface GerarCobrancasLotePayload {
    categoria_id: string;
    valor: number;
    data_vencimento: string;
    escopo?: "todas" | "ocupadas";
    bloco_id?: string | null;
    ignorar_duplicadas?: boolean;
}

export interface NovaReceitaPayload {
    condominio_id: string;
    categoria_id?: string | null;
    descricao: string;
    valor: number;
    data_recebimento: string;
}

// 1. Resumo financeiro do mês (saldo, entradas, saídas, inadimplência)
export async function getResumoFinanceiro(condominioId: string, mes?: number, ano?: number) {
    const response = await api.get<ResumoFinanceiro>(`/financeiro/${condominioId}/resumo`, {
        params: { mes, ano }
    });
    return response.data;
}

// 2. Listar despesas com filtros
export async function listarDespesas(
    condominioId: string,
    params?: { mes?: number; ano?: number; status?: "pago" | "pendente" }
) {
    const response = await api.get<DespesaItem[]>(`/financeiro/${condominioId}/despesas`, {
        params
    });
    return response.data;
}

// 3. Cadastrar nova despesa
export async function cadastrarDespesa(dados: NovaDespesaPayload) {
    const response = await api.post("/financeiro/despesas", dados);
    return response.data;
}

// 4. Registrar pagamento de despesa
export async function registrarPagamentoDespesa(despesaId: string, dataPagamento?: string) {
    const response = await api.patch(`/financeiro/despesas/${despesaId}/pagar`, {
        data_pagamento: dataPagamento
    });
    return response.data;
}

// 5. Listar cobranças das unidades
export async function listarCobrancas(
    condominioId: string,
    params?: { mes?: number; ano?: number; status?: "pago" | "pendente" | "atrasado" }
) {
    const response = await api.get<CobrancaItem[]>(`/financeiro/${condominioId}/cobrancas`, {
        params
    });
    return response.data;
}

// 6. Cadastrar nova cobrança
export async function cadastrarCobranca(dados: NovaCobrancaPayload) {
    const response = await api.post("/financeiro/cobrancas", dados);
    return response.data;
}

// 6.1. Gerar cobranças em lote para unidades do condomínio
export async function gerarCobrancasLote(condominioId: string, dados: GerarCobrancasLotePayload) {
    const response = await api.post(`/financeiro/${condominioId}/cobrancas/lote`, dados);
    return response.data as { criadas: number; ignoradas: number; total_unidades: number; mensagem: string };
}

// 7. Registrar pagamento de cobrança
export async function registrarPagamentoCobranca(cobrancaId: string, dataPagamento?: string) {
    const response = await api.patch(`/financeiro/cobrancas/${cobrancaId}/pagar`, {
        data_pagamento: dataPagamento
    });
    return response.data;
}

// 8. Listar categorias (globais, não dependem do condomínio)
export async function listarCategorias(tipo?: "despesa" | "receita") {
    const response = await api.get<CategoriaItem[]>("/financeiro/categorias", {
        params: { tipo }
    });
    return response.data;
}

// 9. Adicionar saldo / aporte ao caixa do condomínio
export async function cadastrarReceita(dados: NovaReceitaPayload) {
    const response = await api.post("/financeiro/receitas", dados);
    return response.data;
}

// ==========================================
// RELATÓRIOS FINANCEIROS
// ==========================================

export interface ItemFluxoCaixa {
    data: string; // AAAA-MM-DD
    receitas_cobrancas: number;
    receitas_extras: number;
    receitas: number;
    despesas_pagas: number;
    despesas_pendentes: number;
    despesas_total: number;
    saldo: number;
    saldo_acumulado: number;
}

export interface RelatorioFluxoResponse {
    periodo: {
        data_inicio: string | null;
        data_fim: string | null;
    };
    itens: ItemFluxoCaixa[];
    totais: {
        receitas_total: number;
        despesas_pagas: number;
        despesas_pendentes: number;
        despesas_total: number;
        saldo_periodo: number;
    };
}

export interface ItemCategoriaRelatorio {
    categoria_id: string | null;
    categoria_nome: string;
    valor_pago?: number;
    valor_pendente?: number;
    valor_total: number;
    quantidade: number;
    percentual: number;
}

export interface RelatorioCategoriasResponse {
    periodo: {
        data_inicio: string | null;
        data_fim: string | null;
    };
    total_despesas: number;
    total_receitas: number;
    despesas_por_categoria: ItemCategoriaRelatorio[];
    receitas_por_categoria: ItemCategoriaRelatorio[];
}

export interface CobrancaVencidaItem {
    id: string;
    categoria_nome: string;
    valor: number;
    data_vencimento: string;
    dias_atraso: number;
}

export interface UnidadeInadimplenteItem {
    unidade_id: string;
    unidade: string;
    bloco: string;
    morador: string;
    quantidade_cobrancas: number;
    valor_total_devido: number;
    maior_atraso_dias: number;
    vencimento_mais_antigo: string;
    cobrancas: CobrancaVencidaItem[];
}

export interface InadimplenciaPorData {
    data: string;
    quantidade_cobrancas: number;
    valor_total: number;
}

export interface RelatorioInadimplenciaResponse {
    periodo: {
        data_inicio: string | null;
        data_fim: string | null;
    };
    resumo: {
        total_unidades: number;
        unidades_inadimplentes: number;
        taxa_inadimplencia_unidades: number;
        total_cobrancas_vencidas: number;
        valor_total_inadimplente: number;
    };
    unidades: UnidadeInadimplenteItem[];
    por_data: InadimplenciaPorData[];
}

export interface FiltroPeriodoRelatorio {
    data_inicio?: string;
    data_fim?: string;
}

// 10. Relatório de Fluxo de Caixa (diário por data completa)
export async function getRelatorioFluxo(
    condominioId: string,
    filtro?: FiltroPeriodoRelatorio
): Promise<RelatorioFluxoResponse> {
    const response = await api.get<RelatorioFluxoResponse>(
        `/financeiro/${condominioId}/relatorios/fluxo`,
        { params: filtro }
    );
    return response.data;
}

// 11. Relatório por Categorias (DRE)
export async function getRelatorioCategorias(
    condominioId: string,
    filtro?: FiltroPeriodoRelatorio
): Promise<RelatorioCategoriasResponse> {
    const response = await api.get<RelatorioCategoriasResponse>(
        `/financeiro/${condominioId}/relatorios/categorias`,
        { params: filtro }
    );
    return response.data;
}

// 12. Relatório de Inadimplência Detalhado
export async function getRelatorioInadimplencia(
    condominioId: string,
    filtro?: FiltroPeriodoRelatorio
): Promise<RelatorioInadimplenciaResponse> {
    const response = await api.get<RelatorioInadimplenciaResponse>(
        `/financeiro/${condominioId}/relatorios/inadimplencia`,
        { params: filtro }
    );
    return response.data;
}

