import api from "./api";

export interface MensagemChat {
  id: string;
  autor: "usuario" | "ia";
  texto: string;
  criadoEm: string;
}

export async function enviarMensagemAssistente(
  condominioId: string,
  mensagem: string,
  historico: Pick<MensagemChat, "autor" | "texto">[]
): Promise<string> {
  try {
    const response = await api.post(
      `/${condominioId}/assistente/chat`,
      { mensagem, historico },
      { timeout: 30000 }
    );
    return response.data.resposta;
  } catch (error: any) {
    const msg =
      error?.response?.data?.erro ||
      error?.response?.data?.msg ||
      error?.message ||
      "Não foi possível conectar com o assistente no momento.";
    throw new Error(msg);
  }
}
