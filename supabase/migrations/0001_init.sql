-- Kera store schema. Run once in the Supabase SQL editor (or `supabase db push`), then run seed.sql.
-- Money is stored in tetri (integer): 1 GEL = 100 tetri.

-- ---------------------------------------------------------------------------
-- Profiles and roles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- Creates a profile for every new sign-up.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------------------
-- Catalog
-- ---------------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  description text not null default '',
  image_url text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (length(name) between 1 and 120),
  category_id uuid not null references public.categories (id) on delete restrict,
  price int not null check (price >= 0),
  compare_at int check (compare_at is null or compare_at >= 0),
  summary text not null default '',
  description text not null default '',
  colors jsonb not null default '[]'::jsonb,   -- [{ "name": "Natural oak", "hex": "#c49a6c" }]
  sizes text[] not null default '{}',
  specs jsonb not null default '{}'::jsonb,    -- { "Material": "Solid oak" }
  stock int not null default 0 check (stock >= 0),
  popularity int not null default 0,
  active boolean not null default true,
  search tsvector generated always as (to_tsvector('simple', name || ' ' || summary)) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id);
create index products_created_idx on public.products (created_at desc);
create index products_popularity_idx on public.products (popularity desc);
create index products_search_idx on public.products using gin (search);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt text not null default '',
  position int not null default 0
);
create index product_images_product_idx on public.product_images (product_id, position);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  author_name text not null default 'Customer',
  rating int not null check (rating between 1 and 5),
  title text not null check (length(title) between 2 and 80),
  body text not null check (length(body) between 10 and 2000),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);
create index reviews_product_idx on public.reviews (product_id, created_at desc);

-- The author's display name comes from their profile ("Nino K."), never from the request.
create function public.set_review_author() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n text;
begin
  select trim(full_name) into n from public.profiles where id = new.user_id;
  new.author_name := case
    when n is null or n = '' then 'Customer'
    when position(' ' in n) > 0 then split_part(n, ' ', 1) || ' ' || left(split_part(n, ' ', 2), 1) || '.'
    else n end;
  return new;
end $$;
create trigger reviews_author before insert on public.reviews
  for each row execute function public.set_review_author();

-- ---------------------------------------------------------------------------
-- Customer data
-- ---------------------------------------------------------------------------
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  city text not null,
  district text not null default '',
  street text not null,
  building text not null default '',
  apartment text not null default '',
  notes text not null default '',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index addresses_user_idx on public.addresses (user_id);

create table public.cart_items (
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  color text not null default '',
  size text not null default '',
  qty int not null check (qty between 1 and 20),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id, color, size)
);

create table public.wishlist_items (
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ---------------------------------------------------------------------------
-- Orders and discounts
-- ---------------------------------------------------------------------------
create table public.discounts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code) and code ~ '^[A-Z0-9-]{3,30}$'),
  kind text not null check (kind in ('percent', 'fixed')),
  value int not null check (value > 0),          -- percent: 1-90; fixed: tetri
  min_subtotal int not null default 0,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  max_uses int,
  used_count int not null default 0,
  created_at timestamptz not null default now(),
  check (kind <> 'percent' or value <= 90)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001) unique,
  user_id uuid references public.profiles (id) on delete set null,
  email text not null,
  full_name text not null,
  phone text not null,
  city text not null,
  district text not null default '',
  street text not null,
  building text not null default '',
  apartment text not null default '',
  notes text not null default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  payment_method text not null check (payment_method in ('cash_on_delivery', 'card')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  subtotal int not null,
  discount_code text,
  discount_amount int not null default 0,
  shipping int not null,
  total int not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  name text not null,
  unit_price int not null,
  qty int not null check (qty between 1 and 20),
  color text not null default '',
  size text not null default ''
);
create index order_items_order_idx on public.order_items (order_id);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 100),
  email text not null check (length(email) <= 254),
  phone text not null default '',
  subject text not null default '',
  message text not null check (length(message) between 10 and 5000),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Order placement. Called only by the server (service role) after it has validated the form
-- and the session. Prices and stock are read here, never taken from the browser.
-- p_items: [{ "product_id": uuid, "qty": int, "color": text, "size": text }]
-- ---------------------------------------------------------------------------
create function public.place_order(
  p_user_id uuid,
  p_customer jsonb,
  p_items jsonb,
  p_payment_method text,
  p_discount_code text,
  p_fee_tbilisi int,
  p_fee_regions int,
  p_free_from int
) returns table (order_id uuid, order_number bigint, order_total int)
language plpgsql security definer set search_path = '' as $$
declare
  v_item jsonb;
  v_product public.products%rowtype;
  v_subtotal int := 0;
  v_discount public.discounts%rowtype;
  v_discount_amount int := 0;
  v_shipping int;
  v_order public.orders%rowtype;
  v_qty int;
begin
  if p_payment_method not in ('cash_on_delivery') then
    raise exception 'PAYMENT_UNAVAILABLE';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'EMPTY_CART';
  end if;

  -- Lock and price every product first.
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'qty')::int;
    if v_qty is null or v_qty < 1 or v_qty > 20 then raise exception 'BAD_QTY'; end if;
    select * into v_product from public.products
      where id = (v_item ->> 'product_id')::uuid and active for update;
    if not found then raise exception 'PRODUCT_GONE:%', v_item ->> 'product_id'; end if;
    if v_product.stock < v_qty then raise exception 'OUT_OF_STOCK:%', v_product.name; end if;
    v_subtotal := v_subtotal + v_product.price * v_qty;
  end loop;

  if p_discount_code is not null and p_discount_code <> '' then
    select * into v_discount from public.discounts
      where code = upper(p_discount_code) and active
        and (starts_at is null or starts_at <= now())
        and (ends_at is null or ends_at > now())
        and (max_uses is null or used_count < max_uses)
      for update;
    if not found or v_subtotal < v_discount.min_subtotal then raise exception 'BAD_DISCOUNT'; end if;
    v_discount_amount := case v_discount.kind
      when 'percent' then (v_subtotal * v_discount.value) / 100
      else least(v_discount.value, v_subtotal) end;
    update public.discounts set used_count = used_count + 1 where id = v_discount.id;
  end if;

  v_shipping := case
    when v_subtotal >= p_free_from then 0
    when lower(p_customer ->> 'city') = 'tbilisi' then p_fee_tbilisi
    else p_fee_regions end;

  insert into public.orders (user_id, email, full_name, phone, city, district, street, building, apartment, notes,
                             payment_method, subtotal, discount_code, discount_amount, shipping, total)
  values (p_user_id, p_customer ->> 'email', p_customer ->> 'full_name', p_customer ->> 'phone', p_customer ->> 'city',
          coalesce(p_customer ->> 'district', ''), p_customer ->> 'street', coalesce(p_customer ->> 'building', ''),
          coalesce(p_customer ->> 'apartment', ''), coalesce(p_customer ->> 'notes', ''),
          p_payment_method, v_subtotal, nullif(upper(p_discount_code), ''), v_discount_amount, v_shipping,
          v_subtotal - v_discount_amount + v_shipping)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'qty')::int;
    update public.products
      set stock = stock - v_qty, popularity = popularity + v_qty, updated_at = now()
      where id = (v_item ->> 'product_id')::uuid
      returning * into v_product;
    insert into public.order_items (order_id, product_id, name, unit_price, qty, color, size)
    values (v_order.id, v_product.id, v_product.name, v_product.price, v_qty,
            coalesce(v_item ->> 'color', ''), coalesce(v_item ->> 'size', ''));
  end loop;

  if p_user_id is not null then
    delete from public.cart_items where user_id = p_user_id;
  end if;

  return query select v_order.id, v_order.number, v_order.total;
end $$;

revoke all on function public.place_order from public, anon, authenticated;
grant execute on function public.place_order to service_role;

-- Admin status change. Cancelling puts the items back in stock (once).
create function public.set_order_status(p_order_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_old text;
begin
  if not public.is_admin() then raise exception 'FORBIDDEN'; end if;
  select status into v_old from public.orders where id = p_order_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if v_old = p_status then return; end if;
  if v_old = 'cancelled' then raise exception 'ALREADY_CANCELLED'; end if;
  if p_status = 'cancelled' then
    update public.products p set stock = p.stock + oi.qty
      from public.order_items oi where oi.order_id = p_order_id and oi.product_id = p.id;
  end if;
  update public.orders set status = p_status, updated_at = now() where id = p_order_id;
end $$;

revoke all on function public.set_order_status from public, anon;
grant execute on function public.set_order_status to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.reviews enable row level security;
alter table public.addresses enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.discounts enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

-- Profiles: you see and edit your own; admins see all. Nobody can change their own role.
create policy "profiles: own or admin read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles: own update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: admin update" on public.profiles for update using (public.is_admin());
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- Catalog: public read of active items; admin writes.
create policy "categories: public read" on public.categories for select using (true);
create policy "categories: admin write" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "products: public read" on public.products for select using (active or public.is_admin());
create policy "products: admin write" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "product_images: public read" on public.product_images for select using (true);
create policy "product_images: admin write" on public.product_images for all using (public.is_admin()) with check (public.is_admin());

-- Reviews: public read; signed-in users write their own.
create policy "reviews: public read" on public.reviews for select using (true);
create policy "reviews: own insert" on public.reviews for insert with check (user_id = auth.uid());
create policy "reviews: own or admin delete" on public.reviews for delete using (user_id = auth.uid() or public.is_admin());

-- Customer-owned rows.
create policy "addresses: own" on public.addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "cart_items: own" on public.cart_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "wishlist_items: own" on public.wishlist_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Orders: read your own; admins read all. Inserts only through place_order; status only through set_order_status.
create policy "orders: own or admin read" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "orders: admin update" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "order_items: own or admin read" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);

-- Discounts: admin only (checked inside place_order for customers).
create policy "discounts: admin" on public.discounts for all using (public.is_admin()) with check (public.is_admin());

-- Newsletter and contact: anyone may add a row; only admins read.
create policy "newsletter: anyone insert" on public.newsletter_subscribers for insert with check (true);
create policy "newsletter: admin read" on public.newsletter_subscribers for select using (public.is_admin());
create policy "contact: anyone insert" on public.contact_messages for insert with check (handled = false);
create policy "contact: admin read" on public.contact_messages for select using (public.is_admin());
create policy "contact: admin update" on public.contact_messages for update using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage: product photographs. Public to read, admins upload.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "product-images: public read" on storage.objects for select using (bucket_id = 'product-images');
create policy "product-images: admin insert" on storage.objects for insert with check (bucket_id = 'product-images' and public.is_admin());
create policy "product-images: admin update" on storage.objects for update using (bucket_id = 'product-images' and public.is_admin());
create policy "product-images: admin delete" on storage.objects for delete using (bucket_id = 'product-images' and public.is_admin());
