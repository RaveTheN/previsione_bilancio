import { monthLabel, shiftMonth } from './ledger';
import { centsToInput, parseExpression } from './money';
import { BudgetLine, errorText, MonthLine, supabase } from './supabase';

type Result = { error: { message: string } | null; status: number };

/**
 * Righe che muovono il Salvadanaio, riconosciute per nome (come "Risparmio") anche dal database:
 * rinominate, tornano righe normali. Il prelievo sta tra le Entrate, l'arrotondamento in un secchio.
 */
export const RESERVE_LINES = {
  withdrawal: { name: 'Prelievo dal Salvadanaio', note: 'Tra le Entrate: aggiunge soldi spendibili e li toglie dal Salvadanaio.' },
  roundup: { name: 'Arrotonda acquisti', note: 'Toglie dal conto principale e mette nel Salvadanaio, come il Risparmio.' },
} as const;
export type ReserveLineType = keyof typeof RESERVE_LINES;

/** Verso di una riga: le entrate (senza secchio) positive, le righe dei secchi negative. Con 'saving' superare il previsto è un bene. */
export function lineKind(bucketId: string | null, overIsGood = false): 'income' | 'expense' | 'saving' {
  return !bucketId ? 'income' : overIsGood ? 'saving' : 'expense';
}

export function kindSign(kind: string): number {
  return kind === 'income' ? 1 : -1;
}

/** Quanto resta di un secchio nel mese: previsto meno speso, con importi negativi; sotto zero se hai sforato. */
export function bucketLeft(lines: MonthLine[], bucketId: string): number {
  return lines.filter((l) => l.bucket_id === bucketId).reduce((sum, l) => sum + l.actual - l.forecast, 0);
}

/** Le righe del mese con una riga già nel nuovo secchio: serve a mostrarla subito mentre si salva. */
export function moveLine(lines: MonthLine[], id: string, to: string): MonthLine[] {
  return lines.map((l) => (l.id === id ? { ...l, bucket_id: to } : l));
}

/**
 * Previsione → testo con il segno, come gli altri importi dell'app. Un importo nel verso
 * opposto alla riga (es. un rimborso previsto tra le spese) porta il "+" esplicito,
 * così rileggendolo con inputToForecast non cambia verso.
 */
export function signedText(cents: number, kind: string): string {
  return (cents > 0 && kindSign(kind) < 0 ? '+' : '') + centsToInput(cents);
}

/**
 * Testo del campo → previsione; null = campo vuoto; undefined = non valido.
 * Senza segno vale il verso della riga (uscite negative); con "-" o "+" vale quello scritto.
 * Si possono scrivere operazioni: "1000 - 55" su una spesa è una spesa di 945.
 */
export function inputToForecast(text: string, kind: string): number | null | undefined {
  const t = text.trim();
  if (!t) return null;
  const explicit = /^[+-]/.test(t);
  const cents = parseExpression(t);
  if (cents === null) return undefined;
  return explicit ? cents : cents * kindSign(kind) || 0;
}

export async function addLine(month: string, name: string, bucketId: string | null, amount: number, sortOrder: number, overIsGood: boolean): Promise<Result> {
  return await supabase.from('budget_lines').insert({ month, name: name.trim(), bucket_id: bucketId, amount_cents: amount, sort_order: sortOrder, over_is_good: overIsGood });
}

/** Rinomina, sposta di secchio o cambia il previsto di una riga: i suoi movimenti la seguono. */
export async function updateLine(id: string, patch: { name?: string; bucket_id?: string; amount_cents?: number }): Promise<Result> {
  return await supabase.from('budget_lines').update(patch).eq('id', id);
}

/** Elimina la riga: i suoi movimenti tornano da assegnare. */
export async function deleteLine(id: string): Promise<Result> {
  return await supabase.from('budget_lines').delete().eq('id', id);
}

/**
 * Scrive il previsto della riga con quel nome nel mese (dalla griglia annuale): la crea se manca;
 * con null la azzera senza crearla. Un mese vuoto prima copia le righe del mese precedente.
 */
export async function writeByName(month: string, name: string, bucketId: string | null, amount: number | null, overIsGood: boolean): Promise<Result> {
  const ensured = await supabase.rpc('ensure_month_lines', { p_month: month });
  if (ensured.error) return ensured;
  if (amount === null) return await supabase.from('budget_lines').update({ amount_cents: 0 }).eq('month', month).eq('name', name);
  const row = { month, name, bucket_id: bucketId, amount_cents: amount, over_is_good: overIsGood };
  return await supabase.from('budget_lines').upsert(row, { onConflict: 'user_id,month,name' });
}

/** Ogni quanti mesi si ripete una riga nuova: trimestre, semestre, oppure una volta sola tra un anno. */
export const REPEATS = [
  { step: 3, label: 'Ripeti ogni trimestre' },
  { step: 6, label: 'Ripeti ogni semestre' },
  { step: 12, label: 'Ripeti anno prossimo' },
] as const;

/** I mesi in cui la riga si ripete: per due anni; con 12 solo lo stesso mese dell'anno prossimo. */
export function repeatMonths(from: string, step: number): string[] {
  return Array.from({ length: step === 12 ? 1 : 24 / step }, (_, i) => shiftMonth(from, step * (i + 1)));
}

/**
 * Scrive la riga nei mesi in cui si ripete. Va chiamata prima di aggiungerla al mese `from`:
 * i mesi fino a quello dopo l'ultima ripetizione nascono qui, senza la riga; nati dopo, la
 * copierebbero dal mese precedente e si ripeterebbe ogni mese.
 */
export async function repeatLine(from: string, step: number, line: ForecastLine): Promise<Result> {
  const months = repeatMonths(from, step);
  for (let m = shiftMonth(from, 1); m <= shiftMonth(months[months.length - 1], 1); m = shiftMonth(m, 1)) {
    const ensured = await supabase.rpc('ensure_month_lines', { p_month: m });
    if (ensured.error) return ensured;
  }
  const rows = months.map((month) => ({ month, name: line.name, bucket_id: line.bucket_id, amount_cents: line.forecast, sort_order: line.sort_order, over_is_good: line.over_is_good }));
  return await supabase.from('budget_lines').upsert(rows, { onConflict: 'user_id,month,name' });
}

/**
 * Toglie la riga con quel nome dai mesi dopo `from`, fino a `until` compreso; i suoi movimenti
 * tornano da assegnare, e lo chiede prima. Apre i mesi fino a quello dopo `until` (come repeatLine):
 * aperto dopo, un mese ricopierebbe il precedente, rimettendo la riga o perdendola anche oltre `until`.
 */
export async function removeLine(from: string, until: string, name: string): Promise<Result | 'cancelled'> {
  const existing = await supabase.from('budget_lines').select('id').eq('name', name).gt('month', from).lte('month', until);
  if (existing.error) return existing;
  const ids = existing.data.map((l) => l.id);
  const moves = ids.length ? await supabase.from('transactions').select('id', { count: 'exact', head: true }).in('line_id', ids) : null;
  if (moves?.error) return moves;
  const n = moves?.count ?? 0;
  const back = n ? ` ${n === 1 ? 'Un movimento torna' : `${n} movimenti tornano`} da assegnare.` : '';
  if (!confirm(`Togliere la riga ${name} da ${monthLabel(shiftMonth(from, 1))} fino a ${monthLabel(until)}?${back}`)) return 'cancelled';
  for (let m = shiftMonth(from, 1); m <= shiftMonth(until, 1); m = shiftMonth(m, 1)) {
    const ensured = await supabase.rpc('ensure_month_lines', { p_month: m });
    if (ensured.error) return ensured;
  }
  return await supabase.from('budget_lines').delete().eq('name', name).gt('month', from).lte('month', until);
}

export interface ForecastLine {
  name: string;
  bucket_id: string | null;
  forecast: number;
  sort_order: number;
  over_is_good: boolean;
}

/**
 * Copia le righe nei mesi dopo `from`, fino a `until` compreso: sostituisce le righe con lo
 * stesso nome e lascia le altre. Se ne sostituisce qualcuna chiede conferma.
 */
export async function copyForecast(from: string, until: string, lines: ForecastLine[]): Promise<Result | 'cancelled'> {
  const months: string[] = [];
  for (let m = shiftMonth(from, 1); m <= until; m = shiftMonth(m, 1)) months.push(m);
  const existing = await supabase.from('budget_lines').select('name').gt('month', from).lte('month', until);
  if (existing.error) return existing;
  const names = new Set(lines.map((l) => l.name));
  const replaced = existing.data.filter((r) => names.has(r.name)).length;
  const range = `${monthLabel(months[0])} – ${monthLabel(until)}`;
  if (replaced && !confirm(`In ${range} ${replaced === 1 ? 'una riga verrà sostituita' : `${replaced} righe verranno sostituite`}. Continuare?`)) {
    return 'cancelled';
  }
  // I mesi vuoti prima prendono tutte le righe del mese precedente, come quando si aprono.
  for (const month of months) {
    const ensured = await supabase.rpc('ensure_month_lines', { p_month: month });
    if (ensured.error) return ensured;
  }
  const rows = months.flatMap((month) =>
    lines.map((l) => ({ month, name: l.name, bucket_id: l.bucket_id, amount_cents: l.forecast, sort_order: l.sort_order, over_is_good: l.over_is_good })),
  );
  return await supabase.from('budget_lines').upsert(rows, { onConflict: 'user_id,month,name' });
}

/** Fotografia della previsione di alcuni mesi (budget_snapshot): le righe e i movimenti attaccati. */
export interface Snapshot {
  lines: BudgetLine[];
  links: { id: string; line_id: string }[];
}

/**
 * Cosa mandare a budget_restore per tornare da `now` a `then`: le righe nate dopo, quelle cambiate
 * o sparite com'erano, e i movimenti delle righe sparite. Le altre righe non si toccano, così
 * quello che arriva da fuori (notifiche, banca, un altro dispositivo) resta com'è.
 */
export function budgetDiff(then: Snapshot, now: Snapshot): { p_delete: string[]; p_lines: BudgetLine[]; p_links: Snapshot['links'] } {
  // Il confronto come testo regge: jsonb restituisce le chiavi sempre nello stesso ordine.
  const current = new Map(now.lines.map((l) => [l.id, JSON.stringify(l)]));
  const kept = new Set(then.lines.map((l) => l.id));
  const p_lines = then.lines.filter((l) => current.get(l.id) !== JSON.stringify(l));
  const gone = new Set(p_lines.filter((l) => !current.has(l.id)).map((l) => l.id));
  return {
    p_delete: now.lines.filter((l) => !kept.has(l.id)).map((l) => l.id),
    p_lines,
    p_links: then.links.filter((k) => gone.has(k.line_id)),
  };
}

/** Le righe dei mesi da `from` a `until` compresi. Lancia se la lettura non riesce. */
export async function snapshotBudget(from: string, until: string): Promise<Snapshot> {
  const res = await supabase.rpc('budget_snapshot', { p_from: from, p_until: until });
  if (res.error) throw new Error(errorText(res));
  return res.data as unknown as Snapshot;
}

export async function restoreBudget(diff: ReturnType<typeof budgetDiff>): Promise<void> {
  const res = await supabase.rpc('budget_restore', diff as never);
  if (res.error) throw new Error(errorText(res));
}
