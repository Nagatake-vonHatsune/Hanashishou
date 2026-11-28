// The Kata-Kata ledger rules behind scripts/malay-audit.ts (docs/AUTHORING.md, "Course chapter tags (Malay)").

import { describe, expect, it } from 'vitest';
import { ledgerRow, placeChapter, readLedger, route } from '../../scripts/malay-ledger';

const row = (place: string, cards = '', status = 'Draft') => ({ id: 'L-0001', malay: 'kata', place, cards, status });

describe('Kata-Kata ledger places', () => {
  it('reads core chapters, keeps primes, ignores moved/reviewed/reused notes', () => {
    expect(placeChapter('Ch4')).toBe(4);
    expect(placeChapter('Ch4; Ch6')).toBe(4);
    expect(placeChapter('Ch15 (unit 15)')).toBe(15);
    expect(placeChapter('Ch1; Dunia · Salam di pejabat (primes Ch1)')).toBe(1);
    expect(placeChapter('Dunia · Pasar pagi (primes Ch8)')).toBe(8);
    expect(placeChapter('Ch9 (moved from Ch3; reviewed in Ch12)')).toBe(9);
    expect(placeChapter('Ch7; reused Ch2')).toBe(7);
    expect(placeChapter('Jambatan · Daily life')).toBeNull();
    expect(placeChapter('')).toBeNull();
  });

  it('never reads a ⚡ "ChN (extension)" place as chapter N', () => {
    expect(placeChapter('Ch4 (extension)')).toBeNull();
    expect(placeChapter('Ch17 (extension)')).toBeNull();
    expect(placeChapter('Ch13 (extension); Ch15')).toBe(15); // a core place beside it still counts
  });

  it('treats ⚡ rows like practice-pool rows: unplaced, so they never set a chapter', () => {
    const ext = ledgerRow(row('Ch4 (extension)', 'ms-x04-001'));
    expect(ext).toMatchObject({ chapter: null, extension: true, practice: false, jambatan: false });
    expect(ledgerRow(row('Ch4 (extension)'), 'old').chapter).toBeNull(); // the step 6a-2 rule predates ⚡ rows
    const pool = 'Kata-Kata practice pool (not core); Dunia · Kata biasa (primes Ch18)';
    expect(ledgerRow(row(pool)).chapter).toBeNull();
    expect(ledgerRow(row(pool), 'old').chapter).toBe(18);
    expect(ledgerRow(row('Ch4; Ch6')).chapter).toBe(4);
  });

  it('names the route by which Kata-Kata teaches a word', () => {
    expect(route(null)).toBe('no row');
    expect(route(ledgerRow(row('Jambatan · At work', 'ms-j-office-74')))).toBe('Jambatan');
    expect(route(ledgerRow(row('Ch17 (extension)', 'ms-x17-015')))).toBe('⚡ Ch17');
    expect(route(ledgerRow(row('Kata-Kata practice pool (not core); Dunia · Kata biasa (primes Ch18)')))).toBe('practice pool');
    expect(route(ledgerRow(row('Ch16 (unit 16)')))).toBe('core Ch16');
  });

  it('reads the CSV columns by header name, quoted cells included', () => {
    const csv = [
      'ID,Malay,Kata-Kata (card IDs),Kata-Kata place,Review status',
      'L-0001,selamat,ms-c01-001,Ch1,Draft',
      'L-1312,beri,ms-x04-001,Ch4 (extension),Draft',
      'L-0002,"Selamat pagi","ms-c01-002, ms-d-pejabat-salam-01",Ch1; Dunia · Salam di pejabat (primes Ch1),Draft',
      'L-0009,Assalamualaikum,,Retired: card removed (not taught),Retired',
    ].join('\n');
    const rows = readLedger(csv);
    expect(rows.map((r) => [r.id, r.chapter])).toEqual([['L-0001', 1], ['L-1312', null], ['L-0002', 1], ['L-0009', null]]);
    expect(rows[2].cards).toBe('ms-c01-002, ms-d-pejabat-salam-01');
    expect(rows[3].status).toBe('Retired');
  });
});
