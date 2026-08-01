import type { QrCodePayload } from "@/types/inscricao";

/**
 * O backend gera o QR Code com o conteúdo no formato:
 *   "PEDIDO:602|EMAIL:usuario@email.com|NOME:Fulano de Tal"
 * Ver: controller/syncController.js -> const qrContent = `PEDIDO:${...}|EMAIL:${...}|NOME:${...}`
 *
 * Quando o campo é "N/A" (não disponível), tratamos como null.
 */
export function parseQrCodeContent(raw: string): QrCodePayload | null {
  if (!raw || typeof raw !== "string") return null;

  const partes = raw.split("|").reduce<Record<string, string>>((acc, parte) => {
    const [chave, ...resto] = parte.split(":");
    if (!chave) return acc;
    acc[chave.trim().toUpperCase()] = resto.join(":").trim();
    return acc;
  }, {});

  const pedido = partes["PEDIDO"];
  if (!pedido) return null;

  const email = partes["EMAIL"] && partes["EMAIL"] !== "N/A" ? partes["EMAIL"] : null;
  const nome = partes["NOME"] && partes["NOME"] !== "N/A" ? partes["NOME"] : null;

  return { pedido, email, nome };
}
