import type { SeatRef } from "./types";

/**
 * Seat links shared by the web viewer and the app.
 *
 * The web viewer shows a QR code for the selected seat; scanning it in the
 * app's scanner adds the ticket to the wallet. Format:
 *   instadium://ticket?stadium=wankhede&stand=north&level=1&block=C&row=12&seat=7&match=...&date=2027-01-14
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
  return `instadium://ticket?${q.toString()}`;
}

/** Query string for the 3D viewer that opens with this seat selected */
export function seatQuery(ref: SeatRef) {
  return new URLSearchParams({
    stand: ref.stand,
    level: String(ref.level),
    block: ref.block,
    row: String(ref.row),
    seat: String(ref.seat),
  }).toString();
}
