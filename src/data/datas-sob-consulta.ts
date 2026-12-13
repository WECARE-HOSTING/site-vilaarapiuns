/**
 * Datas em que a reserva do site não fecha sozinha.
 * Fonte: calendário interno da Villa. Atualizar por PR.
 *
 * Cada faixa é check-in → check-out. A noite do dia de check-out não entra.
 * Se qualquer noite da estadia cair numa faixa, o pedido vai para o WhatsApp.
 */
export const DATAS_SOB_CONSULTA = [
  { checkIn: '2026-12-18', checkOut: '2026-12-25' },
  { checkIn: '2027-01-12', checkOut: '2027-01-18' },
  { checkIn: '2027-01-23', checkOut: '2027-01-28' },
  { checkIn: '2027-02-06', checkOut: '2027-02-10' },
  { checkIn: '2027-02-17', checkOut: '2027-02-20' },
  { checkIn: '2027-03-15', checkOut: '2027-03-24' },
  { checkIn: '2027-08-15', checkOut: '2027-08-18' },
  { checkIn: '2027-08-22', checkOut: '2027-08-29' },
  { checkIn: '2028-01-15', checkOut: '2028-01-17' },
] as const;

export function noiteSobConsulta(iso: string): boolean {
  return DATAS_SOB_CONSULTA.some((faixa) => iso >= faixa.checkIn && iso < faixa.checkOut);
}
