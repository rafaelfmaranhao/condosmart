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

export function formatarDataHoje(): string {
    const data = new Date().toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });
    const limpa = data.replace("-feira", "");
    return limpa.charAt(0).toUpperCase() + limpa.slice(1);
}

export function formatarDataBrInput(texto: string): string {
    const digitos = texto.replace(/\D/g, "").slice(0, 8);
    if (digitos.length <= 2) return digitos;
    if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
    return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

export function hojeBr(): string {
    const agora = new Date();
    const d = String(agora.getDate()).padStart(2, "0");
    const m = String(agora.getMonth() + 1).padStart(2, "0");
    return `${d}/${m}/${agora.getFullYear()}`;
}

export function dataBrParaIso(valor: string): string {
    return valor.trim().split("/").reverse().join("-");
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

        const dataCurta = dtInicio
            .toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "short",
                timeZone: "America/Sao_Paulo",
            })
            .replace(".", "");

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

        return `${dataCurta} • ${horaInicio} - ${horaFim}`;
    } catch {
        return `${inicioIso} - ${fimIso}`;
    }
}
