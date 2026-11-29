import type { PerfilUsuario, VinculoUsuario } from "@/services/authService";
import type { Href } from "expo-router";

export interface UserData {
    usuarioId: string;
    condominioId: string;
    condominioNome?: string;
    nome: string;
    email?: string;
    papel?: string;
    vinculos: VinculoUsuario[];
    vinculoId?: string;
    unidadeId?: string;
    unidadeNome?: string;
    bloco?: string;
}

export function construirSessao(perfil: PerfilUsuario, anterior?: Partial<UserData> & { unidade_id?: string }, preferido?: string): UserData {
    if (perfil.vinculos.some(v => !v.vinculo_id)) throw new Error("Atualize o backend para identificar os vínculos de acesso.");

    const vinculos = perfil.vinculos.filter(v => v.vinculo_id && v.condominio_id && (v.tipo !== "unidade" || v.unidade_id));
    let escolhido: VinculoUsuario | undefined;

    if (preferido) escolhido = vinculos.find(v => v.vinculo_id === preferido);
    else if (anterior?.usuarioId === perfil.id) {
        if (anterior.vinculoId) escolhido = vinculos.find(v => v.vinculo_id === anterior.vinculoId);
        else {
            const candidatos = vinculos.filter(v => v.condominio_id === anterior.condominioId && v.papel === anterior.papel &&
                (v.tipo !== "unidade" || v.unidade_id === (anterior.unidadeId ?? anterior.unidade_id)));

            if (candidatos.length === 1) escolhido = candidatos[0];
        }
        // Um vínculo removido exige seleção explícita; não escolhe outro papel.
    } else if (vinculos.length === 1) escolhido = vinculos[0];

    return {
        usuarioId: perfil.id,
        nome: perfil.nome,
        email: perfil.email,
        vinculos,
        vinculoId: escolhido?.vinculo_id,
        condominioId: escolhido?.condominio_id ?? "",
        condominioNome: escolhido?.condominio_nome,
        papel: escolhido?.papel,
        unidadeId: escolhido?.tipo === "unidade" ? escolhido.unidade_id : undefined,
        unidadeNome: escolhido?.tipo === "unidade" ? escolhido.unidade : undefined,
        bloco: escolhido?.tipo === "unidade" ? escolhido.bloco : undefined,
    };
}

export function destinoContexto(usuario: UserData | null) {
    if (!usuario) return "/auth/login" as const;

    if (!usuario.vinculoId || !usuario.condominioId) return "/auth/selecionar-contexto" as const;

    switch (usuario.papel) {
        case "sindico": case "administrador": return "/sindico/inicio" as const;
        case "morador": return "/morador/inicio" as const;
        case "proprietario": return "/proprietario/inicio" as const;
        case "porteiro": case "portaria": return "/portaria/inicio" as Href;
        default: return "/auth/contexto-indisponivel" as const;
    }
}

export function nomePapel(papel: string) {
    return ({
        sindico: "Síndico",
        administrador: "Administrador",
        morador: "Morador",
        proprietario: "Proprietário",
        porteiro: "Porteiro"
    } as Record<string, string>)[papel] ?? papel;
}

export function vinculosDoPerfil(vinculos: VinculoUsuario[], condominioId: string, papel: string) {
    return vinculos.filter(v => v.condominio_id === condominioId && v.papel === papel);
}

export function candidatoUnico(vinculos: VinculoUsuario[], unidadePreferida?: string) {
    const mesmaUnidade = unidadePreferida ? vinculos.filter(v => v.unidade_id === unidadePreferida) : [];

    if (mesmaUnidade.length === 1) return mesmaUnidade[0];

    return vinculos.length === 1 ? vinculos[0] : undefined;
}
