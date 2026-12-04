import { useState } from "react";
import { cn } from "@/lib/utils";

// Served from public/ so it works on any host (Lovable, Vercel…). Name is lowercase on purpose:
// production servers are case-sensitive.
export const LOGO_SRC = "/logo-gie-vip.jpg";

export function BrandLogo({ size, alt, className }: { size: number; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span role="img" aria-label={alt || "GIE VIP"} className={cn("flex items-center justify-center rounded-full bg-primary font-display font-black text-primary-foreground", className)}>
        <span style={{ fontSize: size / 4 }}>GIE VIP</span>
      </span>
    );
  }
  return <img src={LOGO_SRC} alt={alt} width={size} height={size} onError={() => setFailed(true)} className={className} />;
}
