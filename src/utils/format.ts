
export function getCurrencySymbol(currency: string): string {
  const symbols: Record<string, string> = {
    CHF: "CHF",
    EUR: "€",
    USD: "$",
    GBP: "£",
    JPY: "¥",
    PHP: "₱",
  };
  return symbols[currency] || currency;
}

export function formatCurrency(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}
