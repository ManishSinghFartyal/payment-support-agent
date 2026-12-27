import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

interface Txn { id: string; type: string; payee: string; amount: number; status: string }
interface Step { tool: string; args: unknown; result: any; done?: string }
interface Msg { role: 'user' | 'model'; text: string; trace?: Step[] }

@Component({ selector: 'app-root', templateUrl: './app.html', imports: [JsonPipe] })
class App {
  txns = signal<Txn[]>([]);
  messages = signal<Msg[]>([]);
  busy = signal(false);
  demo = signal(false);

  constructor() { this.api('/api/transactions').then((t) => this.txns.set(t)); }

  async api(url: string, body?: unknown) {
    const res = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  }

  async send(box: HTMLInputElement, text = box.value) {
    if (!text.trim() || this.busy()) return;
    const history = this.messages().map(({ role, text }) => ({ role, text: text.slice(0, 2000) }));
    this.messages.update((m) => [...m, { role: 'user', text }]);
    box.value = '';
    this.busy.set(true);
    try {
      const r = await this.api('/api/chat', { message: text, history });
      this.demo.set(r.demo);
      this.messages.update((m) => [...m, { role: 'model', text: r.answer, trace: r.trace }]);
    } catch (e) {
      this.messages.update((m) => [...m, { role: 'model', text: (e as Error).message }]);
    } finally {
      this.busy.set(false);
    }
  }

  async confirm(step: Step) {
    if (step.done) return;
    step.done = 'Creating…';
    try {
      step.done = `Ticket #${(await this.api('/api/tickets/confirm', { confirmId: step.result.confirmId })).ticketId} created`;
    } catch (e) {
      step.done = (e as Error).message;
    }
    this.messages.update((m) => [...m]);
  }
}

bootstrapApplication(App).catch((err) => console.error(err));
