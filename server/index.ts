import express from 'express';
import path from 'node:path';
import { ask } from './agent.ts';
import { confirmTicket, myTransactions } from './tools.ts';

const app = express();
app.use(express.json({ limit: '20kb' }));

app.get('/api/transactions', (_req, res) => { res.json(myTransactions()); });

app.post('/api/chat', async (req, res) => {
  const { message, history = [] } = req.body ?? {};
  const valid = (t: any) => ['user', 'model'].includes(t?.role) && typeof t.text === 'string' && t.text.length <= 2000;
  if (typeof message !== 'string' || !message.trim() || message.length > 500 || !Array.isArray(history) || !history.every(valid)) {
    return void res.status(400).json({ error: 'Send a message of 1 to 500 characters' });
  }
  try {
    res.json(await ask(history.slice(-6), message));
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'The AI service failed. Check the key, model and free-tier limit in the logs.' });
  }
});

app.post('/api/tickets/confirm', (req, res) => {
  const ticketId = confirmTicket(String(req.body?.confirmId));
  if (ticketId === null) return void res.status(404).json({ error: 'Nothing to confirm' });
  res.status(201).json({ ticketId });
});

app.use(express.static(path.resolve(process.env.WEB_DIR || 'public')));
app.listen(3000, () => console.log('Open http://localhost:3000'));
