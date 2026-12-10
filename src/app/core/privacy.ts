import { signal } from '@angular/core';

const KEY = 'bilancio.saldi-nascosti';

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    // storage non disponibile: i saldi restano visibili
    return false;
  }
}

/** Saldi oscurati (Salvadanaio, disponibile, totale): scelta salvata sul dispositivo e comune a tutte le pagine Mese aperte. */
export const balancesHidden = signal(read());

export function toggleBalancesHidden(): void {
  balancesHidden.update((hidden) => !hidden);
  try {
    localStorage.setItem(KEY, balancesHidden() ? '1' : '0');
  } catch {
    // storage non disponibile: la scelta vale fino alla chiusura
  }
}
