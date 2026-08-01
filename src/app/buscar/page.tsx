"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, Search, SearchX, Send, ShieldCheck, ShieldQuestion } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { buscarInscricoes, realizarCheckin } from "@/lib/inscricao-service";
import { getApiErrorMessage } from "@/lib/api";
import type { Inscricao } from "@/types/inscricao";
import { toast } from "sonner";

export default function BuscarPage() {
  const [termo, setTermo] = useState("");
  const [resultados, setResultados] = useState<Inscricao[] | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termo.trim()) return;

    setCarregando(true);
    setErro(null);
    setResultados(null);

    try {
      const data = await buscarInscricoes(termo.trim());
      setResultados(data.resultados ?? []);
    } catch (err) {
      setErro(getApiErrorMessage(err, "Não foi possível realizar a busca."));
    } finally {
      setCarregando(false);
    }
  };

  const handleCheckin = async (inscricao: Inscricao) => {
    setProcessandoId(inscricao.id_inscricao);
    try {
      const data = await realizarCheckin({
        pedido: String(inscricao.id_pedido),
        email: inscricao.email_inscrito,
        nome: inscricao.nome_completo,
      });

      if (data.already_done) {
        toast.info(data.message);
      } else if (data.success) {
        toast.success(data.message);
        setResultados((prev) =>
          prev
            ? prev.map((item) =>
                item.id_inscricao === inscricao.id_inscricao
                  ? { ...item, status_checkin: 1 }
                  : item
              )
            : prev
        );
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Erro ao confirmar check-in."));
    } finally {
      setProcessandoId(null);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 py-8">
        <Link
          href="/"
          className="mb-6 inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar
        </Link>

        <h1 className="mb-1 font-display text-2xl font-semibold tracking-tight">
          Buscar inscrição
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Pesquise por e-mail ou CPF para localizar e credenciar um participante.
        </p>

        <form onSubmit={handleBuscar} className="mb-8 flex gap-2">
          <Input
            placeholder="E-mail ou CPF"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" disabled={carregando || !termo.trim()} className="gap-1.5">
            <Search className="size-4" />
            Buscar
          </Button>
        </form>

        {carregando && (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        )}

        {!carregando && erro && (
          <Card className="items-center border-destructive/30 bg-destructive/10 py-8 text-center">
            <CardContent className="flex flex-col items-center gap-2">
              <SearchX className="size-8 text-destructive" />
              <p className="text-sm text-destructive">{erro}</p>
            </CardContent>
          </Card>
        )}

        {!carregando && resultados && resultados.length === 0 && (
          <Card className="items-center border-dashed py-10 text-center">
            <CardContent className="flex flex-col items-center gap-2">
              <SearchX className="size-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Nenhuma inscrição encontrada para &ldquo;{termo}&rdquo;.
              </p>
            </CardContent>
          </Card>
        )}

        {!carregando && resultados && resultados.length > 0 && (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-muted-foreground">
              {resultados.length} resultado{resultados.length > 1 ? "s" : ""} encontrado
              {resultados.length > 1 ? "s" : ""}
            </p>
            {resultados.map((inscricao) => (
              <ResultadoCard
                key={inscricao.id_inscricao}
                inscricao={inscricao}
                processando={processandoId === inscricao.id_inscricao}
                onCheckin={() => handleCheckin(inscricao)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function ResultadoCard({
  inscricao,
  processando,
  onCheckin,
}: {
  inscricao: Inscricao;
  processando: boolean;
  onCheckin: () => void;
}) {
  const credenciado = inscricao.status_checkin === 1;

  return (
    <Card className="gap-3 py-4">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold leading-tight">
              {inscricao.nome_completo || "Nome não informado"}
            </h3>
            <p className="text-xs text-muted-foreground">Pedido #{inscricao.id_pedido}</p>
          </div>
          {credenciado ? (
            <Badge variant="success" className="gap-1">
              <ShieldCheck className="size-3" />
              Credenciado
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1">
              <ShieldQuestion className="size-3" />
              Pendente
            </Badge>
          )}
        </div>

        <div className="flex flex-col gap-1 text-xs text-muted-foreground">
          {inscricao.email_inscrito && (
            <span className="flex items-center gap-1.5">
              <Mail className="size-3.5" />
              {inscricao.email_inscrito}
            </span>
          )}
          {inscricao.telefone && (
            <span className="flex items-center gap-1.5">
              <Phone className="size-3.5" />
              {inscricao.telefone}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Send className="size-3.5" />
            {inscricao.status_envio === 1 ? "E-mail enviado" : "E-mail pendente de envio"}
          </span>
        </div>

        {!credenciado && (
          <Button
            size="sm"
            onClick={onCheckin}
            disabled={processando}
            className="mt-1 w-fit gap-1.5"
          >
            <ShieldCheck className="size-3.5" />
            {processando ? "Confirmando…" : "Confirmar check-in"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
