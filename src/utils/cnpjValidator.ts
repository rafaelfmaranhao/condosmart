/**
 * Formata uma string de CNPJ aplicando a máscara 00.000.000/0000-00 (máximo 14 dígitos)
 */
export function formatarCNPJ(valor: string): string {
    const limpo = valor.replace(/\D/g, "").slice(0, 14);

    return limpo
        .replace(/^(\d{2})(\d)/, "$1.$2")
        .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1/$2")
        .replace(/(\d{4})(\d)/, "$1-$2");
}

/**
 * Valida se o CNPJ possui o tamanho real correto (exatamente 14 dígitos numéricos)
 */
export function validarTamanhoCNPJ(cnpj: string): boolean {
    const limpo = cnpj.replace(/\D/g, "");
    return limpo.length === 14;
}
