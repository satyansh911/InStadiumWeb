import type { SeatRef } from "./types";

/**
 * Seat links shared by the web viewer and the app.
 *
 * The web viewer shows a QR code for the selected seat. It uses the app's URL
 * scheme, so scanning it with the phone camera (or the in-app scanner) opens
 * the app's "add ticket" screen pre-filled with the seat. Format:
 *   instadiumapp://add-ticket?stadium=wankhede&stand=north&level=1&block=C&row=12&seat=7&match=...&date=2027-01-14
 */
export interface TicketLink extends SeatRef {
  stadiumId: string;
  matchTitle?: string;
  matchDate?: string;
}

export function buildTicketLink(t: TicketLink) {
  const q = new URLSearchParams({
    stadium: t.stadiumId,
    stand: t.stand,
    level: String(t.level),
    block: t.block,
    row: String(t.row),
    seat: String(t.seat),
  });
  if (t.matchTitle) q.set("match", t.matchTitle);
  if (t.matchDate) q.set("date", t.matchDate);
  return `instadiumapp://add-ticket?${q.toString()}`;
}
