import { computed, effect, inject, Injectable, signal, untracked, WritableSignal } from '@angular/core';
import { Auth } from './auth';
import { applyPending } from './queue';
import { Account, Bucket, Merchant, MonthOverview, Settings, supabase, Tag, Transaction } from './supabase';
import { Sync } from './sync';

/** Data di oggi in ora italiana, "2026-10-16". */
export function todayIso(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
}

/** "2026-10-01" del mese corrente. */
export function currentMonth(): string {
  return todayIso().slice(0, 7) + '-01';
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 10);
}

/** Ultimo giorno del mese che inizia in `month`. */
export function lastDay(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

/** Data proposta per un movimento nuovo: oggi, oppure l'ultimo giorno se stai guardando un mese passato. */
export function defaultDate(month: string, today = todayIso()): string {
  return lastDay(month) < today ? lastDay(month) : today;
}

export function monthLabel(month: string): string {
  const label = new Date(month + 'T12:00:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Dati del mese selezionato e dati di riferimento (secchi, conti, tag). */
@Injectable({ providedIn: 'root' })
export class Ledger {
  private readonly auth = inject(Auth);
  private readonly sync = inject(Sync);

  /**
   * Il Ledger principale, visto da quello di una colonna della vista "Mesi" (un Ledger per colonna,
   * fornito dal componente): la colonna ne condivide i dati di riferimento e carica solo il suo mese.
   */
  private readonly root: Ledger | null = inject(Ledger, { skipSelf: true, optional: true });
  /** Fermo su un mese, deciso dalla colonna: niente frecce né swipe. */
  readonly fixed = !!this.root;

  readonly month = signal(this.root ? '' : currentMonth());
  readonly buckets: WritableSignal<Bucket[]> = this.root?.buckets ?? signal<Bucket[]>([]);
  readonly accounts: WritableSignal<Account[]> = this.root?.accounts ?? signal<Account[]>([]);
  readonly tags: WritableSignal<Tag[]> = this.root?.tags ?? signal<Tag[]>([]);
  readonly merchants: WritableSignal<Merchant[]> = this.root?.merchants ?? signal<Merchant[]>([]);
  readonly settings: WritableSignal<Settings | null> = this.root?.settings ?? signal<Settings | null>(null);
  /** Elementi di "Da rivedere": notifiche non riconosciute e movimenti da controllare. */
  readonly reviewCount: WritableSignal<number> = this.root?.reviewCount ?? signal(0);
  /** Cresce a ogni caricamento del Ledger principale: le colonne lo seguono. */
  private readonly loads = signal(0);
  readonly loadError = signal('');
  private readonly serverRows = signal<Transaction[]>([]);
  private readonly loaded = signal<{ month: string; overview: MonthOverview } | null>(null);

  /** Vista del mese selezionato; null finché non arriva quella giusta, così non si modifica il mese sbagliato. */
  readonly overview = computed(() => {
    const loaded = this.loaded();
    return loaded?.month === this.month() ? loaded.overview : null;
  });

  /** Movimenti del mese, compresi quelli ancora in coda. */
  readonly transactions = computed(() =>
    applyPending(this.serverRows(), this.sync.ops())
      .filter((t) => t.booking_date?.startsWith(this.month().slice(0, 7)))
      .sort((a, b) => b.booking_date.localeCompare(a.booking_date) || b.occurred_at.localeCompare(a.occurred_at)),
  );

  /** Le righe del mese selezionato, nell'ordine scritto. */
  readonly lines = computed(() => this.overview()?.lines ?? []);
  readonly lineById = computed(() => new Map(this.lines().map((l) => [l.id, l])));
  readonly bucketById = computed(() => new Map(this.buckets().map((b) => [b.id, b])));
  readonly accountById = computed(() => new Map(this.accounts().map((a) => [a.id, a])));
  readonly tagById = computed(() => new Map(this.tags().map((t) => [t.id, t])));
  readonly merchantById = computed(() => new Map(this.merchants().map((m) => [m.id, m])));

  constructor() {
    effect(() => {
      const month = this.month();
      // Una colonna segue i caricamenti del principale, che già segue la sincronizzazione.
      if (this.root) this.root.loads();
      else this.sync.synced();
      if (month && this.auth.session()) untracked(() => void this.load(month));
    });
  }

  /** Dopo una scrittura: da una colonna ricarica il principale e con lui tutte le colonne (i residui dei mesi dopo dipendono dai mesi prima). */
  refresh(): Promise<void> {
    return (this.root ?? this).load();
  }

  async load(month = this.month()): Promise<void> {
    const [rows, overview, refError] = await Promise.all([
      supabase.from('transactions').select('*, transaction_tags(tag_id)').eq('month', month),
      // In GET: il service worker la conserva per la lettura offline.
      supabase.rpc('month_overview', { p_month: month }, { get: true }),
      this.root ? null : this.loadReference(),
    ]);
    const error = rows.error ?? overview.error ?? refError;
    this.loadError.set(error ? 'Dati non aggiornati: ' + error.message : '');
    // Una risposta lenta di un mese già lasciato non sovrascrive quello mostrato.
    if (month === this.month()) {
      if (rows.data) this.serverRows.set(rows.data);
      if (overview.data) this.loaded.set({ month, overview: overview.data as unknown as MonthOverview });
    }
    // Un mese ancora senza righe prende quelle del mese precedente (solo online: è una scrittura).
    if ((overview.data as unknown as MonthOverview | null)?.lines.length === 0) {
      const copied = await supabase.rpc('ensure_month_lines', { p_month: month });
      if (copied.data) return this.load(month);
    }
    this.loads.update((n) => n + 1);
  }

  /** Secchi, conti, tag, esercenti, impostazioni e conteggio di "Da rivedere"; restituisce il primo errore. */
  private async loadReference(): Promise<{ message: string } | null> {
    const [buckets, accounts, tags, settings, events, toCheck, merchants] = await Promise.all([
      supabase.from('buckets').select().order('sort_order'),
      supabase.from('accounts').select().order('sort_order'),
      supabase.from('tags').select().order('name'),
      supabase.from('settings').select().maybeSingle(),
      // Elenchi di soli id (e non conteggi in HEAD): così il badge resta leggibile anche offline.
      supabase.from('ingest_events').select('id').in('status', ['unrecognized', 'error']).is('transaction_id', null),
      supabase.from('transactions').select('id').or('review_reason.not.is.null,status.eq.pending'),
      supabase.from('merchants').select().order('name'),
    ]);
    if (buckets.data) this.buckets.set(buckets.data);
    if (accounts.data) this.accounts.set(accounts.data);
    if (tags.data) this.tags.set(tags.data);
    if (merchants.data) this.merchants.set(merchants.data);
    if (!settings.error) this.settings.set(settings.data);
    if (events.data && toCheck.data) this.reviewCount.set(events.data.length + toCheck.data.length);
    return [buckets, accounts, tags, settings, events, toCheck, merchants].find((r) => r.error)?.error ?? null;
  }
}
