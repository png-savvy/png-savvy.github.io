// Fills the demo with a made-up household budget: three accounts, about ten weeks of spending ending today, budgets
// for each month, a few targets, and a short list of new bank transactions waiting for review.
// Everything goes through Mani's own code (the same routes the app calls), so the numbers add up the way they would
// for a real budget.
import { dispatch } from '../shim/express.js';
import { api } from '../../../mani/server/api.ts';
import { db, setSetting } from '../../../mani/server/db.ts';
import { syncConnection } from './stubs/banks.ts';
import { addDays, addMonths, currentMonth, todayISO } from '../../../mani/shared/util.ts';

async function call<T = any>(method: string, url: string, body?: unknown): Promise<T> {
  const out = await dispatch(api, { method, url, body });
  if (out.status >= 400) throw new Error(`${method} ${url}: ${out.body}`);
  return JSON.parse(out.body || '{}');
}

// The same "random" numbers every time, so the sample budget looks the same for every visitor.
let state = 20240817;
const rand = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
const between = (lo: number, hi: number) => Math.round((lo + rand() * (hi - lo)) * 100);

export async function seed() {
  setSetting('budget_name', 'Sample budget');
  const today = todayISO();
  const m0 = currentMonth();
  const months = [addMonths(m0, -2), addMonths(m0, -1), m0];
  const start = months[0] + '-01';

  const checking = (await call('POST', '/accounts', { name: 'Everyday Checking', type: 'checking', balance: 310000, date: start })).id;
  const savings = (await call('POST', '/accounts', { name: 'Rainy Day Savings', type: 'savings', balance: 600000, date: start })).id;
  const card = (await call('POST', '/accounts', { name: 'Rewards Card', type: 'credit_card', balance: -41250, date: start })).id;

  // Checking and the card are "linked to a bank" so they get an Import button (see stubs/banks.ts).
  const conn = Number(db.prepare(`INSERT INTO connections (provider, institution, secret_enc) VALUES ('simplefin', 'Demo Bank', 'demo')`).run().lastInsertRowid);
  const link = (id: number, ext: string, name: string, mask: string, kind: string) => {
    db.prepare(`INSERT INTO external_accounts (connection_id, external_id, name, mask, kind) VALUES (?, ?, ?, ?, ?)`).run(conn, ext, name, mask, kind);
    db.prepare(`UPDATE accounts SET connection_id = ?, external_id = ?, import_start = ? WHERE id = ?`).run(conn, ext, start, id);
  };
  link(checking, 'demo-checking', 'Everyday Checking', '0392', 'depository');
  link(card, 'demo-card', 'Rewards Card', '4821', 'credit');

  const cats = new Map((db.prepare(`SELECT id, name FROM categories`).all() as { id: number; name: string }[]).map((c) => [c.name, c.id]));
  const cat = (name: string) => {
    const id = cats.get(name);
    if (!id) throw new Error('No category ' + name);
    return id;
  };
  const income = cat('Inflow: Ready to Assign');

  const spend = (accountId: number, date: string, cents: number, payeeName: string, category: string | null, memo = '') =>
    date <= today && date >= start
      ? call('POST', '/transactions', { accountId, date, amount: cents, payeeName, categoryId: category ? cat(category) : null, memo, cleared: 'cleared', approved: true })
      : null;

  // Things that happen on a set day each month.
  for (const m of months) {
    const day = (d: number) => `${m}-${String(d).padStart(2, '0')}`;
    await spend(checking, day(1), 214000, 'Acme Corp Payroll', null)?.then((r) => db.prepare(`UPDATE transactions SET category_id = ? WHERE id = ?`).run(income, r.id));
    await spend(checking, day(15), 214000, 'Acme Corp Payroll', null)?.then((r) => db.prepare(`UPDATE transactions SET category_id = ? WHERE id = ?`).run(income, r.id));
    await spend(checking, day(1), -145000, 'Oakline Apartments', 'Rent/Mortgage');
    await spend(card, day(5), -6500, 'FiberLink Internet', 'Internet');
    await spend(card, day(9), -4500, 'Prairie Wireless', 'Phone');
    await spend(checking, day(12), -between(92, 131), 'Lone Star Electric', 'Electric');
    await spend(card, day(14), -1799, 'Netflix', 'Subscriptions');
    await spend(checking, day(18), -between(41, 55), 'City Water Utility', 'Water');
    await spend(checking, day(20), -12800, 'Shield Auto Insurance', 'Insurance');
    await spend(card, day(22), -1199, 'Spotify', 'Subscriptions');
    if (day(3) <= today) await call('POST', '/transactions', { accountId: checking, date: day(3), amount: -30000, transferAccountId: savings, cleared: 'cleared' });
    if (day(25) <= today) await call('POST', '/transactions', { accountId: checking, date: day(25), amount: -90000, transferAccountId: card, cleared: 'cleared' });
  }

  // Everyday spending, spread over the whole period. The last two days are left for the "bank import".
  const dining = ['Blue Agave Taqueria', 'Trailhead Coffee Roasters', 'Pho Saigon', 'Corner Slice Pizza', 'Sunny Side Diner'];
  const fun = ['Alamo Drafthouse Cinema', 'Pinstack Bowling', 'Half Price Books'];
  const last = addDays(today, -2);
  let n = 0;
  for (let d = addDays(start, 1); d <= last; d = addDays(d, 1), n++) {
    if (n % 4 === 0) await spend(card, d, -between(48, 112), 'H-E-B', 'Groceries');
    if (n % 9 === 2) await spend(card, d, -between(31, 47), 'Shell', 'Transportation');
    if (n % 3 === 1) await spend(card, d, -between(6, 36), dining[Math.floor(rand() * dining.length)], 'Dining Out');
    if (n % 13 === 6) await spend(card, d, -between(14, 42), fun[Math.floor(rand() * fun.length)], 'Entertainment');
    if (n % 17 === 9) await spend(card, d, -between(22, 80), 'Target', 'Shopping');
    if (n % 31 === 20) await spend(checking, d, -between(20, 45), 'Greenleaf Pharmacy', 'Medical');
  }

  // Monthly budget amounts (dollars).
  const plan: [string, number][] = [
    ['Rent/Mortgage', 1450], ['Electric', 120], ['Water', 50], ['Internet', 65], ['Phone', 45], ['Insurance', 128],
    ['Groceries', 520], ['Transportation', 160], ['Medical', 40],
    ['Dining Out', 220], ['Entertainment', 80], ['Subscriptions', 35], ['Shopping', 150],
    ['Emergency Fund', 300], ['Vacation', 150], ['Car Replacement', 100],
  ];
  for (const m of months.slice(0, 2)) {
    for (const [name, dollars] of plan) await call('PUT', `/budget/${m}/categories/${cat(name)}`, { assigned: dollars * 100 });
  }
  // The debt the card started with needs money set aside to pay it off.
  await call('PUT', `/budget/${months[0]}/categories/${cat('Rewards Card')}`, { assigned: 41250 });
  // This month gets the essentials, and a few hundred dollars are left for the visitor to assign. Anything beyond
  // that went to the emergency fund last month: every dollar has a job.
  const thisMonth = plan.slice(0, 12);
  const keep = thisMonth.reduce((sum, [, dollars]) => sum + dollars * 100, 0) + 41200;
  const spare = (await call('GET', `/budget/${m0}`)).readyToAssign.total - keep;
  if (spare > 0) await call('PUT', `/budget/${months[1]}/categories/${cat('Emergency Fund')}`, { assigned: 30000 + spare });
  let left = (await call('GET', `/budget/${m0}`)).readyToAssign.total;
  for (const [name, dollars] of thisMonth) {
    if (left - dollars * 100 < 20000) continue;
    await call('PUT', `/budget/${m0}/categories/${cat(name)}`, { assigned: dollars * 100 });
    left -= dollars * 100;
  }

  await call('PUT', `/categories/${cat('Rent/Mortgage')}`, { target: { type: 'monthly_set_aside', amount: 145000, date: null } });
  await call('PUT', `/categories/${cat('Groceries')}`, { target: { type: 'monthly_refill', amount: 52000, date: null } });
  await call('PUT', `/categories/${cat('Dining Out')}`, { target: { type: 'monthly_refill', amount: 22000, date: null } });
  await call('PUT', `/categories/${cat('Emergency Fund')}`, { target: { type: 'balance', amount: 1200000, date: null } });
  await call('PUT', `/categories/${cat('Vacation')}`, { target: { type: 'by_date', amount: 240000, date: addMonths(m0, 8) + '-01' } });
  await call('PUT', '/plan', { income: 428000, amounts: Object.fromEntries(plan.map(([name, dollars]) => [cat(name), dollars * 100])) }).catch(() => {});

  const next = addMonths(m0, 1);
  await call('POST', '/scheduled', { accountId: checking, date: `${next}-01`, frequency: 'monthly', amount: -145000, payeeName: 'Oakline Apartments', categoryId: cat('Rent/Mortgage') });
  await call('POST', '/scheduled', { accountId: card, date: addDays(today, 6), frequency: 'yearly', amount: -9900, payeeName: 'Costco Membership', categoryId: cat('Subscriptions') }).catch(() => {});

  // One round of new bank transactions, waiting in Review.
  await syncConnection(conn);
}
