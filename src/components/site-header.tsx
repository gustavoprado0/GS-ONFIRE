import Link from "next/link";
import Image from "next/image";

export function SiteHeader() {
  return (
    <header className="border-b border-border/60">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <Image 
            src="/logo-GS-ONFIRE.png"
            alt="Logo MVV"
            width={56}
            height={56}
            className="rounded-full"
          />

        </Link>
        <span className="text-xs text-muted-foreground">MVV</span>
      </div>
    </header>
  );
}