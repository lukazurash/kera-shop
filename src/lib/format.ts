// Prices are stored as integers in tetri (1 GEL = 100 tetri) so sums never drift.
const whole = new Intl.NumberFormat("en", { style: "currency", currency: "GEL", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en", { style: "currency", currency: "GEL", currencyDisplay: "narrowSymbol", minimumFractionDigits: 2 });

export function formatPrice(tetri: number): string {
  return tetri % 100 === 0 ? whole.format(tetri / 100) : exact.format(tetri / 100);
}
