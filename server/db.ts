import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(process.env.DB_FILE || ':memory:');
db.exec(`
CREATE TABLE IF NOT EXISTS transactions (id TEXT PRIMARY KEY, user_id TEXT, type TEXT, payee TEXT, amount REAL, status TEXT, reason TEXT);
CREATE TABLE IF NOT EXISTS faqs (topic TEXT PRIMARY KEY, answer TEXT);
CREATE TABLE IF NOT EXISTS tickets (id INTEGER PRIMARY KEY, user_id TEXT, txn_id TEXT, issue TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO transactions VALUES
 ('TXN-101','U1','Bill payment','City Power',1200,'SUCCESS','Completed'),
 ('TXN-102','U1','Remittance','Asha (Demo)',5000,'PENDING','Waiting for the partner bank to confirm, usually up to 2 business days'),
 ('TXN-103','U1','Merchant','Demo Store',799,'FAILED','Declined for insufficient funds. No money was debited'),
 ('TXN-104','U1','Remittance','Ravi (Demo)',15000,'ON_HOLD','Held for a routine compliance review'),
 ('TXN-201','U2','Merchant','Other Shop',450,'SUCCESS','Completed');
INSERT OR IGNORE INTO faqs VALUES
 ('pending','A pending payment is awaiting confirmation. Do not pay again.'),
 ('failed','Failed payments are not completed. Any debit is normally reversed in 5 business days.'),
 ('refund','Refunds take 5 to 7 business days.'),
 ('hold','Payments on hold are being reviewed. Support may ask for documents.');
`);
