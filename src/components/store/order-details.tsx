import { formatPrice } from "@/lib/format";
import { cityName, formatDate, PAYMENT_LABEL, STATUS_LABEL, type OrderStatus } from "@/lib/orders";

export type OrderRow = {
  id: string; number: number; status: string; payment_method: string; payment_status: string; created_at: string;
  email: string; full_name: string; phone: string; city: string; district: string; street: string; building: string; apartment: string; notes: string;
  subtotal: number; discount_code: string | null; discount_amount: number; shipping: number; total: number;
  order_items: { id: string; name: string; unit_price: number; qty: number; color: string; size: string }[];
};

export const ORDER_SELECT =
  "id, number, status, payment_method, payment_status, created_at, email, full_name, phone, city, district, street, building, apartment, notes, subtotal, discount_code, discount_amount, shipping, total, order_items(id, name, unit_price, qty, color, size)";

export function OrderDetails({ order }: { order: OrderRow }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <div>
        <p className="text-muted">
          Placed {formatDate(order.created_at)} · <span className="text-ink">{STATUS_LABEL[order.status as OrderStatus] ?? order.status}</span>
        </p>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {order.order_items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-4">
              <div>
                <p className="font-medium">{i.name}</p>
                <p className="text-sm text-muted">{[i.color, i.size].filter(Boolean).join(" · ") || "One option"} · {i.qty} × {formatPrice(i.unit_price)}</p>
              </div>
              <p className="tabular-nums">{formatPrice(i.unit_price * i.qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-6 ml-auto max-w-sm space-y-2">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(order.subtotal)}</dd></div>
          {order.discount_amount > 0 && (
            <div className="flex justify-between text-success"><dt>Discount {order.discount_code}</dt><dd className="tabular-nums">−{formatPrice(order.discount_amount)}</dd></div>
          )}
          <div className="flex justify-between"><dt>Delivery</dt><dd className="tabular-nums">{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-lg font-medium"><dt>Total</dt><dd className="tabular-nums">{formatPrice(order.total)}</dd></div>
        </dl>
      </div>
      <aside className="space-y-6 rounded-lg bg-paper p-6">
        <div>
          <h3 className="font-sans text-sm font-medium uppercase tracking-[0.14em]">Delivery to</h3>
          <address className="mt-2 not-italic leading-relaxed text-muted">
            {order.full_name}<br />
            {order.street} {order.building}{order.apartment ? `, ${order.apartment}` : ""}<br />
            {[order.district, cityName(order.city)].filter(Boolean).join(", ")}<br />
            {order.phone}
          </address>
          {order.notes && <p className="mt-2 text-sm text-muted">Note: {order.notes}</p>}
        </div>
        <div>
          <h3 className="font-sans text-sm font-medium uppercase tracking-[0.14em]">Payment</h3>
          <p className="mt-2 text-muted">{PAYMENT_LABEL[order.payment_method] ?? order.payment_method} · {order.payment_status === "paid" ? "Paid" : "Not paid yet"}</p>
        </div>
      </aside>
    </div>
  );
}
