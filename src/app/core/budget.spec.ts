import { bucketLeft, budgetDiff, inputToForecast, lineKind, moveLine, repeatMonths, signedText, Snapshot } from './budget';
import { BudgetLine, MonthLine } from './supabase';

const line = (id: string, bucket_id: string | null, forecast: number, actual: number): MonthLine => ({
  id,
  name: id,
  bucket_id,
  sort_order: 0,
  over_is_good: false,
  forecast,
  actual,
  n: 1,
});

describe('spostare una riga del mese in un altro secchio', () => {
  it('cambia solo il secchio di quella riga', () => {
    expect(moveLine([line('a', 'fund', -5000, -3000), line('b', 'fund', -100, 0)], 'a', 'fun')).toEqual([
      line('a', 'fun', -5000, -3000),
      line('b', 'fund', -100, 0),
    ]);
  });
});

describe('quanto resta di un secchio', () => {
  it('previsto meno speso, sommando le righe del secchio', () => {
    expect(bucketLeft([line('a', 'fun', -30000, -10000), line('b', 'fun', -5000, 0), line('c', 'altro', -99900, -1)], 'fun')).toBe(25000);
  });

  it('negativo se hai già sforato', () => {
    expect(bucketLeft([line('a', 'fun', -10000, -12000)], 'fun')).toBe(-2000);
  });

  it('un rimborso sulla riga restituisce budget', () => {
    expect(bucketLeft([line('luce', 'fun', -4000, -12000 + 8000)], 'fun')).toBe(0);
  });

  it('senza righe non resta nulla', () => {
    expect(bucketLeft([], 'fun')).toBe(0);
  });
});

describe('previsione nei campi', () => {
  it('le righe senza secchio sono entrate', () => {
    expect([lineKind(null), lineKind('fun')]).toEqual(['income', 'expense']);
  });

  it('superare il previsto è un bene solo sulle righe dei secchi che lo scelgono', () => {
    expect([lineKind('fm', true), lineKind(null, true)]).toEqual(['saving', 'income']);
  });

  it.each([
    ['500', 'expense', -50000],
    ['-500', 'expense', -50000],
    ['+50', 'expense', 5000],
    ['1800', 'income', 180000],
    ['-50', 'income', -5000],
    ['0', 'expense', 0],
    ['1000 - 55', 'expense', -94500],
    ['1000,00 - 55', 'income', 94500],
    ['-1000 - 55', 'expense', -105500],
    ['50 - 50', 'expense', 0],
    ['1000 -', 'expense', undefined],
    ['', 'expense', null],
    ['abc', 'expense', undefined],
  ])('"%s" (%s) → %s', (text, kind, cents) => {
    expect(inputToForecast(text, kind)).toBe(cents);
  });

  it.each([
    [-50000, 'expense'],
    [5000, 'expense'],
    [180000, 'income'],
    [-5000, 'income'],
  ])('%i (%s) si rilegge uguale', (cents, kind) => {
    expect(inputToForecast(signedText(cents, kind), kind)).toBe(cents);
  });
});

describe('repeatMonths', () => {
  it('trimestre e semestre per due anni, anno prossimo una volta sola', () => {
    expect(repeatMonths('2026-11-01', 3)).toEqual(['2027-02-01', '2027-05-01', '2027-08-01', '2027-11-01', '2028-02-01', '2028-05-01', '2028-08-01', '2028-11-01']);
    expect(repeatMonths('2026-11-01', 6)).toEqual(['2027-05-01', '2027-11-01', '2028-05-01', '2028-11-01']);
    expect(repeatMonths('2026-11-01', 12)).toEqual(['2027-11-01']);
  });
});

describe('budgetDiff: cosa serve per tornare a una fotografia', () => {
  const row = (id: string, amount_cents: number) => ({ id, name: id, amount_cents }) as BudgetLine;
  const then: Snapshot = {
    lines: [row('luce', -3000), row('barbiere', -1500), row('affitto', -70000)],
    links: [
      { id: 'm1', line_id: 'luce' },
      { id: 'm2', line_id: 'affitto' },
    ],
  };
  // Dopo: Luce eliminata, Barbiere cambiato, Affitto uguale, Regalo nuova.
  const now: Snapshot = { lines: [row('barbiere', -2000), row('affitto', -70000), row('regalo', -100)], links: [{ id: 'm2', line_id: 'affitto' }] };

  it('annulla: toglie la riga nuova, rimette quella eliminata con i suoi movimenti e il valore di quella cambiata', () => {
    expect(budgetDiff(then, now)).toEqual({
      p_delete: ['regalo'],
      p_lines: [row('luce', -3000), row('barbiere', -1500)],
      p_links: [{ id: 'm1', line_id: 'luce' }],
    });
  });

  it('ripeti: è la stessa differenza al contrario', () => {
    expect(budgetDiff(now, then)).toEqual({ p_delete: ['luce'], p_lines: [row('barbiere', -2000), row('regalo', -100)], p_links: [] });
  });

  it('due fotografie uguali non chiedono nulla', () => {
    expect(budgetDiff(then, then)).toEqual({ p_delete: [], p_lines: [], p_links: [] });
  });
});
