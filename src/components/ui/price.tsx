import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";

// Prices in tetri. `compareAt` is the old price when the item is on sale.
export function Price({ amount, compareAt, className }: { amount: number; compareAt?: number | null; className?: string }) {
  const onSale = compareAt != null && compareAt > amount;
  return (
    <span className={cn("inline-flex items-baseline gap-2 tabular-nums", className)}>
      <span className={onSale ? "text-accent-strong" : undefined}>{formatPrice(amount)}</span>
      {onSale && (
        <s className="text-sm text-muted">
          <span className="sr-only">Was </span>
          {formatPrice(compareAt)}
        </s>
      )}
    </span>
  );
}
