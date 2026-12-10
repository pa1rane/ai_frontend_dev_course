import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
const docs=[{id:'P1',text:'Annual leave is 18 days.'},{id:'P2',text:'Refunds take five days.'}];
const server=new McpServer({name:'course-docs',version:'1.0.0'});
server.registerTool('search_docs',{description:'Search seeded public policies',inputSchema:{query:z.string().trim().min(1).max(120)}},async({query})=>({content:[{type:'text',text:JSON.stringify(docs.filter(x=>x.text.toLowerCase().includes(query.toLowerCase())))}]}));
server.registerResource('leave-policy','docs://policy/leave',{},async()=>({contents:[{uri:'docs://policy/leave',text:docs[0].text,mimeType:'text/plain'}]}));
await server.connect(new StdioServerTransport());
