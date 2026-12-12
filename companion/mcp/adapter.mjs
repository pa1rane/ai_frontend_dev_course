import {fileURLToPath} from 'node:url';
// Only the known fictional local tool is allowed. No arbitrary server or command.
export async function searchMcp(query,signal){
 if(typeof query!=='string'||!query.trim()||query.length>120)throw Error('Invalid search query');
 if(signal?.aborted)throw Error('Cancelled');
 const {Client}=await import('@modelcontextprotocol/sdk/client/index.js');
 const {StdioClientTransport}=await import('@modelcontextprotocol/sdk/client/stdio.js');
 const client=new Client({name:'policy-desk-research',version:'1.0.0'});
 const transport=new StdioClientTransport({command:process.execPath,args:['--import','tsx',fileURLToPath(new URL('./server.ts',import.meta.url))]});
 // Close on cancellation even while connecting; timeout limits the entire operation.
 const deadline=new AbortController();
 const stop=()=>{deadline.abort();void client.close().catch(()=>{})};
 const timer=setTimeout(stop,8000);
 signal?.addEventListener('abort',stop,{once:true});
 try{
  await client.connect(transport,{timeout:5000,signal:deadline.signal});
  const {tools}=await client.listTools({}, {timeout:5000,signal:deadline.signal});
  if(!tools.some(t=>t.name==='search_docs'))throw Error('Approved tool unavailable');
  const result=await client.callTool({name:'search_docs',arguments:{query}},undefined,{timeout:5000,signal:deadline.signal});
  if(result.isError||!Array.isArray(result.content)||result.content.length!==1||result.content[0].type!=='text')throw Error('Invalid MCP result');
  const rows=JSON.parse(result.content[0].text);
  // Public fixture allowlist, not a claim of production identity/authorization.
  if(!Array.isArray(rows)||rows.length>2||rows.some(r=>!r||!['P1','P2'].includes(r.id)||typeof r.text!=='string'||r.text.length>1000||Object.keys(r).some(k=>!['id','text'].includes(k))))throw Error('Unexpected result');
  return rows;
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',stop);await client.close().catch(()=>{});await transport.close().catch(()=>{})}
}
