# Payment Support Agent

An AI agent that explains payment problems using tools. All data is made up.

**Stack:** Angular, Node.js, TypeScript, Express, SQLite, Gemini function calling, Docker

## Start
1. Start Docker Desktop.
2. Optional: copy `.env.example` to `.env` and add a key from Google AI Studio. Without a key it runs in demo mode (keyword rules, no AI).
3. Run `docker compose up --build`
4. Open http://localhost:3000

Stop with `Ctrl+C`, then `docker compose down`.

## How it works
Angular → `/api/chat` → agent loop → Gemini picks a tool → server runs it on SQLite → Gemini explains the result.

| Tool | Purpose |
|---|---|
| getTransaction | Look up your own transaction |
| searchFaq | Find a help article |
| createSupportTicket | Propose a ticket, saved only after you confirm |

## Safety
- The API key stays on the server
- The server sets the user, so the model cannot read another user's data
- Inputs are validated, with at most 4 tool calls per question

## Try
- Why is transaction TXN-102 still pending?
- Raise a ticket for TXN-103
- Show TXN-201 (belongs to another user, so it is refused)

## Limitations
No real login or rate limiting, unconfirmed tickets are lost on restart, and AI answers can be wrong.
