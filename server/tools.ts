import { db } from './db.ts';

export const USER = 'U1'; // demo login: set by the server, never by the model
const isTxn = (v: unknown): v is string => typeof v === 'string' && /^TXN-\d{3}$/.test(v);

export const myTransactions = () => db.prepare('SELECT * FROM transactions WHERE user_id = ? ORDER BY id').all(USER);
const findTxn = (id: string) => db.prepare('SELECT * FROM transactions WHERE id = ? AND user_id = ?').get(id, USER);

const pending = new Map<string, { txnId: string; issue: string }>();

export function runTool(name: string, args: any): any {
  if (name === 'getTransaction') {
    if (!isTxn(args?.transactionId)) return { error: 'Transaction ID must look like TXN-102' };
    return findTxn(args.transactionId) ?? { error: 'No such transaction on your account' };
  }
  if (name === 'searchFaq') {
    const q = String(args?.query ?? '').toLowerCase().slice(0, 200);
    const rows = db.prepare('SELECT * FROM faqs').all() as { topic: string; answer: string }[];
    return { results: rows.filter((r) => q.includes(r.topic)) };
  }
  if (name === 'createSupportTicket') {
    const issue = String(args?.issue ?? '').trim().slice(0, 300);
    if (!isTxn(args?.transactionId) || !findTxn(args.transactionId) || !issue) return { error: 'A valid transaction and issue are required' };
    const confirmId = crypto.randomUUID(); // nothing is saved until the user confirms
    pending.set(confirmId, { txnId: args.transactionId, issue });
    return { needsConfirmation: true, confirmId, transactionId: args.transactionId, issue };
  }
  return { error: 'Unknown tool' };
}

export function confirmTicket(confirmId: string): number | null {
  const t = pending.get(confirmId);
  if (!t) return null;
  pending.delete(confirmId); // one confirmation creates one ticket
  return Number(db.prepare('INSERT INTO tickets (user_id, txn_id, issue) VALUES (?,?,?)').run(USER, t.txnId, t.issue).lastInsertRowid);
}

const str = (description: string) => ({ type: 'string', description });
export const declarations = [
  { name: 'getTransaction', description: "Get one of the user's transactions",
    parameters: { type: 'object', properties: { transactionId: str('e.g. TXN-102') }, required: ['transactionId'] } },
  { name: 'searchFaq', description: 'Search help articles. Topics: pending, failed, refund, hold',
    parameters: { type: 'object', properties: { query: str('topic words') }, required: ['query'] } },
  { name: 'createSupportTicket', description: 'Propose a support ticket, only when the user asks. The user must confirm it',
    parameters: { type: 'object', properties: { transactionId: str('e.g. TXN-102'), issue: str('short summary') }, required: ['transactionId', 'issue'] } },
];
