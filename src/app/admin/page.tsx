"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  RefreshCw,
  Send,
  Database,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { sincronizarInscricoes, enviarEmails } from "@/lib/inscricao-service";
import { getApiErrorMessage } from "@/lib/api";
import type { SendResponse, SyncResponse } from "@/types/inscricao";

export default function AdminPage() {
  const [syncLoading, setSyncLoading] = useState(false);
  const [sendLoading, setSendLoading] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResponse | null>(null);
  const [sendResult, setSendResult] = useState<SendResponse | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  const handleSync = async () => {
    setSyncLoading(true);
    setSyncError(null);
    setSyncResult(null);
    try {
      const data = await sincronizarInscricoes();
      setSyncResult(data);
    } catch (err) {
      setSyncError(
        getApiErrorMessage(err, "Falha ao sincronizar com o WooCommerce."),
      );
    } finally {
      setSyncLoading(false);
    }
  };

  const handleSend = async () => {
    setSendLoading(true);
    setSendError(null);
    setSendResult(null);
    try {
      const data = await enviarEmails();
      setSendResult(data);
    } catch (err) {
      setSendError(getApiErrorMessage(err, "Falha ao disparar os e-mails."));
    } finally {
      setSendLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Link
          href="/"
          className="mb-6 inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar
        </Link>

        <h1 className="mb-1 font-display text-xl sm:text-2xl font-semibold tracking-tight">
          Painel administrativo
        </h1>
        <p className="mb-8 text-sm text-muted-foreground">
          Ações de manutenção da base de inscrições. Use com atenção — a
          sincronização e o disparo de e-mails podem levar alguns instantes.
        </p>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="flex h-9 w-9 min-w-[36px] items-center justify-center rounded-lg bg-secondary text-primary">
                  <Database className="size-4.5" />
                </span>
                <div>
                  <CardTitle>Sincronizar pedidos</CardTitle>
                  <CardDescription>
                    Busca novos pedidos concluídos no WooCommerce e gera os QR
                    Codes.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              <Button
                onClick={handleSync}
                disabled={syncLoading}
                className="w-full sm:w-fit gap-1.5"
              >
                <RefreshCw
                  className={`size-4 ${syncLoading ? "animate-spin" : ""}`}
                />
                {syncLoading ? "Sincronizando…" : "Sincronizar agora"}
              </Button>

              {syncError && <StatusBox tipo="erro" mensagem={syncError} />}

              {syncResult && (
                <StatusBox
                  tipo="sucesso"
                  mensagem={syncResult.message}
                  detalhes={
                    [
                      typeof syncResult.total_inscricoes_sincronizadas ===
                        "number" &&
                        `${syncResult.total_inscricoes_sincronizadas} inscrições processadas`,
                      typeof syncResult.novas_inscricoes_inseridas ===
                        "number" &&
                        `${syncResult.novas_inscricoes_inseridas} novas inscrições inseridas`,
                    ].filter(Boolean) as string[]
                  }
                />
              )}
            </CardContent>
          </Card>

          <Separator />

          {/* Enviar e-mails */}
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="flex h-9 w-9 min-w-[36px] items-center justify-center rounded-lg bg-secondary text-primary">
                  <Mail className="size-4.5" />
                </span>
                <div>
                  <CardTitle>Disparar e-mails</CardTitle>
                  <CardDescription>
                    Envia o QR Code de acesso para quem ainda não recebeu por
                    e-mail.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              <Button
                onClick={handleSend}
                disabled={sendLoading}
                className="w-full sm:w-fit gap-1.5"
              >
                <Send
                  className={`size-4 ${sendLoading ? "animate-pulse" : ""}`}
                />
                {sendLoading ? "Enviando…" : "Enviar e-mails pendentes"}
              </Button>

              {sendError && <StatusBox tipo="erro" mensagem={sendError} />}

              {sendResult && (
                <StatusBox
                  tipo="sucesso"
                  mensagem={sendResult.message}
                  detalhes={
                    [
                      typeof sendResult.emails_enviados === "number" &&
                        `${sendResult.emails_enviados} e-mails enviados com sucesso`,
                      typeof sendResult.emails_com_falha === "number" &&
                        sendResult.emails_com_falha > 0 &&
                        `${sendResult.emails_com_falha} falharam`,
                    ].filter(Boolean) as string[]
                  }
                />
              )}

              {sendResult?.detalhes_erros &&
                sendResult.detalhes_erros.length > 0 && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 overflow-x-auto">
                    <p className="mb-2 text-xs font-medium text-destructive">
                      Falhas de envio:
                    </p>
                    <ul className="flex flex-col gap-1 min-w-[300px]">
                      {sendResult.detalhes_erros.map((erro) => (
                        <li
                          key={erro.id_inscricao}
                          className="text-xs text-muted-foreground break-words"
                        >
                          #{erro.id_inscricao} — {erro.email || "sem e-mail"}:{" "}
                          {erro.erro}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function StatusBox({
  tipo,
  mensagem,
  detalhes,
}: {
  tipo: "sucesso" | "erro";
  mensagem: string;
  detalhes?: string[];
}) {
  const isErro = tipo === "erro";

  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border p-3 ${
        isErro
          ? "border-destructive/30 bg-destructive/10"
          : "border-success/30 bg-success/10"
      }`}
    >
      {isErro ? (
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
      )}

      <div className="flex flex-col gap-1">
        <p
          className={`text-sm ${
            isErro ? "text-destructive" : "text-foreground"
          }`}
        >
          {mensagem}
        </p>

        {detalhes && detalhes.length > 0 && (
          <ul className="flex flex-col gap-0.5">
            {detalhes.map((d, i) => (
              <li key={i} className="text-xs text-muted-foreground">
                {d}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
