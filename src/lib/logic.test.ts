import { describe, expect, test } from "vitest";
import { products } from "@/data/demo-catalog";
import { addLine, setQty, shippingFee, subtotal, type CartLine } from "./cart";
import { parseQuery, queryProducts } from "./catalog-query";
import { normalizeGeorgianPhone } from "./georgia";
import { checkoutSchema, safeNext } from "./validation";

const line = (over: Partial<CartLine> = {}): CartLine => ({
  productId: "p1", slug: "p1", name: "Chair", image: "/x.jpg", price: 10000, color: "Oak", size: null, qty: 1, maxQty: 5, ...over,
});

describe("cart", () => {
  test("adding the same product and options merges the line, capped at stock", () => {
    let lines = addLine([], line());
    lines = addLine(lines, line({ qty: 10 }));
    expect(lines).toHaveLength(1);
    expect(lines[0].qty).toBe(5);
  });
  test("different colours are separate lines", () => {
    expect(addLine([line()], line({ color: "Black" }))).toHaveLength(2);
  });
  test("setting quantity to zero removes the line", () => {
    expect(setQty([line()], "p1|Oak|", 0)).toEqual([]);
  });
  test("subtotal and delivery", () => {
    expect(subtotal([line({ qty: 2 })])).toBe(20000);
    expect(shippingFee(20000, "tbilisi")).toBe(1000);
    expect(shippingFee(20000, "batumi")).toBe(1500);
    expect(shippingFee(30000, "batumi")).toBe(0);
    expect(shippingFee(0, "batumi")).toBe(0);
  });
});

describe("catalog query", () => {
  test("filters by category, price and stock, and sorts", () => {
    const q = parseQuery({ category: "chairs", min: "250", max: "700", stock: "1", sort: "price-asc" });
    const out = queryProducts(products, q);
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((p) => p.category === "chairs" && p.price >= 25000 && p.price <= 70000 && p.stock > 0)).toBe(true);
    expect(out.map((p) => p.price)).toEqual([...out.map((p) => p.price)].sort((a, b) => a - b));
  });
  test("search matches every word", () => {
    expect(queryProducts(products, { q: "oak chair" }).map((p) => p.slug)).toContain("vake-dining-chair");
    expect(queryProducts(products, { q: "zzz" })).toEqual([]);
  });
  test("ignores bad input", () => {
    expect(parseQuery({ sort: "drop table", min: "-5", category: "<script>" })).toMatchObject({ sort: "popular", min: undefined, category: "script" });
  });
});

describe("Georgian phone numbers", () => {
  test.each([
    ["555123456", "+995 555 12 34 56"],
    ["+995 555 12-34-56", "+995 555 12 34 56"],
    ["00995 (599) 00 11 22", "+995 599 00 11 22"],
    ["032 2 12 34 56", "+995 32 212 34 56"],
  ])("%s", (input, out) => expect(normalizeGeorgianPhone(input)).toBe(out));
  test.each(["12345", "+1 555 123 4567", "655123456", "abc"])("rejects %s", (input) => expect(normalizeGeorgianPhone(input)).toBeNull());
});

describe("checkout validation", () => {
  const valid = {
    email: "NINO@Example.com", fullName: "Nino", phone: "555123456", city: "Batumi", district: "", street: "Rustaveli", building: "5",
    apartment: "", notes: "", paymentMethod: "cash_on_delivery", discountCode: "welcome10",
    items: [{ productId: "p1", qty: 1, color: null, size: null }],
  };
  test("normalises email, phone, city and code", () => {
    const r = checkoutSchema.parse(valid);
    expect(r).toMatchObject({ email: "nino@example.com", phone: "+995 555 12 34 56", city: "batumi", discountCode: "WELCOME10" });
  });
  test("rejects unknown cities and empty carts", () => {
    expect(checkoutSchema.safeParse({ ...valid, city: "Paris" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, items: [] }).success).toBe(false);
  });
});

test("safeNext blocks other sites", () => {
  expect(safeNext("/account/orders")).toBe("/account/orders");
  expect(safeNext("//evil.example")).toBe("/account");
  expect(safeNext("https://evil.example")).toBe("/account");
  expect(safeNext("/\\evil.example")).toBe("/account");
});
