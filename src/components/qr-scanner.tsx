"use client";

import { useCallback, useState } from "react";
import { Scanner, type IDetectedBarcode, type IScannerError } from "@yudiel/react-qr-scanner";
import { CameraOff, RefreshCw, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QrScannerProps {
  onScan: (decodedText: string) => void;
  /** Pausa a leitura (ex: enquanto uma requisição está em andamento) */
  paused?: boolean;
}

type Status = "running" | "error" | "no-camera";

export function QrScanner({ onScan, paused = false }: QrScannerProps) {
  const [status, setStatus] = useState<Status>("running");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [retryKey, setRetryKey] = useState(0);

  const handleScan = useCallback(
    (codes: IDetectedBarcode[]) => {
      const rawValue = codes[0]?.rawValue;
      if (rawValue) onScan(rawValue);
    },
    [onScan]
  );

  const handleError = useCallback((error: IScannerError) => {
    console.error("Erro no scanner de QR Code:", error);
    if (error.kind === "no-camera") {
      setStatus("no-camera");
      return;
    }
    setStatus("error");
    setErrorMsg(
      error.kind === "permission-denied"
        ? "Permissão da câmera negada. Habilite o acesso à câmera nas configurações do navegador."
        : error.message || "Não foi possível acessar a câmera."
    );
  }, []);

  const tentarNovamente = () => {
    setStatus("running");
    setErrorMsg("");
    setRetryKey((k) => k + 1);
  };

  return (
    <div className="relative">
      {status !== "error" && status !== "no-camera" && (
        <div className="mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-black">
          <Scanner
            key={retryKey}
            onScan={handleScan}
            onError={handleError}
            paused={paused}
            formats={["qr_code"]}
            constraints={{ facingMode: "environment" }}
            components={{ finder: false, torch: true, onOff: false, zoom: false }}
            scanDelay={300}
            classNames={{
              container: "!size-full",
              video: "!size-full !object-cover",
            }}
            styles={{
              container: { width: "100%", height: "100%" },
            }}
          />
        </div>
      )}

      {status === "running" && !paused && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative h-[62%] w-[62%] max-w-sm overflow-hidden rounded-xl">
            <div className="absolute inset-0 rounded-xl border-2 border-primary/70 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
            <div className="absolute left-0 right-0 h-0.5 bg-primary/90 shadow-[0_0_12px_2px] shadow-primary animate-scan-line" />
          </div>
        </div>
      )}

      {status === "no-camera" && (
        <div className="mx-auto flex aspect-square w-full max-w-sm flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-secondary/30 px-6 text-center text-muted-foreground">
          <VideoOff className="size-8" />
          <p className="text-sm">Nenhuma câmera encontrada neste dispositivo.</p>
        </div>
      )}

      {status === "error" && (
        <div className="mx-auto flex aspect-square w-full max-w-sm flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-destructive/50 bg-destructive/10 px-6 text-center">
          <CameraOff className="size-8 text-destructive" />
          <p className="text-sm text-destructive">{errorMsg}</p>
          <Button size="sm" variant="outline" onClick={tentarNovamente} className="gap-1.5">
            <RefreshCw className="size-3.5" />
            Tentar novamente
          </Button>
        </div>
      )}
    </div>
  );
}