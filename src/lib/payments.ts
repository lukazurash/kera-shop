// Payment methods. Cash on delivery needs no provider. Online card payment stays switched off
// until a real provider is integrated; it is listed so customers see it is planned, never faked.
//
// To add card payments later (for example a Georgian bank's e-commerce gateway, or Stripe if the
// business can open an account): implement `createCardPayment` with the provider's server SDK,
// redirect the customer to the hosted payment page, confirm the payment in a webhook route that
// verifies the provider's signature, and only then set orders.payment_status = 'paid'.
// The database function place_order also rejects 'card' until that work is done.

export type PaymentMethodId = "cash_on_delivery" | "card";

export type PaymentMethod = {
  id: PaymentMethodId;
  label: string;
  description: string;
  available: boolean;
};

export function cardPaymentsConfigured(): boolean {
  return false;
}

export function paymentMethods(): PaymentMethod[] {
  return [
    { id: "cash_on_delivery", label: "Cash on delivery", description: "Pay the courier in cash when your order arrives.", available: true },
    {
      id: "card",
      label: "Card payment online",
      description: cardPaymentsConfigured() ? "Pay securely by card." : "Not available yet: online card payment has not been connected to this store.",
      available: cardPaymentsConfigured(),
    },
  ];
}
