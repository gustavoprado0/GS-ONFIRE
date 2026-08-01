import { api } from "@/lib/api";
import type {
  BuscarInscricoesResponse,
  CheckinRequest,
  CheckinResponse,
  SendResponse,
  SyncResponse,
} from "@/types/inscricao";

/** POST /checkin — envia o pedido/email/nome extraídos do QR Code (ou digitados manualmente) */
export async function realizarCheckin(payload: CheckinRequest) {
  const { data } = await api.post<CheckinResponse>("/checkin", payload);
  return data;
}

/** GET /inscricoes?busca=... — busca por e-mail ou CPF */
export async function buscarInscricoes(busca: string) {
  const { data } = await api.get<BuscarInscricoesResponse>("/inscricoes", {
    params: { busca },
  });
  return data;
}

/** POST /sync — sincroniza pedidos do WooCommerce com o banco local */
export async function sincronizarInscricoes() {
  const { data } = await api.post<SyncResponse>("/sync");
  return data;
}

/** POST /send — dispara e-mails com QR Code para quem ainda não recebeu */
export async function enviarEmails() {
  const { data } = await api.post<SendResponse>("/send");
  return data;
}
