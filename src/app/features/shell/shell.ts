import { Component, computed, inject } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { History, Step } from '../../core/history';
import { currentMonth, Ledger } from '../../core/ledger';
import { Sync } from '../../core/sync';
import { QuickAddLauncher } from '../quick-add/quick-add';

function stepText(verb: string, steps: Step[]): string {
  return steps.length ? `${verb}: ${steps[steps.length - 1].label}` : verb;
}

// Tab bar in basso su schermo stretto, barra laterale da 840 px in su.
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  host: { '(document:keydown)': 'key($event)' },
  template: `
    <nav aria-label="Navigazione principale">
      <a routerLink="/mese" routerLinkActive="active" (click)="today('/mese')">
        <svg viewBox="0 -960 960 960" aria-hidden="true">
          <path
            d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Z"
          />
        </svg>
        <span>Mese</span>
      </a>
      <!-- La griglia serve su PC e iPad: su schermo stretto c'è la vista mese. -->
      <a class="wide" routerLink="/anno" routerLinkActive="active">
        <svg viewBox="0 -960 960 960" aria-hidden="true">
          <path
            d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h133v-133H200v133Zm213 0h134v-133H413v133Zm214 0h133v-133H627v133ZM200-413h133v-134H200v134Zm213 0h134v-134H413v134Zm214 0h133v-134H627v134ZM200-627h133v-133H200v133Zm213 0h134v-133H413v133Zm214 0h133v-133H627v133Z"
          />
        </svg>
        <span>Anno</span>
      </a>
      <!-- Le etichette lunghe (Movimenti, Da rivedere) stanno in mezzo al loro gruppo: accanto al + verrebbero coperte. -->
      <a routerLink="/movimenti" routerLinkActive="active" (click)="today('/movimenti')">
        <svg viewBox="0 -960 960 960" aria-hidden="true">
          <path
            d="M280-600v-80h560v80H280Zm0 160v-80h560v80H280Zm0 160v-80h560v80H280ZM160-600q-17 0-28.5-11.5T120-640q0-17 11.5-28.5T160-680q17 0 28.5 11.5T200-640q0 17-11.5 28.5T160-600Zm0 160q-17 0-28.5-11.5T120-480q0-17 11.5-28.5T160-520q17 0 28.5 11.5T200-480q0 17-11.5 28.5T160-440Zm0 160q-17 0-28.5-11.5T120-320q0-17 11.5-28.5T160-360q17 0 28.5 11.5T200-320q0 17-11.5 28.5T160-280Z"
          />
        </svg>
        <span>Movimenti</span>
      </a>
      <a routerLink="/grafici" routerLinkActive="active">
        <svg viewBox="0 -960 960 960" aria-hidden="true">
          <path d="M640-160v-280h160v280H640Zm-240 0v-640h160v640H400Zm-240 0v-440h160v440H160Z" />
        </svg>
        <span>Grafici</span>
      </a>
      <button type="button" class="add" aria-label="Nuovo movimento" (click)="quickAdd.open()">
        <svg viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg>
      </button>
      <a routerLink="/banca" routerLinkActive="active">
        <svg viewBox="0 -960 960 960" aria-hidden="true">
          <path
            d="M200-280v-280h80v280h-80Zm240 0v-280h80v280h-80ZM80-120v-80h800v80H80Zm600-160v-280h80v280h-80ZM80-640v-80l400-200 400 200v80H80Zm178-80h444L480-830 258-720Z"
          />
        </svg>
        <span>Banca</span>
      </a>
      <a routerLink="/da-rivedere" routerLinkActive="active">
        <svg viewBox="0 -960 960 960" aria-hidden="true">
          <path
            d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-120H640q-30 38-71.5 59T480-240q-47 0-88.5-21T320-320H200v120Zm280-120q38 0 69-22t43-58h168v-360H200v360h168q12 36 43 58t69 22Z"
          />
        </svg>
        <span>Da rivedere</span>
        @if (ledger.reviewCount()) {
          <span class="badge" [attr.aria-label]="ledger.reviewCount() + ' da rivedere'">{{ ledger.reviewCount() }}</span>
        }
      </a>
      <a routerLink="/altro" routerLinkActive="active">
        <svg viewBox="0 -960 960 960" aria-hidden="true">
          <path
            d="M240-400q-33 0-56.5-23.5T160-480q0-33 23.5-56.5T240-560q33 0 56.5 23.5T320-480q0 33-23.5 56.5T240-400Zm240 0q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm240 0q-33 0-56.5-23.5T640-480q0-33 23.5-56.5T720-560q33 0 56.5 23.5T800-480q0 33-23.5 56.5T720-400Z"
          />
        </svg>
        <span>Altro</span>
        @if (sync.ops().length) {
          <span class="badge" [attr.aria-label]="sync.ops().length + ' in attesa'">{{ sync.ops().length }}</span>
        }
      </a>
      <!-- Solo quando c'è qualcosa da annullare o ripetere: su telefono è una pillola sopra la barra, su PC sta in fondo. -->
      @if (history.past().length || history.future().length) {
        <div class="history" role="group" aria-label="Cronologia">
          <button type="button" [disabled]="!history.past().length" [attr.aria-label]="undoText()" [title]="undoText()" (click)="history.undo()">
            <svg viewBox="0 -960 960 960" aria-hidden="true">
              <path
                d="M280-200v-80h284q63 0 109.500-40T720-420q0-60-46.500-100T564-560H312l104 104-56 56-200-200 200-200 56 56-104 104h252q97 0 166.500 63T800-420q0 94-69.500 157T564-200H280Z"
              />
            </svg>
          </button>
          <button type="button" [disabled]="!history.future().length" [attr.aria-label]="redoText()" [title]="redoText()" (click)="history.redo()">
            <svg viewBox="0 -960 960 960" aria-hidden="true">
              <path
                d="M396-200q-97 0-166.500-63T160-420q0-94 69.500-157T396-640h252L544-744l56-56 200 200-200 200-56-56 104-104H396q-63 0-109.500 40T240-420q0 60 46.500 100T396-280h284v80H396Z"
              />
            </svg>
          </button>
        </div>
      }
    </nav>
    <main>
      @if (sync.error()) {
        <a class="banner" role="alert" routerLink="/altro">Sincronizzazione bloccata: tocca per i dettagli</a>
      }
      <router-outlet />
    </main>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-rows: 1fr auto;
      min-height: 100dvh;
    }
    main {
      display: grid;
      /* Senza minmax un contenuto largo allargherebbe la colonna oltre lo schermo. */
      grid-template-columns: minmax(0, 1fr);
      align-content: start;
      gap: 12px;
      width: 100%;
      max-width: 720px;
      margin: 0 auto;
      box-sizing: border-box;
      /* In fondo resta lo spazio della barra, che è fissa sopra il contenuto. */
      padding: calc(12px + env(safe-area-inset-top)) 16px calc(88px + env(safe-area-inset-bottom));
    }
    nav {
      order: 2;
      /* Fissa, non sticky: su iPhone la barra sticky scorreva via con la pagina. */
      position: fixed;
      inset: auto 0 0;
      z-index: 10;
      display: grid;
      /* Tre voci per lato, larghe uguali: il + resta al centro. */
      grid-template-columns: repeat(3, minmax(0, 1fr)) auto repeat(3, minmax(0, 1fr));
      align-items: center;
      padding: 0 4px env(safe-area-inset-bottom);
      background: var(--mat-sys-surface-container);
    }
    a,
    button {
      position: relative;
      display: grid;
      /* Un'etichetta più larga della colonna sporge da entrambi i lati: l'icona resta centrata. */
      justify-content: center;
      justify-items: center;
      gap: 2px;
      /* Sei voci più il + su 375 px: niente padding ai lati, la larghezza la dà la colonna. */
      min-width: 0;
      min-height: 56px;
      padding: 6px 0;
      white-space: nowrap;
      border: 0;
      background: none;
      color: var(--mat-sys-on-surface-variant);
      /* Carattere piccolo nella barra in basso: con il medio "Movimenti" e "Grafici" si toccano. */
      font: var(--mat-sys-label-small);
      text-decoration: none;
      cursor: pointer;
    }
    .active {
      color: var(--mat-sys-primary);
    }
    /* La voce attiva ha la pastiglia dietro l'icona: margini negativi, la barra non cambia misura. */
    .active svg {
      box-sizing: content-box;
      margin: -2px -14px;
      padding: 2px 14px;
      border-radius: 14px;
      background: var(--mat-sys-secondary-container);
    }
    .add {
      place-items: center;
      width: 56px;
      min-width: 56px;
      height: 56px;
      padding: 0;
      border-radius: 16px;
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
    }
    svg {
      width: 24px;
      height: 24px;
      fill: currentColor;
    }
    .badge {
      position: absolute;
      top: 2px;
      right: 10px;
      min-width: 18px;
      padding: 0 4px;
      border-radius: 9px;
      background: var(--mat-sys-error);
      color: var(--mat-sys-on-error);
      font: var(--mat-sys-label-small);
    }
    /* Fissa come la barra, quindi fuori dalla sua griglia: non le toglie una colonna. */
    .history {
      position: fixed;
      right: 12px;
      bottom: calc(68px + env(safe-area-inset-bottom));
      display: flex;
      border-radius: 22px;
      background: var(--mat-sys-surface-container-high);
      box-shadow: var(--mat-sys-level2);
    }
    .history button {
      width: 44px;
      min-height: 44px;
      padding: 0;
      align-content: center;
      color: var(--mat-sys-on-surface);
    }
    .history button:disabled {
      opacity: 0.38;
      cursor: default;
    }
    /* Con la pillola l'ultima riga della pagina deve poter salire sopra di lei. */
    nav:has(.history) + main {
      padding-bottom: calc(140px + env(safe-area-inset-bottom));
    }
    .banner {
      display: block;
      padding: 12px;
      border-radius: 12px;
      background: var(--mat-sys-error-container);
      color: var(--mat-sys-on-error-container);
    }
    /* Griglia e grafici usano tutta la larghezza. */
    main:has(app-year),
    main:has(app-charts) {
      max-width: none;
    }
    .wide {
      display: none;
    }
    @media (min-width: 840px) {
      .wide {
        display: grid;
      }
      :host {
        grid-template-columns: auto 1fr;
        grid-template-rows: none;
      }
      main,
      nav:has(.history) + main {
        padding-bottom: 24px;
      }
      .history {
        position: static;
        flex-direction: column;
        margin-top: auto;
        background: none;
        box-shadow: none;
      }
      nav {
        order: 0;
        position: sticky;
        top: 0;
        height: 100dvh;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        gap: 8px;
        padding: 16px 0;
      }
      a,
      button {
        min-width: 40px;
        padding: 6px 12px;
        font: var(--mat-sys-label-medium);
      }
    }
  `,
})
export class Shell {
  protected readonly quickAdd = inject(QuickAddLauncher);
  protected readonly sync = inject(Sync);
  protected readonly ledger = inject(Ledger);
  protected readonly history = inject(History);
  private readonly router = inject(Router);
  private readonly sheet = inject(MatBottomSheet);

  /** Il tasto dice cosa annulla o ripete: "Annulla: previsione di Affitto". */
  protected readonly undoText = computed(() => stepText('Annulla', this.history.past()));
  protected readonly redoText = computed(() => stepText('Ripeti', this.history.future()));

  /** Ctrl+Z annulla, Ctrl+Y o Ctrl+Maiusc+Z ripete (su Mac con ⌘). */
  protected key(e: KeyboardEvent): void {
    const key = e.key.toLowerCase();
    // AltGr vale Ctrl+Alt: non è una scorciatoia.
    if (!(e.ctrlKey || e.metaKey) || e.altKey || (key !== 'z' && key !== 'y')) return;
    // Dentro un campo resta l'annulla del browser, quello della digitazione; con un foglio aperto non si tocca ciò che c'è sotto.
    if ((e.target as Element).closest?.('input, textarea, select, [contenteditable]') || this.sheet._openedBottomSheetRef) return;
    e.preventDefault();
    void (key === 'z' && !e.shiftKey ? this.history.undo() : this.history.redo());
  }

  /** Toccare l'icona della sezione in cui sei già riporta al mese in corso; da un'altra sezione il mese resta quello lasciato. */
  protected today(path: string): void {
    if (this.router.url.startsWith(path)) this.ledger.month.set(currentMonth());
  }
}
