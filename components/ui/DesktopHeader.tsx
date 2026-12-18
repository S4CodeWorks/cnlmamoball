'use client';
import Image from 'next/image';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLibrary } from '@/contexts/LibraryContext';
import { resolveActive } from '@/lib/navConfig';
import { HEADER_CREST, SITE_NAME } from '@/lib/brand';
import { CpmIcon, CpmMenuItem, CpmPopover } from './CpmUi';
import type { Page } from '@/lib/types';
interface Props { page: Page; param: string|number|null; onTab:(id:string)=>void; onNav:(page:string,param?:string|number|null)=>void; }
const nav=[{id:'home',label:'Início'},{id:'jogos',label:'Jogos'},{id:'tournaments',label:'Classificação'},{id:'news',label:'Notícias'}];
export function DesktopHeader({page,onTab,onNav}:Props) {
 const {showToast}=useApp();
 const {isLoggedIn,isStaff,profile,user,signOut}=useAuth();
 const nick=profile?.nick||user?.email?.split('@')[0]||'Minha conta';
 const active=resolveActive(page);
 const {items,reads}=useLibrary();
 const unread=items.some(n=>!reads.has(n.id));
 const go=(target:string,close:()=>void)=>{close();onNav(target);};
 const account=(close:()=>void)=><>
  <p className="cpm-account-name">{nick}</p>
  <CpmMenuItem icon="user" onClick={()=>go('profile',close)}>Minha conta</CpmMenuItem>
  <CpmMenuItem icon="bookmark" onClick={()=>go('saved',close)}>Salvos</CpmMenuItem>
  <CpmMenuItem icon="authBell" onClick={()=>go('notices',close)}>Avisos</CpmMenuItem>
  <CpmMenuItem icon="settings" onClick={()=>go('settings',close)}>Configurações</CpmMenuItem>
  {isStaff&&<CpmMenuItem icon="settings" onClick={()=>go('admin',close)}>Painel staff</CpmMenuItem>}
  <CpmMenuItem icon="user" onClick={()=>{close();void signOut().then(()=>showToast('Até logo!'));}}>Sair da conta</CpmMenuItem>
 </>;
 return <header className="cpm-header">
  <a className="cpm-skip" href="#cpm-main">Pular para o conteúdo</a>
  <div className="cpm-header-inner">
   <button type="button" className="cpm-brand" aria-label={`${SITE_NAME} — início`} onClick={()=>onTab('home')}>
    <Image unoptimized src={HEADER_CREST} alt="" width={44} height={44} priority/>
    <span className="cpm-brand-copy"><span className="cpm-brand-name">{SITE_NAME}</span></span>
   </button>
   <nav className="cpm-desktop-nav" aria-label="Navegação principal">{nav.map(item=><button key={item.id} type="button" className={'cpm-nav-item'+(active===item.id?' is-active':'')} aria-current={active===item.id?'page':undefined} onClick={()=>onTab(item.id)}>{item.label}</button>)}<button type="button" className={'cpm-nav-item'+(active==='more'?' is-active':'')} onClick={()=>onTab('more')}>Mais</button></nav>
   <div className="cpm-header-actions">
    <button type="button" className="cpm-header-search" aria-label="Buscar" onClick={()=>onNav('search')}><CpmIcon name="search"/></button>
    <button className="cnl-bell" type="button" aria-label={unread?'Avisos não lidos':'Avisos'} onClick={()=>onNav('notices')}><CpmIcon name="authBell"/>{unread&&<i/>}</button>
    {isLoggedIn?<CpmPopover label="Menu da conta" className="cpm-account" trigger={<CpmIcon name="user"/>}>{account}</CpmPopover>:<button type="button" className="cnl-login" aria-label="Entrar" onClick={()=>onNav('login')}><CpmIcon name="user"/><span>Entrar</span></button>}
   </div>
  </div>
 </header>;
}
