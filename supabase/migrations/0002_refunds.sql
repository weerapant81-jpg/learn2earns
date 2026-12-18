-- Learn2earns: track Stripe payment and refunds.
-- Run after 0001_init.sql: Dashboard > SQL Editor > paste this file > Run.

alter table public.orders add column if not exists stripe_payment_intent text;
create index if not exists orders_payment_intent on public.orders (stripe_payment_intent);

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'paid', 'failed', 'refunded'));
