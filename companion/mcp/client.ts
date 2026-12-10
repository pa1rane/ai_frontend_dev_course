import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { fileURLToPath } from 'node:url';
const client=new Client({name:'course-host',version:'1.0.0'});
const transport=new StdioClientTransport({command:process.execPath,args:['--import','tsx',fileURLToPath(new URL('./server.ts',import.meta.url))]});
try{await client.connect(transport);const {tools}=await client.listTools();console.log('Discovered:',tools.map(t=>t.name));if(!tools.some(t=>t.name==='search_docs'))throw Error('Expected tool unavailable');console.log(await client.callTool({name:'search_docs',arguments:{query:process.argv[2]||'refund'}}));console.log(await client.readResource({uri:'docs://policy/leave'}));}finally{await client.close()}
