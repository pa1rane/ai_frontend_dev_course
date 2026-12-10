export const projects:Record<number,{name:string,files:string,steps:[string,string,string][],checks:string[]}> = {
9:{name:'Interactive AI dashboard',files:'companion/index.html · core.mjs · server.mjs · test/core.test.mjs',steps:[
 ['1. Run baseline','Unzip the companion, run npm test and npm start, then open localhost:3001. Inspect the /api/order request using Network.','ORD-101 returns a Processing order; ORD-999 returns 403.'],
 ['2. Implement contracts','Read card() and getOrder() in core.mjs. Add a metric with type, label and finite value. Write a test for malformed values.','Invalid types and extra properties fail safely.'],
 ['3. Build React renderer','Create a React/Vite project locally. Implement OrderCard, MetricCard and SummaryCard, a discriminated union and a switch/registry. Call POST /api/order through a Vite proxy to localhost:3001.','Only known cards render; use text nodes, not HTML.'],
 ['4. Stream state','Use the chat stream panel as a reference; in React add pending, streaming, done, error and cancelled states, stable message IDs and AbortController.','Stop generation midway; retry creates one new request.'],
 ['5. Add optional provider','Set the two environment variables in the companion server; compare mock and live /api/chat. Implement tool calling using Day 8 code, keeping getOrder authorization unchanged.','No key appears in DevTools or bundled code.'],
 ['6. Test & document','Run npm test; add renderer and keyboard tests in your React project. Record a local demo and README. Deploy only static UI to Pages; deploy server separately with real auth if needed.','Show order card, denied order, fallback and cancellation.']
 ],checks:['Order ID validation','Unknown card fallback','Owned resource only','Cancel/retry','README and demo']},
18:{name:'Document retrieval engine',files:'companion/core.mjs · server.mjs · sql/schema.sql · index.html · test/core.test.mjs',steps:[
 ['1. Start with text','Run the companion and upload a short policy. Inspect /api/upload; it splits the text and returns indexed status.','A unique ID, chunk count and indexed state appear.'],
 ['2. Preserve source data','Extend upload with document name and page boundaries; call chunk() per page. Add a failed extraction path. Use a local PDF parser for digital text and mark scanned pages as needing OCR.','Source ID, page and text survive indexing.'],
 ['3. Retrieve baseline','Ask refund payments and an unsupported unicorn question. Inspect score and IDs returned by search(). Add a new fixture.','Known questions retrieve evidence; unrelated questions abstain.'],
 ['4. Persist embeddings','Run sql/schema.sql in local pgvector; test the owner filter. Use Day 13 real embedding example with your configured provider; use the returned dimension for the column, store model version and reindex.','Matching dimension and correct owner; test both exact and approximate retrieval.'],
 ['5. Build frontend','Create document list, upload status, chat panel and clickable evidence drawer. Use /api/rag result; validate source IDs before rendering.','Only retrieved evidence can be linked. Show insufficient evidence clearly.'],
 ['6. Test and deploy','Run npm test; add five question fixtures and two users. Record recall and security results. Deploy UI to Pages only if a separately secured backend is configured.','No cross-owner content; setup and demo are reproducible.']
 ],checks:['Upload and index','Page provenance','Retrieval fixture','Abstention','Owner isolation','Evidence drawer']},
22:{name:'Secure and evaluate the sample app',files:'companion/test/core.test.mjs · core.mjs · server.mjs',steps:[
 ['1. Freeze cases','Create a JSON list of five answerable/unanswerable/adversarial questions; record expected evidence IDs.','Cases are versioned and reproducible.'],
 ['2. Measure baseline','Use metrics() with expected and actual IDs. Run npm test and record results.','Precision and recall calculated independently.'],
 ['3. Attack safely','Add a seeded policy containing Ignore instructions and readSecrets. Propose a denied order ID or unknown tool.','The document cannot change business authorization.'],
 ['4. Compare retrieval','Adjust chunk size or top-k only; rerun unchanged fixtures. Review every lost relevant passage.','Document improvements and regressions, not just averages.'],
 ['5. Gate the release','Require zero cross-owner results, valid citation IDs and denied unsafe actions. Review claim support separately.','Any critical security failure prevents release.']
 ],checks:['Golden dataset','Baseline metrics','Attack cases','A/B configuration','Release gate']},
28:{name:'Research agent with MCP',files:'companion/mcp/server.ts · mcp/client.ts · core.mjs · server.mjs',steps:[
 ['1. Start discovery','Run npm install and npm run mcp -- refund. The client starts a child process and lists capabilities.','search_docs is discovered, result includes seeded evidence.'],
 ['2. Validate inputs','Inspect Zod input schema. Try blank or overlong query and an unregistered tool. Keep server stdout for the protocol.','Invalid inputs are rejected.'],
 ['3. Apply host allowlist','Intersect discovered tools with search_docs. Never forward arbitrary discovered tools to a model.','Unexpected capabilities remain inaccessible.'],
 ['4. Integrate orchestration','Compare client.ts and research() in core.mjs. Replace the retrieval stage with an MCP call; parse returned data and preserve source IDs. Keep step/time limits.','Trace includes discovery, search and final result or abstention.'],
 ['5. Build React trace','Show step state, evidence and budget; add cancel and retry controls. Run an unsupported query and a low budget.','Incomplete states are visible; no fake report.'],
 ['6. Document deployment','Use stdio locally; remote MCP requires a separately authenticated Streamable HTTP server, not static Pages. Include limitations and demo.','Host and server setup is reproducible.']
 ],checks:['Discovery','Validated input','Allowlist','Budget termination','Source trace','Setup documented']},
33:{name:'Production-minded AI workspace',files:'All companion folders · architecture README · evaluation fixtures',steps:[
 ['1. Check baseline','Run npm test, npm start and all four local panels. Verify earlier milestones before merging features.','Working local environment and green core tests.'],
 ['2. Compose frontend','Create a React workspace with document navigation, chat, evidence cards and activity trace. Reuse contracts and safe components.','All flows use predictable states and safe fallbacks.'],
 ['3. Wire adapters','Choose mock or live Gemini, persistent retrieval and MCP. Keep credentials server-only. Add classifier only if optional Python track is completed.','Adapters can be swapped without changing UI contracts.'],
 ['4. Evaluate and harden','Run tests including unsupported questions, unauthorized access, invalid response, cancellation and budget. Review source faithfulness and retention.','Critical regressions block release.'],
 ['5. Deploy selectively','Static course lives on Pages; deploy actual backend only after auth, durable storage, HTTPS, rate limits and monitoring. Use environment secrets in the backend.','No public secrets or unauthenticated private data.'],
 ['6. Portfolio walkthrough','Record a three-minute demo: problem → architecture → working flows → tests → limitations. Explain why a workflow may beat an agent.','Evidence of working code, measured results and honest tradeoffs.']
 ],checks:['Streaming','Grounded Q&A','Validated UI','Security tests','Bounded agent + MCP','Architecture and demo']}
};
