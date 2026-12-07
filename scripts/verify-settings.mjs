import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const out='design/settings-implementation';fs.mkdirSync(out+'/previews',{recursive:true});
const env=Object.fromEntries(fs.readFileSync('.env.local','utf8').split(/\r?\n/).filter(x=>x.includes('=')&&!x.startsWith('#')).map(x=>{const i=x.indexOf('=');return [x.slice(0,i),x.slice(i+1).replace(/^['"]|['"]$/g,'')];}));
const ref=new URL(env.NEXT_PUBLIC_SUPABASE_URL).hostname.split('.')[0],uid='00000000-0000-4000-8000-000000000099';
const user={id:uid,aud:'authenticated',role:'authenticated',email:'fixture@example.com',email_confirmed_at:new Date().toISOString(),user_metadata:{nick:'delirio'},app_metadata:{provider:'email',providers:['email']},created_at:new Date().toISOString()};
const jwt=Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({sub:uid,exp:Math.floor(Date.now()/1000)+3600,role:'authenticated'})).toString('base64url')+'.fixture';
const session={access_token:jwt,token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'fixture',user};
const browser=await chromium.launch({executablePath:'/home/essiquatru/.agent-browser/browsers/chrome-154.0.8037.92/chrome',args:['--no-sandbox']});const errors=[],checks=[],captures=[];
async function open(theme,width,route='/configuracoes',variant='normal'){
 const context=await browser.newContext({viewport:{width,height:1000},colorScheme:theme,reducedMotion:'reduce'});
 const page=await context.newPage(),writes=[];let fail=variant==='error',nick='delirio';
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({theme,ref,session,variant})=>{
  Object.defineProperty(navigator,'locks',{value:undefined,configurable:true});
  localStorage.setItem('cpm_theme',theme);localStorage.setItem('cpm_cookie_consent','accepted');
  if(variant!=='guest')localStorage.setItem('sb-'+ref+'-auth-token',JSON.stringify(session));
  Object.defineProperty(Notification,'permission',{get:()=>variant==='blocked'?'denied':'default'});
  if(variant==='unsupported')delete window.PushManager;
  Object.defineProperty(navigator,'share',{value:undefined,configurable:true});
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.fixtureClipboard=value;}}});
 },{theme,ref,session,variant});
 await page.route('**/auth/v1/**',async r=>{
  writes.push({url:r.request().url(),method:r.request().method()});
  return r.fulfill({json:r.request().url().includes('/user')?user:r.request().url().includes('/logout')?{}:session});
 });
 await page.route('**/rest/v1/**',async r=>{
  const table=new URL(r.request().url()).pathname.split('/').at(-1),method=r.request().method();
  if(method!=='GET'){
   writes.push({table,method,body:r.request().postDataJSON()});
   await new Promise(resolve=>setTimeout(resolve,180));
   if(fail)return r.fulfill({status:503,json:{code:'fixture_failure',message:'Fixture unavailable'}});
   if(table==='profiles'){nick=r.request().postDataJSON().nick;return r.fulfill({json:{nick,role:'torcedor'}});}
   return r.fulfill({json:table==='delete_my_account'?null:[]});
  }
  const tables={profiles:{id:uid,nick,role:'torcedor'},competitions:variant==='empty'?[]:[{id:'paulista',nome:'Liga Paulista',edicao:'2026',status:'em_andamento',rodada_atual:3,total_rodadas:10}],clubs:[],players:[],matches:[],standings:[],scorers:[],news:[],inscricoes:[],bookmarks:[],announcements:[],announcement_reads:[]};
  return r.fulfill({json:tables[table]??[]});
 });
 await page.goto('http://localhost:3000'+route,{waitUntil:'domcontentloaded',timeout:60000});
 if(variant==='guest'&&route==='/perfil'){await page.locator('.cpm-auth').waitFor();}
 else{await page.locator('.cpm-account-screen').waitFor();await page.evaluate(()=>document.fonts.ready);await page.getByText('Carregando conta…',{exact:true}).waitFor({state:'hidden'});await page.getByText('Carregando competições…',{exact:true}).waitFor({state:'hidden'});}
 return {page,context,writes,recover:()=>{fail=false;}};
}
async function capture(page,name){
 const feedback=page.locator('.cpm-feedback-close');if(await feedback.count())await feedback.click();
 if(!(await page.getByRole('dialog').count())){
  const height=await page.locator('.cpm-account-screen').evaluate(el=>el.scrollHeight);
  await page.setViewportSize({width:page.viewportSize().width,height:Math.max(height+90,1000)});
  await page.evaluate(()=>{document.querySelector('.scroll').scrollTop=0;document.activeElement?.blur();});
 }
 await page.evaluate(()=>{document.querySelector('.scroll').scrollTop=0;});
 await page.mouse.move(0,0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' document overflow');
 assert.equal(await page.locator('.cpm-account-screen').evaluate(el=>el.scrollWidth>el.clientWidth),false,name+' account overflow');
 await page.screenshot({path:out+'/previews/'+name+'.png',fullPage:true});captures.push(name);
}
try{
 for(const theme of ['light','dark'])for(const width of [320,390,768,1024,1440,2560])for(const route of ['/configuracoes','/perfil']){
  const f=await open(theme,width,route);await capture(f.page,theme+'-'+width+'-'+(route==='/perfil'?'profile':'settings'));await f.context.close();
 }
 for(const theme of ['light','dark']){
  const f=await open(theme,390,'/perfil','error'),{page}=f;
  await page.getByLabel('Nick',{exact:true}).fill('');
  await page.getByRole('button',{name:'Salvar alterações',exact:true}).click();await page.getByText('Informe um nick.',{exact:true}).waitFor();await capture(page,theme+'-390-invalid');
  await page.getByLabel('Nick',{exact:true}).fill('novo nick');
  await page.getByRole('button',{name:'Cancelar',exact:true}).click();await page.getByRole('dialog').waitFor();await capture(page,theme+'-390-unsaved');
  assert.equal(await page.locator('.app-main').evaluate(el=>el.inert),true);
  await page.getByRole('button',{name:'Continuar editando',exact:true}).click();assert.equal(await page.getByLabel('Nick',{exact:true}).inputValue(),'novo nick');
  await page.getByRole('button',{name:'Salvar alterações',exact:true}).click();await page.getByText('Não foi possível salvar. Tente novamente.',{exact:true}).waitFor();await capture(page,theme+'-390-save-error');
  assert.equal(f.writes.filter(w=>w.table==='profiles').length,1);f.recover();await page.getByRole('button',{name:'Tentar novamente',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.cpm-account-identity strong')?.textContent==='novo nick');
  assert.equal(await page.getByRole('button',{name:'Salvar alterações',exact:true}).isDisabled(),true);
  await page.getByRole('button',{name:'Compartilhar perfil',exact:true}).click();assert.equal(await page.evaluate(()=>window.fixtureClipboard),'http://localhost:3000');
  await page.getByLabel('Nick',{exact:true}).fill('não salvar');await page.getByRole('button',{name:'Cancelar',exact:true}).click();await page.getByRole('button',{name:'Descartar',exact:true}).click();await page.getByRole('heading',{name:'Configurações',exact:true}).waitFor();
  const news=page.getByRole('switch',{name:'Notícias da CPM',exact:true});await news.click();await page.waitForFunction(()=>document.querySelector('[aria-label="Notícias da CPM"]')?.getAttribute('aria-busy')!=='true');assert.equal(await news.getAttribute('aria-checked'),'true');assert.ok(f.writes.some(w=>w.table==='bookmarks'&&JSON.stringify(w.body).includes('notif:news:general')));
  const radios=page.getByRole('radio');await radios.nth(0).focus();await page.keyboard.press('End');assert.equal(await radios.nth(2).getAttribute('aria-checked'),'true');assert.equal(await page.evaluate(()=>localStorage.getItem('cpm_theme')),'auto');
  await f.context.close();checks.push(theme+' validation / unsaved / save error+retry / share / preferences / keyboard theme');
  const del=await open(theme,390,'/perfil','error');
  await del.page.getByRole('button',{name:'Excluir conta',exact:false}).click();await capture(del.page,theme+'-390-delete');
  await del.page.keyboard.press('Escape');assert.equal(await del.page.getByRole('dialog').count(),0);assert.equal(del.writes.filter(w=>w.table==='delete_my_account').length,0);
  await del.page.getByRole('button',{name:'Excluir conta',exact:false}).click();await del.page.getByRole('button',{name:'Excluir definitivamente',exact:true}).click();await del.page.getByText('Não foi possível excluir. Tente novamente.',{exact:true}).waitFor();await capture(del.page,theme+'-390-delete-error');
  del.recover();await del.page.getByRole('button',{name:'Tentar excluir novamente',exact:true}).click();await del.page.getByRole('heading',{name:'Configurações',exact:true}).waitFor();assert.equal(del.writes.filter(w=>w.table==='delete_my_account').length,2);await del.context.close();checks.push(theme+' deletion cancel / mocked failure / mocked retry');
  const logout=await open(theme,1440);await logout.page.getByRole('button',{name:'Sair da conta',exact:true}).click();await capture(logout.page,theme+'-1440-logout');await logout.page.getByRole('dialog').getByRole('button',{name:'Sair da conta',exact:true}).click();await logout.page.getByRole('button',{name:'Entrar na conta',exact:false}).waitFor();await logout.context.close();
  const blocked=await open(theme,390,'/configuracoes','blocked');await capture(blocked.page,theme+'-390-blocked');await blocked.page.getByRole('button',{name:'Como permitir',exact:true}).click();await capture(blocked.page,theme+'-390-push-help');await blocked.context.close();
  const guest=await open(theme,390,'/configuracoes','guest');await capture(guest.page,theme+'-390-guest');await guest.context.close();
  const empty=await open(theme,320,'/configuracoes','empty');await capture(empty.page,theme+'-320-empty');await empty.context.close();
  const unsupported=await open(theme,390,'/configuracoes','unsupported');assert.equal(await unsupported.page.getByRole('switch',{name:'Notificações no aparelho'}).isDisabled(),true);await capture(unsupported.page,theme+'-390-unsupported');await unsupported.context.close();
  const recovery=await open(theme,390,'/perfil');await recovery.page.getByRole('button',{name:'Redefinir senha',exact:true}).click();await recovery.page.getByRole('heading',{name:/senha/i}).waitFor();assert.equal(await recovery.page.locator('input[type="email"]').inputValue(),'fixture@example.com');await recovery.context.close();checks.push(theme+' logout / blocked / unsupported / guest / empty / password recovery');
 }

 const history=await open('light',390);
 await history.page.getByRole('button',{name:'Editar perfil',exact:true}).click();
 await history.page.getByLabel('Nick',{exact:true}).fill('rascunho navegador');
 await history.page.evaluate(()=>window.history.back());
 await history.page.getByRole('dialog').waitFor();
 await history.page.getByRole('button',{name:'Continuar editando',exact:true}).click();
 assert.equal(await history.page.getByLabel('Nick',{exact:true}).inputValue(),'rascunho navegador');
 assert.ok(history.page.url().endsWith('/perfil'));
 await history.page.evaluate(()=>window.history.back());
 await history.page.getByRole('button',{name:'Descartar',exact:true}).click();
 await history.page.getByRole('heading',{name:'Configurações',exact:true}).waitFor();
 await history.context.close();checks.push('browser Back keeps unsaved draft on cancel; discard permits original destination');
 assert.equal(errors.length,0,JSON.stringify(errors));fs.writeFileSync(out+'/browser-checks.json',JSON.stringify({captures,checks,errors,scope:'All auth/Supabase requests intercepted. Synthetic browser fixtures; no real account changed or deleted; push delivery not exercised.'},null,2));console.log({captures:captures.length,checks,errors});
}finally{await browser.close();}
