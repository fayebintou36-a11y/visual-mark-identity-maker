import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { getDakarClock } from "@/lib/dakar-clock";

export function RegistrationClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const clock = now ? getDakarClock(now) : null;
  const digits = (clock?.time ?? "--:--:--").split(":");

  return (
    <div className="mt-7 max-w-sm border-y border-navy-foreground/15 py-4" data-testid="registration-clock">
      <div className="mb-3 flex items-center justify-between gap-3 text-xs text-navy-foreground/75">
        <span className="flex items-center gap-2"><Clock3 className="size-4 text-sn-yellow" /> Heure de Dakar</span>
        <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-sn-green" /> GMT</span>
      </div>
      <time dateTime={now?.toISOString()} aria-label={clock ? `Heure de Dakar : ${clock.time}` : "Heure de Dakar"} className="flex items-center gap-2 font-display text-3xl font-bold tabular-nums sm:text-4xl">
        {digits.map((digit, index) => (
          <span key={index} className="contents">
            {index > 0 && <span aria-hidden="true" className="text-sn-yellow">:</span>}
            <span className="flex h-14 w-16 items-center justify-center rounded-md border border-navy-foreground/15 bg-navy-foreground/5 shadow-card sm:h-16 sm:w-20">{digit}</span>
          </span>
        ))}
      </time>
      <p className="mt-3 min-h-5 text-xs capitalize text-navy-foreground/70">{clock?.day ?? "\u00a0"}</p>
      <div className="mt-3 flex items-center gap-2 text-xs font-medium text-sn-yellow">
        <span className="size-1.5 rounded-full bg-sn-yellow" /> Clôturé le 6 décembre à 23 h 59
      </div>
    </div>
  );
}