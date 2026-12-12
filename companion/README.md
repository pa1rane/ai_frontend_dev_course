# Policy Desk — continuously build one AI application

This is a local teaching project. The default mock mode uses no key or paid service. Real chat and tool calls are optional. Retrieval defaults to a conservative lexical baseline. Optional built-in toy meaning vectors and hybrid rank fusion illustrate the idea without a key; they use a hand-written synonym map, not trained embeddings. Real embedding and database extensions are separate. Neither mode is production authentication.

## Optional real-model practice (Core 1–2)
Open [Google AI Studio](https://aistudio.google.com/prompts/new_chat) or your existing chat service. Try the course’s two prompts using fictional policy text, then compare the follow-up in the same chat versus a fresh chat. You never need to place a key in the course website.

## Start from zero (Core 3)

Install Node.js 22.12+, npm and a code editor. Extract the ZIP to create one policy-desk folder, then open that folder, and run:

```sh
node --version
npm test
npm start
```

Open http://127.0.0.1:3001 to see the simple API demo. Leave the terminal running.
In a second terminal inside the same extracted folder:

```sh
cd react-app
npm install
npm run dev
```

Open the local Vite URL printed in the terminal. The Vite proxy forwards /api requests to localhost:3001. No CORS configuration or API key is needed for mock mode. Use the milestone buttons to reveal progressively more features. The React source is in react-app/src; api.js is your transport adapter, contracts.js validates responses and main.jsx is the completed reference. Open /starter.html at the Vite URL to implement the first request in starter/App.jsx. Compare /solution.html when finished, then use the full reference at /. Implement later pieces in your own copy; don't paste keys into source.

Expected result: Ask a question at milestone 1. Mock mode echoes it and shows the request inspector. Stop the server to see an error. Re-start and retry. This checks transport only, not model intelligence.

## Optional real model (Chapters 3 and 8)

Stop the backend. In the workspace root run npm install. Copy .env.example to .env (PowerShell: Copy-Item .env.example .env; macOS/Linux: cp .env.example .env). Open [Google AI Studio API keys](https://aistudio.google.com/apikey), sign in, create/select a project and create a key. See [key instructions](https://ai.google.dev/gemini-api/docs/api-key). Choose an available text model from the [official model list](https://ai.google.dev/gemini-api/docs/models), for example gemini-3.5-flash-lite if available. Set GOOGLE_GENERATIVE_AI_API_KEY=YOUR_KEY_HERE and GEMINI_MODEL=gemini-3.5-flash-lite on separate lines (replace placeholders with your actual key and an available model ID). Do not commit .env or use a VITE_ variable for keys. Run npm start. Refresh the React app; the mode indicator should say live. Rate limits, access and pricing vary; if unavailable, continue in mock mode. Use a simple question, verify the answer differs from an echo, then inspect /api/chat in Network. Never print credentials. The backend handles a fixed demonstration identity, not real user sessions.

## Milestones

1. **First request (Ch 1–3):** inspect request(), then implement a form and loading/error states. Test by stopping the backend.
2. **Streaming (Ch 4):** compare chat() with stream() in api.js. Stop midway; preserve partial text. Retry with a fresh AbortController. Ask a follow-up and inspect history. Open /sdk-chat.html to compare useChat with TextStreamChatTransport; both stream through the same backend.
3. **Structured UI and tools (Ch 5–9):** inspect contracts.js and Card(). Lookup ORD-101 directly, then ask the assistant. In mock mode the backend routes an ID deterministically; in live mode a model can propose a permitted tool. ORD-999 must be denied. Test malformed payloads. For structured output, enter “12 open tickets” and click Generate metric card. The optional live path uses AI SDK Output.object with a Zod schema; mock extracts the number locally.
4. **Evidence, privacy and documents (Core 10–20):** use the sample PDF in fixtures/sample-policy.pdf or paste text. Extract digital text with PDF.js, verify page numbers, index, ask a supported question, click a citation. Blank scanned pages require OCR/review; no OCR engine included. Compare legacy and conservative retrieval with the same question. The legacy mode always uses the unsafe mock baseline. Live RAG sends authorized retrieved passages to the provider with Output.object, checks citation IDs and reports generation/validation failures separately from evidence shortage; verify claims independently. Compare “money back” in lexical, toy and hybrid modes. The toy synonym map is deliberately limited; use only fictional or authorized content. For semantic embeddings, configure EMBEDDING_MODEL, run node --env-file=.env embeddings.mjs and inspect the vector. Use sql/schema.sql in a pgvector-enabled database for persistence practice. These are extensions, not automatically wired into the lexical API.
5. **Evaluation (Core 21–22):** run node evaluate.mjs. Keep the fixtures fixed while changing retrieval. The legacy comparison intentionally demonstrates false matches; do not use it for real answers. npm test checks owner filtering, invalid output and abstention. Add cases before changing the core.
6. **Research (Ch 23–28):** use the step budget controls. Compare Fixed workflow with Rule-based branching simulation (try “money back” with budget 4). For real MCP, run npm install then npm run mcp -- refund from the workspace root. Choose Local MCP tool in milestone 6; the adapter connects, allows only search_docs, validates public fixture results and closes on failure/cancel. This is not a model-directed autonomous agent. No model key is required.
7. **Capstone (Ch 29 core):** demonstrate all stages, both failure and success paths, and document limitations. Production requires real auth, durable storage, HTTPS, rate limits and monitoring; static Pages cannot host this backend.
8. **Optional ML:** cd python; python -m venv .venv; activate with source .venv/bin/activate (macOS/Linux) or .venv\Scripts\Activate.ps1 (PowerShell); pip install -r requirements.txt; python clean.py; python train.py; uvicorn service:app --port 8000. Test POST /classify with {"text":"refund invoice"}. The tiny dataset is illustrative; use held-out evaluation. The JS backend proxies /api/classify to the local service with a four-second timeout and validates the label. Try Classify question in milestone 6, then stop the Python service and retry.

## Troubleshooting

- Port 3001 in use: stop the other local server before starting this demo.
- Vite /api returns 502: check the backend is running on 127.0.0.1:3001.
- Mode remains mock: restart the backend after setting both environment variables.
- PDF has empty pages: review scans or OCR them before indexing; the app rejects blanks instead of marking them indexed.
- Model key, model, quota or package failures: check the provider docs and your account; continue mock mode safely.
- No matching evidence: inspect actual retrieved passages; lexical retrieval cannot replace semantic search.

### Optional local PostgreSQL lab (Core 19)
With Docker and Docker Compose installed, from the extracted root run `docker compose up -d`. Inspect the SQL lab with `docker compose exec db psql -U course -d course`; enter `SELECT id, owner_id, embedding <=> '[0,1,0]'::vector AS distance FROM course_chunks WHERE owner_id='demo' AND embedding_model='toy-v1' ORDER BY distance;`. Exit with \q. Port 5433 is bound only to loopback. The sample password is intentionally local-only; do not reuse it for production. Stop with `docker compose down` (does not remove volumes).
