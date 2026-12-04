import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo-gie-vip.jpg.asset.json";

export function SiteHeader({ right }: { right?: React.ReactNode }) {
  return (
    <header className="bg-navy text-navy-foreground">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <img src={logo.url} alt="Logo GIE VIP Transport Sénégal" width={56} height={56} className="size-12 shrink-0 rounded-full bg-card sm:size-14" />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-sm font-extrabold tracking-wide sm:text-base">GIE VIP BOK GUIS GUIS</p>
            <p className="truncate text-xs text-navy-foreground/75 sm:text-sm">Transport Sénégal</p>
          </div>
        </Link>
        {right}
      </div>
      <div className="flag-stripe h-1.5" />
    </header>
  );
}
