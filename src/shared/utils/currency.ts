/** Thousands dots, as written in Colombia: 45000 -> "45.000". */
export function withThousands(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Colombian pesos without decimals: 45000 -> "$ 45.000". */
export function formatCOP(value: number): string {
  return `$ ${withThousands(value)}`;
}
