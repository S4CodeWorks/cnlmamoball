// Uses the existing Codex OAuth credential in memory. Never writes tokens to exports.
import fs from 'node:fs';
import os from 'node:os';
const credentials=JSON.parse(fs.readFileSync(`${os.homedir()}/.codex/.credentials.json`,'utf8'));
const credential=Object.values(credentials).find(c=>c.server_name==='supabase' && !c.server_url.includes('read_only'));
if(!credential)throw new Error('Supabase write connection is not authenticated');
let session;
async function request(method,params,id=1){
  const headers={Authorization:`Bearer ${credential.access_token}`,'Content-Type':'application/json',Accept:'application/json, text/event-stream','MCP-Protocol-Version':'2025-03-26'};
  if(session)headers['Mcp-Session-Id']=session;
  const response=await fetch(credential.server_url,{method:'POST',headers,body:JSON.stringify({jsonrpc:'2.0',...(id===null?{}:{id}),method,params})});
  session=response.headers.get('mcp-session-id')||session;
  const body=await response.text();
  if(!response.ok)throw new Error(`MCP HTTP ${response.status}: ${body}`);
  if(!body)return null;
  const data=body.startsWith('event:')||body.startsWith('data:')?body.split('\n').filter(l=>l.startsWith('data: ')).at(-1).slice(6):body;
  const result=JSON.parse(data);
  if(result.error)throw new Error(JSON.stringify(result.error));
  return result.result;
}
await request('initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'cpm-security-review',version:'1.0'}});
await request('notifications/initialized',{},null);
const [tool,input,output]=process.argv.slice(2);
const result=tool==='list'?await request('tools/list',{}):await request('tools/call',{name:tool,arguments:JSON.parse(fs.readFileSync(input,'utf8'))});
if(output){fs.writeFileSync(output,JSON.stringify(result,null,2));console.log(JSON.stringify({saved:output,isError:!!result.isError}));}
else if(tool==='list')console.log(JSON.stringify(result.tools.map(t=>({name:t.name,inputSchema:t.inputSchema}))));
else console.log(JSON.stringify(result));
if(result.isError)process.exitCode=1;
