import Link from "next/link";
import { QrCode, Search, Settings, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Card } from "@/components/ui/card";
import Image from "next/image";

const acessos = [
  {
    href: "/checkin",
    icon: QrCode,
    titulo: "Escanear QR Code",
    descricao:
      "Aponte a câmera para o QR Code do participante e credencie na hora.",
  },
  {
    href: "/buscar",
    icon: Search,
    titulo: "Buscar inscrição",
    descricao:
      "Encontre um participante por e-mail ou CPF quando o QR não estiver disponível.",
  },
  {
    href: "/admin",
    icon: Settings,
    titulo: "Painel administrativo",
    descricao:
      "Sincronize pedidos do WooCommerce e dispare os e-mails com QR Code.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <SiteHeader />

      <div className="relative w-full h-[160px] sm:h-[240px] lg:h-[300px] overflow-hidden">
        <Image
          src="/banner-GS.jpg"
          alt="GS Conf On Fire"
          fill
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/50" />

        <div className="absolute bottom-0 left-0 w-full h-20 bg-gradient-to-t from-background to-transparent" />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 sm:px-6 lg:px-8 pb-10">
        
        <div className="-mt-12 sm:-mt-16 lg:-mt-20">

          <div className="mb-10 flex flex-col items-center text-center">
            <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-tight">
              Credenciamento{" "}
              <span className="text-primary">On Fire</span>
            </h1>

            <p className="mt-3 max-w-md text-sm sm:text-base text-muted-foreground">
              Galera Santa — escolha como deseja realizar o check-in dos participantes.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {acessos.map(({ href, icon: Icon, titulo, descricao }) => (
              <Link key={href} href={href} className="group">
                <Card className="flex h-full flex-col sm:flex-row items-start sm:items-center gap-4 border-border/70 p-4 transition-all duration-200 hover:border-primary/50 hover:bg-secondary/40 hover:shadow-lg">
                  
                  <div className="flex h-12 w-12 min-w-[48px] items-center justify-center rounded-lg bg-secondary text-primary">
                    <Icon className="size-5" strokeWidth={2} />
                  </div>

                  <div className="flex flex-1 items-start sm:items-center justify-between gap-3 w-full">
                    <div>
                      <h2 className="font-display text-base sm:text-lg font-semibold">
                        {titulo}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {descricao}
                      </p>
                    </div>

                    <ArrowRight className="hidden sm:block size-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-border/60 px-4 sm:px-6 py-5 text-center text-xs sm:text-sm text-muted-foreground">
        7 e 8 de agosto · Ministério Verbo Vivo — Rua Dona Antônia, 593
      </footer>
    </div>
  );
}