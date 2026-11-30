// Demo stand-in for Mani's server/banks.ts. The real file talks to Plaid and SimpleFIN. Here the "bank" is a short
// script: each press of Import hands the real import code a few new made-up transactions, so the review list, the
// payee clean-up, the category guesses, transfer matching and Amazon matching all run exactly as they do for real.
import { db } from '../../../../mani/server/db.ts';
import { HttpError, importTransactions, type ImportItem } from '../../../../mani/server/txns.ts';
import { detectTransfers } from '../../../../mani/server/transfers.ts';
import { importAmazon, matchAmazon } from '../../../../mani/server/amazon.ts';
import { addDays, todayISO } from '../../../../mani/shared/util.ts';

const off = (what: string) => new HttpError(400, `${what} is switched off in this demo. Press Import on an account to see new transactions arrive.`);

export const plaidConfig = () => ({ configured: false, env: 'sandbox', clientId: '', secret: '', countryCodes: ['US'], redirectUri: '' });
export const plaidLinkToken = async (_connectionId?: number): Promise<string> => { throw off('Linking a real bank'); };
export const plaidExchange = async (_token: string, _institution: string): Promise<number> => { throw off('Linking a real bank'); };
export const simplefinClaim = async (_token: string): Promise<number> => { throw off('Linking a real bank'); };
export interface Mapping { externalId: string; action: 'create' | 'link' | 'ignore'; localAccountId?: number; name?: string; type?: string; startDate?: string }
export const mapAccounts = async (_id: number, _m: Mapping[]) => { throw off('Linking a real bank'); };
export function updateOpeningBalances() {}
export function resetPlaidCursor() {}
export const connectionsToRetrySoon = (): number[] => [];
export const syncIntervalHours = () => 6;

export function listConnections() {
  const conns = db.prepare(`SELECT id, provider, institution, status, error, created_at, last_sync_at FROM connections ORDER BY id`).all() as any[];
  const ext = db
    .prepare(
      `SELECT e.*, a.id AS local_account_id, a.name AS local_account_name FROM external_accounts e
       LEFT JOIN accounts a ON a.connection_id = e.connection_id AND a.external_id = e.external_id ORDER BY e.id`,
    )
    .all() as any[];
  return conns.map((c) => ({
    ...c,
    accounts: ext.filter((e) => e.connection_id === c.id).map((e) => ({
      externalId: e.external_id, name: e.name, mask: e.mask, kind: e.kind, subtype: e.subtype, balance: e.balance,
      localAccountId: e.local_account_id, localAccountName: e.local_account_name,
    })),
  }));
}

// What the pretend bank reports, a few at a time. Raw descriptions on purpose, the way banks send them.
// [which account, description, dollars (negative = money out), Amazon items if it is an Amazon charge]
type Line = [acct: 'checking' | 'card', payee: string, dollars: number, amazon?: string[]];
const BATCHES: Line[][] = [
  [
    ['card', 'TST* BLUE AGAVE TAQUERIA', -27.4],
    ['card', 'AMAZON MKTPL*2K4L81QX3', -34.99, ['USB-C Charging Cable 6ft (2-Pack)', 'Phone Stand, Adjustable']],
    ['checking', 'CITY WATER UTILITY AUTOPAY', -48.12],
    ['card', 'TRAILHEAD COFFEE ROASTERS', -6.75],
  ],
  [
    ['card', 'SQ *FARMERS MARKET', -22.0],
    ['card', 'SHELL OIL 57442', -41.63],
    ['checking', 'PAYMENT TO REWARDS CARD', -300],
    ['card', 'PAYMENT RECEIVED - THANK YOU', 300],
    ['card', 'NETFLIX.COM', -17.99],
  ],
  [
    ['card', 'H-E-B #455', -86.31],
    ['card', 'AMZN MKTP US*7R29T0KD1', -58.47, ['Cast Iron Skillet 12 Inch', 'Silicone Hot Handle Holder']],
    ['card', 'ALAMO DRAFTHOUSE CINEMA', -31.5],
    ['checking', 'ACME CORP PAYROLL DIRECT DEP', 2140],
  ],
  [
    ['card', 'CHEWY.COM', -44.2],
    ['card', 'TST* PHO SAIGON', -19.85],
    ['card', 'LYFT *RIDE', -14.6],
  ],
];
let round = 0;
let serial = 0;

/** Imports the next few pretend bank transactions. */
export async function syncConnection(connId: number, _opts: { notify?: boolean } = {}) {
  const accounts = db.prepare(`SELECT id, type FROM accounts WHERE connection_id = ? AND closed = 0`).all(connId) as { id: number; type: string }[];
  const idFor = (which: string) => accounts.find((a) => (which === 'card' ? a.type === 'credit_card' : a.type === 'checking'))?.id;
  const batch = BATCHES[round++ % BATCHES.length];
  const today = todayISO();
  const out = { imported: 0, matched: 0, skipped: 0, newIds: [] as number[] };
  const perAccount = new Map<number, ImportItem[]>();
  const orders: unknown[] = [];
  const charges: unknown[] = [];
  batch.forEach(([which, payeeName, dollars, items], i) => {
    const accountId = idFor(which);
    if (!accountId) return;
    const date = addDays(today, -(i % 2));
    const amount = Math.round(dollars * 100);
    if (!perAccount.has(accountId)) perAccount.set(accountId, []);
    perAccount.get(accountId)!.push({ importId: `demo-${++serial}`, date, amount, payeeName, memo: '' });
    if (items) {
      // The browser extension would have sent this order's details; here they arrive with the charge.
      const orderId = `112-${String(4400000 + serial * 7919).padStart(7, '0')}-${String(1200000 + serial * 104729).slice(0, 7)}`;
      orders.push({ orderId, orderDate: date, total: -amount, items });
      charges.push({ orderId, date, amount, last4: '4821' });
    }
  });
  for (const [accountId, items] of perAccount) {
    const r = importTransactions(accountId, items);
    out.imported += r.imported;
    out.matched += r.matched;
    out.skipped += r.skipped;
    out.newIds.push(...r.newIds);
  }
  if (orders.length) importAmazon({ orders, charges });
  detectTransfers();
  matchAmazon();
  db.prepare(`UPDATE connections SET status = 'ok', error = NULL, last_sync_at = datetime('now') WHERE id = ?`).run(connId);
  return out;
}

export async function syncAll(opts: { notify?: boolean } = {}) {
  const out: Record<number, unknown> = {};
  for (const c of db.prepare(`SELECT id FROM connections`).all() as { id: number }[]) out[c.id] = await syncConnection(c.id, opts);
  return out;
}

export async function deleteConnection(connId: number) {
  db.prepare(`UPDATE accounts SET connection_id = NULL, external_id = NULL WHERE connection_id = ?`).run(connId);
  db.prepare(`DELETE FROM connections WHERE id = ?`).run(connId);
}
