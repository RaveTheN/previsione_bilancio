-- Cronologia della previsione: fotografia delle righe e ritorno a com'erano. Dati finti.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com');
insert into public.accounts (id, user_id, name) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'Banca');
insert into public.buckets (id, user_id, name) values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'Fundamentals');
insert into public.budget_lines (id, user_id, month, name, bucket_id, amount_cents, sort_order) values
  ('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', '2026-11-01', 'Luce', '20000000-0000-0000-0000-000000000001', -3000, 1),
  ('30000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000a', '2026-11-01', 'Barbiere', '20000000-0000-0000-0000-000000000001', -1500, 2),
  ('30000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-00000000000a', '2026-12-01', 'Luce', '20000000-0000-0000-0000-000000000001', -3000, 1);
insert into public.transactions (id, user_id, account_id, line_id, amount_cents, booking_date) values
  ('60000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-000000000001',
   '30000000-0000-0000-0000-000000000001', -12000, '2026-11-05'),
  ('60000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-000000000001',
   '30000000-0000-0000-0000-000000000001', -500, '2026-11-06');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
select is(
  public.budget_snapshot('2026-11-01', '2026-12-01'),
  '{"lines": [], "links": []}'::jsonb,
  'B non vede le righe di A'
);

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
create temp table prima as select public.budget_snapshot('2026-11-01', '2026-11-01') as s;
select is(
  (select jsonb_array_length(s -> 'lines') || ' righe, ' || jsonb_array_length(s -> 'links') || ' movimenti' from prima),
  '2 righe, 2 movimenti',
  'la fotografia prende le righe dei mesi chiesti e i loro movimenti'
);

-- Tre modifiche: una riga eliminata (con i suoi movimenti), una cambiata, una nuova.
delete from public.budget_lines where id = '30000000-0000-0000-0000-000000000001';
update public.budget_lines set amount_cents = -9999, name = 'Parrucchiere' where id = '30000000-0000-0000-0000-000000000002';
insert into public.budget_lines (id, month, name, bucket_id, amount_cents) values
  ('30000000-0000-0000-0000-000000000009', '2026-11-01', 'Nuova', '20000000-0000-0000-0000-000000000001', -100);
-- Nel frattempo un movimento è stato riassegnato a mano.
update public.transactions set line_id = '30000000-0000-0000-0000-000000000002' where id = '60000000-0000-0000-0000-000000000002';

select public.budget_restore(
  array['30000000-0000-0000-0000-000000000009']::uuid[],
  (select s -> 'lines' from prima),
  (select s -> 'links' from prima));

select results_eq(
  $$ select id, name, amount_cents from public.budget_lines where month = '2026-11-01' order by id $$,
  $$ values ('30000000-0000-0000-0000-000000000001'::uuid, 'Luce', -3000::bigint),
            ('30000000-0000-0000-0000-000000000002'::uuid, 'Barbiere', -1500::bigint) $$,
  'tornano la riga eliminata e i valori di quella cambiata; la riga nuova sparisce'
);
select is(
  (select line_id from public.transactions where id = '60000000-0000-0000-0000-000000000001'),
  '30000000-0000-0000-0000-000000000001'::uuid,
  'il movimento rimasto senza riga torna sulla riga ricreata'
);
select is(
  (select line_id from public.transactions where id = '60000000-0000-0000-0000-000000000002'),
  '30000000-0000-0000-0000-000000000002'::uuid,
  'il movimento riassegnato nel frattempo resta dov''è'
);
select is(
  (select amount_cents from public.budget_lines where id = '30000000-0000-0000-0000-000000000003'),
  -3000::bigint,
  'i mesi fuori dalla fotografia non si toccano'
);

-- B non può né rimettere righe a nome di A né eliminarle.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
select throws_ok(
  $$ select public.budget_restore('{}'::uuid[], (select s -> 'lines' from prima), '[]'::jsonb) $$,
  '42501',
  null,
  'B non può scrivere righe di A'
);
select public.budget_restore(array['30000000-0000-0000-0000-000000000003']::uuid[], '[]'::jsonb, '[]'::jsonb);
reset role;
select is(
  (select count(*) from public.budget_lines where id = '30000000-0000-0000-0000-000000000003'),
  1::bigint,
  'B non può eliminare righe di A'
);

select * from finish();
rollback;
