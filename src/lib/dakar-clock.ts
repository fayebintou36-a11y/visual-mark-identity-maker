export const REGISTRATION_TIME_ZONE = "Africa/Dakar";

export function getDakarClock(date: Date) {
  const time = new Intl.DateTimeFormat("fr-FR", {
    timeZone: REGISTRATION_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(date);
  const day = new Intl.DateTimeFormat("fr-FR", {
    timeZone: REGISTRATION_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  return { time, day };
}