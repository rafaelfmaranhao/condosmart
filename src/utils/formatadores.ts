export const NOMES_MESES = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
] as const;

export function formatarMoeda(valor?: number | null): string {
    const num = valor ?? 0;
    return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatarDataIso(dataIso?: string | null, vazio = ""): string {
    if (!dataIso) return vazio;
    const partes = dataIso.split("T")[0].split("-");
    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return dataIso;
}

export function formatarDataCurta(dataIso?: string | null, vazio = ""): string {
    if (!dataIso) return vazio;
    const limpo = dataIso.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(limpo)) {
        return formatarDataIso(limpo, vazio);
    }
    try {
        const data = new Date(limpo);
        if (Number.isNaN(data.getTime())) {
            return formatarDataIso(limpo, vazio);
        }
        return data.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
    } catch {
        return vazio || dataIso;
    }
}

export function formatarDataHora(dataIso?: string | null, vazio = ""): string {
    if (!dataIso) return vazio;
    try {
        const data = new Date(dataIso);
        if (Number.isNaN(data.getTime())) {
            return vazio || dataIso;
        }
        return data.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch {
        return vazio || dataIso;
    }
}

export function formatarDataHoje(): string {
    const data = new Date().toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });
    const limpa = data.replace("-feira", "");
    return limpa.charAt(0).toUpperCase() + limpa.slice(1);
}

export function formatarDataParaBr(data: Date): string {
    const d = String(data.getDate()).padStart(2, "0");
    const m = String(data.getMonth() + 1).padStart(2, "0");
    return `${d}/${m}/${data.getFullYear()}`;
}

export function formatarDataBrInput(texto: string): string {
    const digitos = texto.replace(/\D/g, "").slice(0, 8);
    if (digitos.length <= 2) return digitos;
    if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
    return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

export function hojeBr(): string {
    return formatarDataParaBr(new Date());
}

export function adicionarDiasBr(dias: number): string {
    const data = new Date();
    data.setDate(data.getDate() + dias);
    return formatarDataParaBr(data);
}

export function validarDataBr(valor: string): boolean {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor.trim());
    if (!match) return false;
    const dia = Number(match[1]);
    const mes = Number(match[2]);
    const ano = Number(match[3]);
    if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
    const data = new Date(ano, mes - 1, dia);
    return (
        data.getFullYear() === ano &&
        data.getMonth() === mes - 1 &&
        data.getDate() === dia
    );
}

export function dataBrParaIso(valor: string): string {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor.trim());
    if (match) {
        return `${match[3]}-${match[2]}-${match[1]}`;
    }
    return valor.trim().split("/").reverse().join("-");
}

export function formatarHoraInput(texto: string): string {
    const digitos = texto.replace(/\D/g, "").slice(0, 4);
    if (digitos.length <= 2) return digitos;
    return `${digitos.slice(0, 2)}:${digitos.slice(2)}`;
}

export function completarHoraInput(texto: string): string {
    const digitos = texto.replace(/\D/g, "").slice(0, 4);
    if (!digitos) return "";
    if (digitos.length === 1) return `0${digitos}:00`;
    if (digitos.length === 2) return `${digitos}:00`;
    if (digitos.length === 3) return `${digitos.slice(0, 2)}:${digitos.slice(2)}0`;
    return `${digitos.slice(0, 2)}:${digitos.slice(2)}`;
}

export function validarHora(valor: string): boolean {
    const match = /^(\d{2}):(\d{2})$/.exec(valor.trim());
    if (!match) return false;
    const horas = Number(match[1]);
    const minutos = Number(match[2]);
    return horas >= 0 && horas <= 23 && minutos >= 0 && minutos <= 59;
}

export function formatarCpfInput(texto: string): string {
    const digitos = texto.replace(/\D/g, "").slice(0, 11);
    if (digitos.length <= 3) return digitos;
    if (digitos.length <= 6) return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
    if (digitos.length <= 9) {
        return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
    }
    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
}

export function validarCpf(valor: string): boolean {
    const digitos = valor.replace(/\D/g, "");
    return digitos.length === 11;
}

export function formatarCNPJ(valor: string): string {
    const limpo = valor.replace(/\D/g, "").slice(0, 14);

    return limpo
        .replace(/^(\d{2})(\d)/, "$1.$2")
        .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1/$2")
        .replace(/(\d{4})(\d)/, "$1-$2");
}

export function validarTamanhoCNPJ(cnpj: string): boolean {
    const limpo = cnpj.replace(/\D/g, "");
    return limpo.length === 14;
}

export function normalizarTexto(texto: string): string {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR")
        .trim();
}

export function formatarIntervaloReserva(inicioIso: string, fimIso: string): string {
    try {
        const dtInicio = new Date(inicioIso);
        const dtFim = new Date(fimIso);

        const dataCompleta = dtInicio.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "America/Sao_Paulo",
        });

        const horaInicio = dtInicio.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "America/Sao_Paulo",
        });

        const horaFim = dtFim.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "America/Sao_Paulo",
        });

        return `${dataCompleta} • ${horaInicio} - ${horaFim}`;
    } catch {
        return `${inicioIso} - ${fimIso}`;
    }
}
