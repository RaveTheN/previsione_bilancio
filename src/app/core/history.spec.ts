import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Auth } from './auth';
import { History, Step } from './history';
import { Sync } from './sync';

describe('History', () => {
  let history: History;
  let log: string[];
  let messages: string[];
  const step = (label: string): Step => ({ label, undo: () => log.push('-' + label), redo: () => log.push('+' + label) });

  beforeEach(() => {
    log = [];
    messages = [];
    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: { session: signal(null) } },
        { provide: Sync, useValue: { flush: async () => {}, ops: signal([]), synced: signal(0) } },
        { provide: MatSnackBar, useValue: { open: (message: string) => messages.push(message) } },
      ],
    });
    history = TestBed.inject(History);
  });

  it('annulla dal più recente e ripete nell’ordine in cui erano', async () => {
    history.push(step('a'));
    history.push(step('b'));
    await history.undo();
    await history.undo();
    await history.undo();
    await history.redo();
    await history.redo();
    expect(log).toEqual(['-b', '-a', '+a', '+b']);
    expect(messages.at(-1)).toBe('Ripetuto: b');
    expect(history.past().map((s) => s.label)).toEqual(['a', 'b']);
  });

  it('una modifica nuova svuota i "ripeti"', async () => {
    history.push(step('a'));
    await history.undo();
    history.push(step('b'));
    await history.redo();
    expect(log).toEqual(['-a']);
    expect(history.future()).toEqual([]);
  });

  it('se l’annullamento non riesce il passo resta, e lo dice', async () => {
    const broken: Step = { label: 'x', undo: () => Promise.reject(new Error('nessuna connessione')), redo: () => {} };
    history.push(broken);
    await history.undo();
    expect(history.past()).toEqual([broken]);
    expect(history.future()).toEqual([]);
    expect(messages).toEqual(['Non annullato: nessuna connessione']);
  });

  it('due "annulla" premuti di fila valgono due passi, anche se il primo non ha finito', async () => {
    const slow = (label: string): Step => ({
      label,
      undo: async () => {
        await new Promise((done) => setTimeout(done, 5));
        log.push('-' + label);
      },
      redo: () => {},
    });
    history.push(slow('a'));
    history.push(slow('b'));
    await Promise.all([history.undo(), history.undo()]);
    expect(log).toEqual(['-b', '-a']);
    expect(history.past()).toEqual([]);
  });

  it('l’"Annulla" della barretta vale solo finché la sua modifica è l’ultima', async () => {
    const a = history.push(step('a'));
    const b = history.push(step('b'));
    await history.undo(a);
    expect(log).toEqual([]);
    await history.undo(b);
    expect(log).toEqual(['-b']);
  });
});
