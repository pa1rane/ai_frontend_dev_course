import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { seed } from '../core.mjs';
// Only the two fictional public policy passages are exposed through MCP.
const docs=seed.filter(row=>row.owner==='demo'&&['P1','P2'].includes(row.id)).map(({id,text})=>({id,text}));
const server=new McpServer({name:'course-docs',version:'1.0.0'});
server.registerTool('search_docs',{description:'Search seeded public policies',inputSchema:{query:z.string().trim().min(1).max(120)}},async({query})=>({content:[{type:'text',text:JSON.stringify(docs.filter(x=>x.text.toLowerCase().includes(query.toLowerCase())))}]}));
server.registerResource('leave-policy','docs://policy/leave',{},async()=>({contents:[{uri:'docs://policy/leave',text:docs[0].text,mimeType:'text/plain'}]}));
await server.connect(new StdioServerTransport());
