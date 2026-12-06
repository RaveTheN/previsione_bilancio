-- Cronologia (Annulla / Ripeti) della previsione: la fotografia delle righe di alcuni mesi e il
-- ritorno a com'erano. L'app confronta due fotografie e rimanda indietro solo le differenze.

-- Righe dei mesi da p_from a p_until e movimenti attaccati a quelle righe. Una sola risposta
-- jsonb: non passa dal limite di righe delle letture.
create function public.budget_snapshot(p_from date, p_until date)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'lines', coalesce((
      select jsonb_agg(to_jsonb(b) order by b.id)
      from public.budget_lines b
      where b.month between p_from and p_until), '[]'::jsonb),
    'links', coalesce((
      select jsonb_agg(jsonb_build_object('id', t.id, 'line_id', t.line_id) order by t.id)
      from public.transactions t
      join public.budget_lines b on b.id = t.line_id
      where b.month between p_from and p_until), '[]'::jsonb));
$$;
revoke execute on function public.budget_snapshot(date, date) from public, anon;
grant execute on function public.budget_snapshot(date, date) to authenticated;

-- Via le righe nate dopo, come prima quelle cambiate o eliminate, e sulle righe ricreate tornano
-- i loro movimenti: solo quelli rimasti senza riga, uno riassegnato nel frattempo resta dov'è.
create function public.budget_restore(p_delete uuid[], p_lines jsonb, p_links jsonb)
returns void
language sql
security invoker
set search_path = ''
as $$
  delete from public.budget_lines where id = any (p_delete);
  insert into public.budget_lines
  select * from jsonb_populate_recordset(null::public.budget_lines, p_lines)
  on conflict (id) do update set
    name = excluded.name,
    bucket_id = excluded.bucket_id,
    amount_cents = excluded.amount_cents,
    sort_order = excluded.sort_order,
    over_is_good = excluded.over_is_good;
  update public.transactions t set line_id = l.line_id
  from jsonb_to_recordset(p_links) as l (id uuid, line_id uuid)
  where t.id = l.id and t.line_id is null;
$$;
revoke execute on function public.budget_restore(uuid[], jsonb, jsonb) from public, anon;
grant execute on function public.budget_restore(uuid[], jsonb, jsonb) to authenticated;
