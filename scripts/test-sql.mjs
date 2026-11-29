// Runs the Kera migration and seed on PGlite (Postgres in Node) with stubbed Supabase schemas,
// then checks order placement, discounts, stock and Row Level Security. Run: npm run test:sql
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
process.on("uncaughtException", (e) => { console.error("ERR:", e.message, "| code:", e.code); process.exit(1); });
const shop = fileURLToPath(new URL("..", import.meta.url));
const db = new PGlite();

await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create schema storage;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema public, auth, storage to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
`);
await db.exec(readFileSync(shop + "/supabase/migrations/0001_init.sql", "utf8"));
await db.exec(readFileSync(shop + "/supabase/seed.sql", "utf8"));

const one = async (sql, p) => (await db.query(sql, p)).rows[0];
assert.equal((await one("select count(*)::int n from public.products")).n, 28);

const cust = "11111111-1111-1111-1111-111111111111";
const admin = "22222222-2222-2222-2222-222222222222";
await db.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, 'c@x.example', '{"full_name":"Nino Kapanadze"}'), ($2, 'a@x.example', '{}')`, [cust, admin]);
await db.query("update public.profiles set role = 'admin' where id = $1", [admin]);

const chair = await one("select id, price, stock from public.products where slug = 'vake-dining-chair'");
const sofa = await one("select id, price, stock from public.products where slug = 'mzia-three-seat-sofa'");
await db.exec("insert into public.discounts (code, kind, value) values ('WELCOME10', 'percent', 10)");

const customer = { email: "c@x.example", full_name: "Nino K", phone: "+995555123456", city: "batumi", street: "Rustaveli Ave", building: "5" };
const place = (items, code = null, method = "cash_on_delivery") =>
  db.query("select * from public.place_order($1, $2, $3, $4, $5, 1000, 1500, 30000)", [cust, customer, JSON.stringify(items), method, code]);

// 1. Small order to a region: the regional fee applies.
let r = (await place([{ product_id: chair.id, qty: 1 }])).rows[0];
let o = await one("select * from public.orders where id = $1", [r.order_id]);
assert.equal(o.subtotal, chair.price);
assert.equal(o.shipping, chair.price >= 30000 ? 0 : 1500);
assert.ok(Number(o.number) >= 1001);

// 2. Big order with a discount: free delivery, 10% off, stock and popularity change.
r = (await place([{ product_id: sofa.id, qty: 2, color: "Sand" }], "welcome10")).rows[0];
o = await one("select * from public.orders where id = $1", [r.order_id]);
assert.equal(o.subtotal, sofa.price * 2);
assert.equal(o.discount_amount, Math.floor((sofa.price * 2) / 10));
assert.equal(o.shipping, 0);
assert.equal(o.total, o.subtotal - o.discount_amount);
assert.equal((await one("select stock from public.products where id = $1", [sofa.id])).stock, sofa.stock - 2);
assert.equal((await one("select used_count from public.discounts where code = 'WELCOME10'")).used_count, 1);

// 3. Rejections leave stock untouched.
await assert.rejects(place([{ product_id: sofa.id, qty: 20 }]), /OUT_OF_STOCK/);
await assert.rejects(place([{ product_id: chair.id, qty: 1 }], null, "card"), /PAYMENT_UNAVAILABLE/);
await assert.rejects(place([{ product_id: chair.id, qty: 1 }], "NOPE"), /BAD_DISCOUNT/);
await assert.rejects(place([]), /EMPTY_CART/);
assert.equal((await one("select stock from public.products where id = $1", [sofa.id])).stock, sofa.stock - 2);

// 4. RLS as the customer.
const asUser = async (uid, fn) => {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
  try { return await fn(); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
};
await asUser(cust, async () => {
  assert.equal((await one("select count(*)::int n from public.orders")).n, 2);
  assert.equal((await one("select count(*)::int n from public.order_items")).n, 2);
  await assert.rejects(db.query("update public.profiles set role = 'admin' where id = $1", [cust]), /permission denied/);
  await db.query("update public.profiles set full_name = 'Nino Kapanadze' where id = $1", [cust]);
  await assert.rejects(
    db.query("insert into public.orders (email, full_name, phone, city, street, payment_method, subtotal, shipping, total) values ('x','x','x','x','x','cash_on_delivery',0,0,0)"),
    /row-level security/,
  );
  await assert.rejects(db.query("select public.place_order($1, '{}'::jsonb, '[]'::jsonb, 'cash_on_delivery', null, 0, 0, 0)", [cust]), /permission denied/);
  await db.query("insert into public.reviews (product_id, user_id, rating, title, body) values ($1, $2, 5, 'Great', 'Really solid chair.')", [chair.id, cust]);
  await assert.rejects(
    db.query("insert into public.reviews (product_id, user_id, rating, title, body) values ($1, $2, 5, 'Fake', 'Pretending to be the admin.')", [chair.id, admin]),
    /row-level security/,
  );
  const upd = await db.query("update public.products set price = 1 where id = $1", [chair.id]);
  assert.equal(upd.affectedRows, 0);
  await assert.rejects(db.query("select public.set_order_status($1, 'cancelled')", [r.order_id]), /FORBIDDEN/);
  assert.equal((await one("select count(*)::int n from public.discounts")).n, 0);
});
assert.equal((await one("select author_name from public.reviews")).author_name, "Nino K.");
assert.equal((await one("select price from public.products where id = $1", [chair.id])).price, chair.price);

// 5. Anonymous visitor.
await db.exec("set role anon");
assert.equal((await one("select count(*)::int n from public.products")).n, 28);
assert.equal((await one("select count(*)::int n from public.orders")).n, 0);
await db.query("insert into public.newsletter_subscribers (email) values ('a@b.example')");
assert.equal((await one("select count(*)::int n from public.newsletter_subscribers")).n, 0);
await db.exec("reset role");

// 6. Admin cancels the sofa order: the stock comes back once.
await asUser(admin, async () => {
  await db.query("select public.set_order_status($1, 'cancelled')", [r.order_id]);
  await assert.rejects(db.query("select public.set_order_status($1, 'pending')", [r.order_id]), /ALREADY_CANCELLED/);
  assert.equal((await one("select count(*)::int n from public.orders")).n, 2);
});
assert.equal((await one("select stock from public.products where id = $1", [sofa.id])).stock, sofa.stock);

console.log("SQL checks passed: schema, seed, place_order, discounts, stock, RLS, cancel restock");
