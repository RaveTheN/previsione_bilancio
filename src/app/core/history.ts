import { computed, effect, inject, Injectable, signal, WritableSignal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Auth } from './auth';
import { budgetDiff, restoreBudget, snapshotBudget } from './budget';
import { Sync } from './sync';

/** Una modifica che si può annullare e ripetere. L'etichetta completa "Annullato: …". */
export interface Step {
  label: string;
  undo: () => unknown;
  redo: () => unknown;
}

/** Cronologia delle modifiche di questa visita, per i tasti Annulla e Ripeti: si svuota ricaricando la pagina. */
@Injectable({ providedIn: 'root' })
export class History {
  private readonly sync = inject(Sync);
  private readonly snackBar = inject(MatSnackBar);
  private readonly auth = inject(Auth);
  // Un computed: l'effetto qui sotto scatta al cambio di utente, non a ogni rinnovo del token.
  private readonly userId = computed(() => this.auth.session()?.user.id);

  readonly past = signal<Step[]>([]);
  readonly future = signal<Step[]>([]);
  private last: Promise<unknown> = Promise.resolve();

  constructor() {
    // Le modifiche di un utente non si annullano dalla sessione di un altro.
    let owner = this.userId();
    effect(() => {
      if (this.userId() === owner) return;
      owner = this.userId();
      this.clear();
    });
  }

  push(step: Step): Step {
    // shortcut: solo gli ultimi 50 passi, in memoria; se serve di più, alzare il numero.
    this.past.update((steps) => [...steps.slice(-49), step]);
    this.future.set([]);
    return step;
  }

  /** Con `only` annulla solo se quello è ancora l'ultimo passo: è l'"Annulla" della barretta di conferma. */
  undo(only?: Step): Promise<void> {
    return this.inTurn(async () => {
      if (!only || this.past().at(-1) === only) await this.move(this.past, this.future, 'undo');
    });
  }

  redo(): Promise<void> {
    return this.inTurn(() => this.move(this.future, this.past, 'redo'));
  }

  /**
   * Una cosa alla volta, nell'ordine in cui arriva: due Ctrl+Z di fila annullano due passi, e una
   * modifica alla previsione non scatta la sua fotografia a metà di un'altra.
   */
  private inTurn<T>(run: () => Promise<T>): Promise<T> {
    const turn = this.last.then(run);
    this.last = turn.catch(() => undefined);
    return turn;
  }

  clear(): void {
    this.past.set([]);
    this.future.set([]);
  }

  /**
   * Esegue una modifica alla previsione dei mesi da `from` a `until` e la mette nella cronologia:
   * fotografa le righe prima e dopo, e per annullare o ripetere rimanda indietro le differenze.
   */
  budget<T extends { error: unknown } | 'cancelled'>(label: string, from: string, until: string, run: () => Promise<T>): Promise<T> {
    return this.inTurn(async () => {
      // I movimenti in coda devono essere arrivati: la fotografia legge dal server a quali righe sono attaccati.
      await this.sync.flush();
      const before = await snapshotBudget(from, until).catch(() => null);
      const res = await run();
      if (res === 'cancelled' || res.error) return res;
      const after = before && (await snapshotBudget(from, until).catch(() => null));
      if (!before || !after) {
        // Senza fotografia la modifica resta ma non si può annullare: i passi più vecchi non sarebbero più gli ultimi.
        this.clear();
        return res;
      }
      const [back, forth] = [budgetDiff(before, after), budgetDiff(after, before)];
      if (back.p_delete.length || back.p_lines.length) {
        this.push({ label, undo: () => this.restore(back), redo: () => this.restore(forth) });
      }
      return res;
    });
  }

  /** Per i passi che scrivono direttamente sul server: prima deve essere arrivato quello che è in coda. */
  async settled(): Promise<void> {
    await this.sync.flush();
    if (this.sync.ops().length) throw new Error('ci sono modifiche in attesa di invio');
  }

  private async restore(diff: ReturnType<typeof budgetDiff>): Promise<void> {
    // Un movimento tolto da una riga deve risultare senza riga, sul server, per tornare sulla sua.
    await this.settled();
    await restoreBudget(diff);
    // Chi mostra dati li ricarica, come dopo un invio della coda.
    this.sync.synced.update((n) => n + 1);
  }

  private async move(from: WritableSignal<Step[]>, to: WritableSignal<Step[]>, action: 'undo' | 'redo'): Promise<void> {
    const step = from().at(-1);
    if (!step) return;
    const done = action === 'undo' ? 'annullato' : 'ripetuto';
    try {
      await step[action]();
      from.update((steps) => steps.slice(0, -1));
      to.update((steps) => [...steps, step]);
      this.snackBar.open(`${done[0].toUpperCase()}${done.slice(1)}: ${step.label}`, undefined, { duration: 3000 });
    } catch (e) {
      // Il passo resta dov'è: si può riprovare.
      this.snackBar.open(`Non ${done}: ${e instanceof Error ? e.message : String(e)}`, 'OK');
    }
  }
}
