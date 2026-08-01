/**
 * Tipos espelhando exatamente o que o backend (gsconf-api) retorna/espera.
 * Ver: controller/checkinController.js, searchController.js, syncController.js, sendController.js
 */

export interface Inscricao {
  id_inscricao: number;
  id_pedido: number;
  cpf_pedido: string | null;
  email_inscrito: string | null;
  nome_completo: string | null;
  telefone: string | null;
  status_envio: 0 | 1;
  status_checkin: 0 | 1;
}

/** Payload decodificado do conteúdo do QR Code: "PEDIDO:602|EMAIL:usuario@email.com|NOME:Fulano" */
export interface QrCodePayload {
  pedido: string;
  email: string | null;
  nome: string | null;
}

/** POST /checkin */
export interface CheckinRequest {
  pedido: string;
  email?: string | null;
  nome?: string | null;
}

export interface CheckinResponse {
  success: boolean;
  message: string;
  already_done?: boolean;
}

/** GET /inscricoes?busca=... */
export interface BuscarInscricoesResponse {
  success: boolean;
  message?: string;
  total_resultados?: number;
  resultados?: Inscricao[];
}

/** POST /sync */
export interface SyncResponse {
  success: boolean;
  message: string;
  total_inscricoes_sincronizadas?: number;
  novas_inscricoes_inseridas?: number;
  error?: string;
}

/** POST /send */
export interface SendResponse {
  success: boolean;
  message: string;
  emails_enviados?: number;
  emails_com_falha?: number;
  detalhes_erros?: Array<{
    id_inscricao: number;
    email: string | null;
    erro: string;
  }>;
}

/** Formato genérico de erro que a API pode devolver (400/404/500) */
export interface ApiErrorResponse {
  success: false;
  message: string;
  error?: string;
}
