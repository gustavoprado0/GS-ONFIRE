"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Keyboard,
  QrCode,
  RotateCcw,
  ShieldAlert,
  UserRound,
  XCircle,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { QrScanner } from "@/components/qr-scanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { realizarCheckin } from "@/lib/inscricao-service";
import { getApiErrorMessage } from "@/lib/api";
import { parseQrCodeContent } from "@/lib/qrcode-parser";
import type { CheckinResponse } from "@/types/inscricao";

type ResultadoTipo = "sucesso" | "duplicado" | "erro";

interface Resultado {
  tipo: ResultadoTipo;
  mensagem: string;
  nome?: string | null;
}

export default function CheckinPage() {
  const [modo, setModo] = useState<"camera" | "manual">("camera");
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [manualPedido, setManualPedido] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [manualNome, setManualNome] = useState("");

  // Evita reprocessar o mesmo QR várias vezes seguidas enquanto a câmera continua lendo
  const ultimoCodigoRef = useRef<string | null>(null);
  const processandoRef = useRef(false);

  const processarCheckin = useCallback(
    async (pedido: string, email: string | null, nome: string | null) => {
      if (processandoRef.current) return;
      processandoRef.current = true;
      setCarregando(true);
      setResultado(null);

      try {
        const data: CheckinResponse = await realizarCheckin({ pedido, email, nome });

        if (data.already_done) {
          setResultado({
            tipo: "duplicado",
            mensagem: data.message,
            nome,
          });
        } else if (data.success) {
          setResultado({
            tipo: "sucesso",
            mensagem: data.message,
            nome,
          });
        } else {
          setResultado({ tipo: "erro", mensagem: data.message || "Não foi possível confirmar o check-in." });
        }
      } catch (err) {
        setResultado({
          tipo: "erro",
          mensagem: getApiErrorMessage(err, "Inscrição não encontrada para os dados fornecidos."),
        });
      } finally {
        setCarregando(false);
        processandoRef.current = false;
      }
    },
    []
  );

  const handleScan = useCallback(
    (decodedText: string) => {
      if (decodedText === ultimoCodigoRef.current) return; // ignora leituras repetidas do mesmo frame
      ultimoCodigoRef.current = decodedText;

      const payload = parseQrCodeContent(decodedText);
      if (!payload) {
        setResultado({
          tipo: "erro",
          mensagem: "QR Code inválido ou não reconhecido pelo sistema.",
        });
        return;
      }

      processarCheckin(payload.pedido, payload.email, payload.nome);
    },
    [processarCheckin]
  );

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualPedido.trim()) return;
    processarCheckin(
      manualPedido.trim(),
      manualEmail.trim() || null,
      manualNome.trim() || null
    );
  };

  const escanearNovamente = () => {
    setResultado(null);
    ultimoCodigoRef.current = null;
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 py-8">
        <Link
          href="/"
          className="mb-6 inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar
        </Link>

        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Check-in
          </h1>
          <div className="flex gap-1 rounded-lg bg-secondary p-1">
            <button
              onClick={() => {
                setModo("camera");
                setResultado(null);
              }}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                modo === "camera"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <QrCode className="size-3.5" />
              Câmera
            </button>
            <button
              onClick={() => {
                setModo("manual");
                setResultado(null);
              }}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                modo === "manual"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Keyboard className="size-3.5" />
              Manual
            </button>
          </div>
        </div>

        {modo === "camera" && !resultado && (
          <>
            <QrScanner onScan={handleScan} paused={carregando} />
            <p className="mt-4 text-center text-sm text-muted-foreground">
              {carregando
                ? "Verificando inscrição…"
                : "Posicione o QR Code do participante dentro da área marcada."}
            </p>
          </>
        )}

        {modo === "manual" && !resultado && (
          <Card>
            <CardContent>
              <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground">
                  Use quando o QR Code não puder ser lido. Informe o número do pedido e o
                  e-mail <span className="text-foreground">ou</span> o nome completo do
                  participante.
                </p>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pedido">Nº do pedido *</Label>
                  <Input
                    id="pedido"
                    inputMode="numeric"
                    placeholder="Ex: 602"
                    value={manualPedido}
                    onChange={(e) => setManualPedido(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="participante@email.com"
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="nome">Nome completo</Label>
                  <Input
                    id="nome"
                    placeholder="Usado se o e-mail não for informado"
                    value={manualNome}
                    onChange={(e) => setManualNome(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  disabled={carregando || !manualPedido.trim()}
                  className="mt-1"
                >
                  {carregando ? "Verificando…" : "Confirmar check-in"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {resultado && (
          <ResultadoCheckin resultado={resultado} onReiniciar={escanearNovamente} />
        )}
      </main>
    </div>
  );
}

function ResultadoCheckin({
  resultado,
  onReiniciar,
}: {
  resultado: Resultado;
  onReiniciar: () => void;
}) {
  const config = {
    sucesso: {
      icon: CheckCircle2,
      iconClass: "text-success",
      bgClass: "bg-success/10 border-success/30",
      badge: <Badge variant="success">Check-in confirmado</Badge>,
    },
    duplicado: {
      icon: ShieldAlert,
      iconClass: "text-primary",
      bgClass: "bg-primary/10 border-primary/30",
      badge: <Badge variant="outline">Já credenciado</Badge>,
    },
    erro: {
      icon: XCircle,
      iconClass: "text-destructive",
      bgClass: "bg-destructive/10 border-destructive/30",
      badge: <Badge variant="destructive">Não encontrado</Badge>,
    },
  }[resultado.tipo];

  const Icon = config.icon;

  return (
    <Card className={`items-center border py-10 text-center ${config.bgClass}`}>
      <CardContent className="flex flex-col items-center gap-4">
        <Icon className={`size-16 ${config.iconClass}`} strokeWidth={1.5} />
        {config.badge}
        {resultado.nome && (
          <div className="flex items-center gap-1.5 text-lg font-medium">
            <UserRound className="size-4.5 text-muted-foreground" />
            {resultado.nome}
          </div>
        )}
        <p className="text-pretty text-sm text-muted-foreground">{resultado.mensagem}</p>
        <Button onClick={onReiniciar} className="mt-2 gap-1.5" size="lg">
          <RotateCcw className="size-4" />
          Escanear próximo
        </Button>
      </CardContent>
    </Card>
  );
}
